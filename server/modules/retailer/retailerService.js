import bcrypt from "bcryptjs";
import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";
import { sendEmail } from "../../helper/sendEmail.js";
import { kycViewPath } from "../../utils/kycFiles.js";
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
  retailerSuspendedEmail,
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
    const digits = search.replace(/\D/g, "");
    where.OR = [
      { businessName: { contains: search, mode: "insensitive" } },
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { gstNumber: { contains: search, mode: "insensitive" } },
      { city: { contains: search, mode: "insensitive" } },
      ...(digits.length >= 3 ? [{ phone: { contains: digits } }] : []),
    ];
  }

  const [total, rows] = await Promise.all([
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
        lastLoginAt: true,
        createdAt: true,
        _count: { select: { enquiries: true } },
      },
    }),
  ]);

  return {
    data: rows.map(({ _count, ...r }) => ({
      ...r,
      kycStage: deriveKycStage(r),
      enquiryCount: _count.enquiries,
    })),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

/** Retailer count per status (one grouped query for the tabs + KPIs). */
export async function retailerStats() {
  const rows = await prisma.retailer.groupBy({ by: ["status"], _count: { _all: true } });
  const counts = { PENDING: 0, APPROVED: 0, REJECTED: 0, RESUBMIT_REQUIRED: 0, SUSPENDED: 0 };
  for (const r of rows) counts[r.status] = r._count._all;
  // "Awaiting review" = PENDING with KYC submitted — the admin's real queue.
  const awaitingReview = await prisma.retailer.count({
    where: { status: "PENDING", isVerifiedEmail: true, kycSubmittedAt: { not: null } },
  });
  return { ...counts, ALL: Object.values(counts).reduce((a, b) => a + b, 0), awaitingReview };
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
      _count: { select: { enquiries: true } },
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
        url: kycViewPath(d, { admin: true }),
        // Rows from the retired S3 bucket have a record but no servable file.
        available: Boolean(d && kycViewPath(d, { admin: true })),
      };
    })
  );

  const lastEnquiry = await prisma.enquiry.findFirst({
    where: { retailerId: id },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });

  return {
    retailer: {
      ...shapeRetailer(retailer),
      approvedAt: retailer.approvedAt,
      lastLoginAt: retailer.lastLoginAt,
    },
    reviewedBy: retailer.approvedBy || null,
    documents,
    activity: {
      enquiryCount: retailer._count.enquiries,
      lastEnquiryAt: lastEnquiry?.createdAt || null,
      lastLoginAt: retailer.lastLoginAt,
    },
  };
}

// =============================================================================
// Review actions — approve / reject / request resubmit / suspend
// =============================================================================

/**
 * Admin manually marks a retailer's email as verified — for cases where the
 * verification email never reached them (spam, typo, dead mailbox). Clears the
 * pending token so any stale link is invalidated.
 */
export async function markEmailVerified(id) {
  const retailer = await loadForReview(id);
  if (retailer.isVerifiedEmail) {
    throw new AppError("This retailer's email is already verified.", 409);
  }
  await prisma.retailer.update({
    where: { id },
    data: {
      isVerifiedEmail: true,
      verifyToken: null,
      verifyTokenExpiry: null,
    },
  });
  return getRetailerDetail(id);
}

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
  await prisma.$transaction([
    prisma.retailer.update({
      where: { id },
      data: {
        status: "SUSPENDED",
        approvedById: adminId,
        kycReviewedAt: new Date(),
        rejectionReason: reason || retailer.rejectionReason,
      },
    }),
    prisma.notification.create({
      data: {
        audience: "RETAILER",
        retailerId: id,
        type: "CUSTOM",
        title: "Account suspended",
        message: reason ? `Your account has been suspended. Reason: ${reason}` : "Your account has been suspended.",
        referenceType: "Retailer",
        referenceId: id,
      },
    }),
    // Sign the retailer out everywhere — requireRetailer also blocks SUSPENDED.
    prisma.session.deleteMany({ where: { retailerId: id } }),
  ]);

  sendKycEmail(retailer, retailerSuspendedEmail({ name: retailer.name, reason }));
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
        // Lifting a suspension keeps the original approval date.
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

/** Any retailer's KYC document of one type — admin only (route-guarded). */
export async function getRetailerKycDocument(retailerId, type) {
  if (!KYC_DOC_TYPES.includes(type)) throw new AppError("Document not found", 404);
  return prisma.kycDocument.findUnique({ where: { retailerId_type: { retailerId, type } } });
}
