import bcrypt from "bcryptjs";
import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";
import { sendEmail } from "../../helper/sendEmail.js";
import { getSignedReadUrl } from "../../utils/s3Service.js";
import {
  KYC_DOC_TYPES,
  KYC_DOC_LABELS,
  deriveKycStage,
  shapeRetailer,
} from "../../utils/retailerPublic.js";
import {
  kycApprovedEmail,
  kycRejectedEmail,
  kycResubmitEmail,
  retailerWelcomeByAdminEmail,
  retailerReinstatedEmail,
} from "../../template/retailerEmails.js";

// =============================================================================
// Admin-initiated retailer registration
// =============================================================================

/**
 * Admin onboards a retailer directly. The account is created email-verified
 * (admin is trusted) but still PENDING — the retailer logs in and completes
 * KYC like any other account.
 */
export async function createRetailerByAdmin(data) {
  const clash = await prisma.retailer.findFirst({
    where: {
      OR: [
        { email: data.email },
        { phone: data.phone },
        { gstNumber: data.gstNumber },
      ],
    },
    select: { email: true, phone: true, gstNumber: true },
  });
  if (clash) {
    if (clash.email?.toLowerCase() === data.email.toLowerCase())
      throw new AppError("A retailer with this email already exists", 409);
    if (clash.phone === data.phone)
      throw new AppError("A retailer with this phone already exists", 409);
    if (clash.gstNumber === data.gstNumber)
      throw new AppError("A retailer with this GSTIN already exists", 409);
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const retailer = await prisma.retailer.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: passwordHash,
      businessName: data.businessName,
      businessType: data.businessType,
      businessAddress: data.businessAddress,
      city: data.city || null,
      state: data.state || null,
      pincode: data.pincode || null,
      gstNumber: data.gstNumber,
      panNumber: data.panNumber || null,
      status: "PENDING",
      isVerifiedEmail: true, // admin-created → email pre-verified
    },
    select: { id: true, name: true, email: true },
  });

  // Welcome email with login credentials — non-fatal.
  const loginUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/login`;
  sendEmail({
    to: retailer.email,
    ...retailerWelcomeByAdminEmail({
      name: retailer.name,
      email: retailer.email,
      password: data.password, // plaintext — sent once so the retailer can sign in
      loginUrl,
    }),
  }).catch((err) =>
    console.error("[retailer] welcome email failed:", err?.message)
  );

  return getRetailerDetail(retailer.id);
}

// =============================================================================
// Listing
// =============================================================================

export async function listRetailers({ page, limit, status, search }) {
  const where = {};
  if (status) where.status = status; // indexed: (status, createdAt)
  if (search) {
    where.OR = [
      { businessName: { contains: search, mode: "insensitive" } },
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }

  const [total, rows] = await prisma.$transaction([
    prisma.retailer.count({ where }),
    prisma.retailer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        businessName: true,
        businessType: true,
        businessAddress: true,
        city: true,
        state: true,
        pincode: true,
        gstNumber: true,
        panNumber: true,
        status: true,
        rejectionReason: true,
        isVerifiedEmail: true,
        kycSubmittedAt: true,
        kycReviewedAt: true,
        createdAt: true,
      },
    }),
  ]);

  return {
    data: rows.map((r) => ({ ...r, kycStage: deriveKycStage(r) })),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

// =============================================================================
// Detail (with signed KYC document URLs)
// =============================================================================

export async function getRetailerDetail(id) {
  const retailer = await prisma.retailer.findUnique({
    where: { id },
    include: {
      kycDocuments: true,
      approvedBy: { select: { id: true, name: true, email: true } },
    },
  });
  if (!retailer) throw new AppError("Retailer not found", 404);

  const byType = Object.fromEntries(
    retailer.kycDocuments.map((d) => [d.type, d])
  );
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
    reviewedBy: retailer.approvedBy || null,
    documents,
  };
}

// =============================================================================
// Review actions — approve / reject / request resubmit / suspend
// =============================================================================

async function loadForReview(id) {
  const retailer = await prisma.retailer.findUnique({ where: { id } });
  if (!retailer) throw new AppError("Retailer not found", 404);
  return retailer;
}

function assertUnderReview(retailer) {
  if (deriveKycStage(retailer) !== "UNDER_REVIEW") {
    throw new AppError(
      "This retailer has no KYC submission awaiting review.",
      409
    );
  }
}

export async function approveRetailer(id, adminId) {
  const retailer = await loadForReview(id);
  assertUnderReview(retailer);

  const now = new Date();
  await prisma.$transaction([
    prisma.retailer.update({
      where: { id },
      data: {
        status: "APPROVED",
        approvedById: adminId,
        approvedAt: now,
        kycReviewedAt: now,
        rejectionReason: null,
      },
    }),
    prisma.notification.create({
      data: {
        audience: "RETAILER",
        retailerId: id,
        type: "RETAILER_APPROVED",
        title: "KYC approved",
        message: "Your retailer account has been approved. Welcome aboard!",
        referenceType: "Retailer",
        referenceId: id,
      },
    }),
  ]);

  sendKycEmail(retailer, kycApprovedEmail({ name: retailer.name }));
  return getRetailerDetail(id);
}

export async function rejectRetailer(id, adminId, reason) {
  const retailer = await loadForReview(id);
  assertUnderReview(retailer);

  const now = new Date();
  await prisma.$transaction([
    prisma.retailer.update({
      where: { id },
      data: {
        status: "REJECTED",
        approvedById: adminId,
        kycReviewedAt: now,
        rejectionReason: reason,
      },
    }),
    prisma.notification.create({
      data: {
        audience: "RETAILER",
        retailerId: id,
        type: "RETAILER_REJECTED",
        title: "KYC not approved",
        message: `Your KYC could not be approved. Reason: ${reason}`,
        referenceType: "Retailer",
        referenceId: id,
      },
    }),
  ]);

  sendKycEmail(retailer, kycRejectedEmail({ name: retailer.name, reason }));
  return getRetailerDetail(id);
}

export async function requestResubmit(id, adminId, reason) {
  const retailer = await loadForReview(id);
  assertUnderReview(retailer);

  const now = new Date();
  await prisma.$transaction([
    prisma.retailer.update({
      where: { id },
      data: {
        status: "RESUBMIT_REQUIRED",
        approvedById: adminId,
        kycReviewedAt: now,
        kycSubmittedAt: null, // retailer must re-upload and submit again
        rejectionReason: reason,
      },
    }),
    prisma.notification.create({
      data: {
        audience: "RETAILER",
        retailerId: id,
        type: "CUSTOM",
        title: "KYC re-upload required",
        message: `Please re-upload your KYC documents. ${reason}`,
        referenceType: "Retailer",
        referenceId: id,
      },
    }),
  ]);

  sendKycEmail(retailer, kycResubmitEmail({ name: retailer.name, reason }));
  return getRetailerDetail(id);
}

export async function suspendRetailer(id, adminId, reason) {
  const retailer = await loadForReview(id);
  if (retailer.status === "SUSPENDED") {
    throw new AppError("Retailer is already suspended", 409);
  }
  await prisma.retailer.update({
    where: { id },
    data: {
      status: "SUSPENDED",
      approvedById: adminId,
      kycReviewedAt: new Date(),
      rejectionReason: reason || retailer.rejectionReason,
    },
  });
  return getRetailerDetail(id);
}

/**
 * Reinstate a REJECTED or SUSPENDED retailer.
 *  - SUSPENDED → APPROVED if it was approved before, else PENDING.
 *  - REJECTED  → PENDING (re-enters the review pipeline; KYC docs are kept).
 * Needed because email/phone/GSTIN are unique — a wrongly-rejected retailer
 * can never re-register, so the admin must have an override.
 */
export async function reinstateRetailer(id, adminId) {
  const retailer = await loadForReview(id);
  if (retailer.status !== "REJECTED" && retailer.status !== "SUSPENDED") {
    throw new AppError(
      "Only rejected or suspended retailers can be reinstated.",
      409
    );
  }

  const now = new Date();
  const target =
    retailer.status === "SUSPENDED" && retailer.approvedAt
      ? "APPROVED"
      : "PENDING";

  await prisma.$transaction([
    prisma.retailer.update({
      where: { id },
      data: {
        status: target,
        approvedById: adminId,
        kycReviewedAt: now,
        rejectionReason: null,
        ...(target === "APPROVED" ? { approvedAt: now } : {}),
      },
    }),
    prisma.notification.create({
      data: {
        audience: "RETAILER",
        retailerId: id,
        type: "CUSTOM",
        title: "Account reinstated",
        message:
          target === "APPROVED"
            ? "Your account has been reinstated — you have full access again."
            : "Your account has been reopened. Please complete KYC for approval.",
        referenceType: "Retailer",
        referenceId: id,
      },
    }),
  ]);

  sendKycEmail(
    retailer,
    retailerReinstatedEmail({ name: retailer.name, approved: target === "APPROVED" })
  );
  return getRetailerDetail(id);
}

// Fire-and-forget — a failed notification email must not fail the review action.
function sendKycEmail(retailer, mail) {
  sendEmail({ to: retailer.email, ...mail }).catch((err) =>
    console.error("[retailer] KYC decision email failed:", err?.message)
  );
}
