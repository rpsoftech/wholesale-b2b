import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";
import { sendEmail } from "../../helper/sendEmail.js";
import {
  buildKycKey,
  uploadPrivateObject,
  getSignedReadUrl,
  deletePrivateObject,
} from "../../utils/s3Service.js";
import {
  KYC_DOC_TYPES,
  KYC_DOC_LABELS,
  deriveKycStage,
  shapeRetailer,
} from "../../utils/retailerPublic.js";
import { kycSubmittedEmail } from "../../template/retailerEmails.js";

// Stages in which the retailer is allowed to upload / re-upload documents.
const UPLOADABLE_STAGES = new Set(["KYC_PENDING", "RESUBMIT_REQUIRED"]);

async function loadRetailer(retailerId) {
  const retailer = await prisma.retailer.findUnique({
    where: { id: retailerId },
  });
  if (!retailer) throw new AppError("Account not found", 404);
  return retailer;
}

/**
 * Upload one or more KYC documents (keyed by doc type).
 * Re-uploading a type replaces the previous file (old S3 object is deleted).
 */
export async function uploadKycDocuments(retailerId, filesByType) {
  const retailer = await loadRetailer(retailerId);
  const stage = deriveKycStage(retailer);

  if (!UPLOADABLE_STAGES.has(stage)) {
    throw new AppError(
      stage === "UNDER_REVIEW"
        ? "Your KYC is already under review — you cannot change documents now."
        : stage === "APPROVED"
        ? "Your KYC is already approved."
        : "Documents cannot be uploaded at this stage.",
      409
    );
  }

  const entries = Object.entries(filesByType).filter(([, f]) => f);
  if (entries.length === 0) {
    throw new AppError("No documents were uploaded", 400);
  }

  // Existing docs for the types being replaced — so we can clean up S3.
  const existing = await prisma.kycDocument.findMany({
    where: { retailerId, type: { in: entries.map(([t]) => t) } },
    select: { type: true, s3Key: true },
  });
  const oldKeyByType = Object.fromEntries(
    existing.map((d) => [d.type, d.s3Key])
  );

  for (const [type, file] of entries) {
    const key = buildKycKey(retailerId, type, file.originalname);
    await uploadPrivateObject({
      buffer: file.buffer,
      key,
      contentType: file.mimetype,
    });
    await prisma.kycDocument.upsert({
      where: { retailerId_type: { retailerId, type } },
      create: {
        retailerId,
        type,
        s3Key: key,
        fileName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype,
      },
      update: {
        s3Key: key,
        fileName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype,
      },
    });
    // Best-effort cleanup of the replaced object.
    if (oldKeyByType[type] && oldKeyByType[type] !== key) {
      await deletePrivateObject(oldKeyByType[type]);
    }
  }

  return getKycStatus(retailerId);
}

/**
 * Finalise the KYC submission — requires all four document slots filled.
 * Moves the retailer into the review queue and notifies admins.
 */
export async function submitKyc(retailerId) {
  const retailer = await loadRetailer(retailerId);
  const stage = deriveKycStage(retailer);

  if (!UPLOADABLE_STAGES.has(stage)) {
    throw new AppError(
      stage === "UNDER_REVIEW"
        ? "Your KYC is already submitted and under review."
        : stage === "APPROVED"
        ? "Your KYC is already approved."
        : "KYC cannot be submitted at this stage.",
      409
    );
  }

  const docs = await prisma.kycDocument.findMany({
    where: { retailerId },
    select: { type: true },
  });
  const have = new Set(docs.map((d) => d.type));
  const missing = KYC_DOC_TYPES.filter((t) => !have.has(t));
  if (missing.length > 0) {
    throw new AppError(
      `Please upload all documents. Missing: ${missing
        .map((t) => KYC_DOC_LABELS[t])
        .join(", ")}`,
      400
    );
  }

  // Submit + notify admins atomically.
  await prisma.$transaction([
    prisma.retailer.update({
      where: { id: retailerId },
      data: {
        status: "PENDING", // reset from RESUBMIT_REQUIRED if applicable
        kycSubmittedAt: new Date(),
        rejectionReason: null,
      },
    }),
    prisma.notification.create({
      data: {
        audience: "ADMIN",
        type: "RETAILER_SIGNUP",
        title: "KYC submitted for review",
        message: `${retailer.businessName} submitted KYC documents for approval.`,
        referenceType: "Retailer",
        referenceId: retailerId,
        url: `/admin/retailers?review=${retailerId}`,
      },
    }),
  ]);

  // Confirmation email — non-fatal if it fails.
  try {
    await sendEmail({
      to: retailer.email,
      ...kycSubmittedEmail({ name: retailer.name }),
    });
  } catch (err) {
    console.error("[retailerKyc] submission email failed:", err?.message);
  }

  return getKycStatus(retailerId);
}

/**
 * Current KYC status + each document slot (signed, short-lived view URLs).
 */
export async function getKycStatus(retailerId) {
  const retailer = await loadRetailer(retailerId);
  const docs = await prisma.kycDocument.findMany({
    where: { retailerId },
    orderBy: { createdAt: "asc" },
  });
  const byType = Object.fromEntries(docs.map((d) => [d.type, d]));

  const documents = await Promise.all(
    KYC_DOC_TYPES.map(async (type) => {
      const d = byType[type];
      return {
        type,
        label: KYC_DOC_LABELS[type],
        uploaded: Boolean(d),
        fileName: d?.fileName || null,
        fileSize: d?.fileSize || null,
        mimeType: d?.mimeType || null,
        uploadedAt: d?.createdAt || null,
        url: d ? await getSignedReadUrl(d.s3Key) : null,
      };
    })
  );

  return {
    retailer: shapeRetailer(retailer),
    documents,
    allUploaded: documents.every((d) => d.uploaded),
    canSubmit:
      UPLOADABLE_STAGES.has(deriveKycStage(retailer)) &&
      documents.every((d) => d.uploaded),
  };
}
