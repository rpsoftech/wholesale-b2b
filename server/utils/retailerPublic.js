/**
 * Pure helpers shared across retailerAuth / retailerKyc / admin retailer modules.
 * No Prisma, no side effects — just derive view models from a retailer row.
 */

export const KYC_DOC_TYPES = [
  "GST_CERTIFICATE",
  "PAN_CARD",
  "BUSINESS_PROOF",
  "SHOP_PHOTO",
];

export const KYC_DOC_LABELS = {
  GST_CERTIFICATE: "GST Certificate",
  PAN_CARD: "PAN Card",
  BUSINESS_PROOF: "Business Registration Proof",
  SHOP_PHOTO: "Shop / Office Photograph",
};

/**
 * Single source of truth for the retailer's onboarding stage.
 * Drives both the status screen and routing decisions on the client.
 */
export function deriveKycStage(retailer) {
  if (!retailer) return "UNKNOWN";
  if (retailer.status === "SUSPENDED") return "SUSPENDED";
  if (!retailer.isVerifiedEmail) return "EMAIL_PENDING";
  if (retailer.status === "RESUBMIT_REQUIRED") return "RESUBMIT_REQUIRED";
  if (retailer.status === "REJECTED") return "REJECTED";
  if (retailer.status === "APPROVED") return "APPROVED";
  // status === PENDING from here
  if (!retailer.kycSubmittedAt) return "KYC_PENDING";
  return "UNDER_REVIEW";
}

/** Strip sensitive fields — never expose password / tokens / OTP hashes. */
export function shapeRetailer(retailer) {
  if (!retailer) return null;
  return {
    id: retailer.id,
    name: retailer.name,
    email: retailer.email,
    phone: retailer.phone,
    businessName: retailer.businessName,
    businessType: retailer.businessType,
    businessAddress: retailer.businessAddress,
    city: retailer.city,
    state: retailer.state,
    pincode: retailer.pincode,
    country: retailer.country,
    gstNumber: retailer.gstNumber,
    panNumber: retailer.panNumber,
    status: retailer.status,
    kycStage: deriveKycStage(retailer),
    rejectionReason: retailer.rejectionReason,
    isVerifiedEmail: retailer.isVerifiedEmail,
    kycSubmittedAt: retailer.kycSubmittedAt,
    kycReviewedAt: retailer.kycReviewedAt,
    approvedAt: retailer.approvedAt,
    lastLoginAt: retailer.lastLoginAt,
    createdAt: retailer.createdAt,
  };
}
