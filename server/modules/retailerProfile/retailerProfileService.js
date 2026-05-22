import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";
import { RedisService } from "../../utils/redisService.js";

// Columns returned for the profile view — no password / tokens / OTP.
const PROFILE_SELECT = {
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
  country: true,
  gstNumber: true,
  panNumber: true,
  status: true,
  rejectionReason: true,
  isVerifiedEmail: true,
  isVerifiedPhone: true,
  kycSubmittedAt: true,
  kycReviewedAt: true,
  approvedAt: true,
  lastLoginAt: true,
  createdAt: true,
};

const profileKey = (id) => `retailer:profile:${id}`;
const dashboardKey = (id) => `retailer:dashboard:${id}`;

// Short TTLs — fresh enough for a portal, still cuts repeat DB round trips
// (the storefront navbar probes the profile on every page load).
const PROFILE_TTL = 60;
const DASHBOARD_TTL = 45;

/**
 * Composite onboarding state — mirrors the KYC status page so the portal
 * and the KYC screens always agree.
 */
function accountStateOf(r) {
  switch (r.status) {
    case "SUSPENDED":
      return "SUSPENDED";
    case "REJECTED":
      return "REJECTED";
    case "RESUBMIT_REQUIRED":
      return "RESUBMIT_REQUIRED";
    case "APPROVED":
      return "APPROVED";
    default: // PENDING
      return r.kycSubmittedAt ? "UNDER_REVIEW" : "KYC_PENDING";
  }
}

/** Drop this retailer's cached profile + dashboard (call after any write). */
async function invalidateRetailer(retailerId) {
  await Promise.all([
    RedisService.deleteCache(profileKey(retailerId)),
    RedisService.deleteCache(dashboardKey(retailerId)),
  ]);
}

export async function getProfile(retailerId) {
  const cached = await RedisService.getCache(profileKey(retailerId));
  if (cached) return cached;

  const r = await prisma.retailer.findUnique({
    where: { id: retailerId },
    select: PROFILE_SELECT,
  });
  if (!r) throw new AppError("Account not found", 404);

  const shaped = { ...r, accountState: accountStateOf(r) };
  await RedisService.setCache(profileKey(retailerId), shaped, PROFILE_TTL);
  return shaped;
}

export async function updateProfile(retailerId, data) {
  // Drop undefined keys so an empty PATCH is a clean no-op.
  const patch = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) patch[k] = v;
  }
  const updated = await prisma.retailer.update({
    where: { id: retailerId },
    data: patch,
    select: PROFILE_SELECT,
  });

  await invalidateRetailer(retailerId);
  return { ...updated, accountState: accountStateOf(updated) };
}

/** Dashboard summary — enquiry counts + recent activity. */
export async function getDashboard(retailerId) {
  const cached = await RedisService.getCache(dashboardKey(retailerId));
  if (cached) return cached;

  // Read-only — run concurrently (no transaction): pipelined, no BEGIN/COMMIT.
  const [grouped, recent, activeBaskets] = await Promise.all([
    prisma.enquiry.groupBy({
      by: ["status"],
      where: { retailerId },
      _count: true,
    }),
    prisma.enquiry.findMany({
      where: { retailerId },
      orderBy: { createdAt: "desc" }, // indexed (retailerId, status, createdAt)
      take: 5,
      select: {
        id: true,
        enquiryNumber: true,
        status: true,
        createdAt: true,
        _count: { select: { items: true } },
      },
    }),
    prisma.enquiryBasket.count({
      where: { retailerId, status: "ACTIVE" },
    }),
  ]);

  // Fold the grouped counts into a flat map + a total.
  const byStatus = {};
  let totalEnquiries = 0;
  for (const g of grouped) {
    byStatus[g.status] = g._count;
    totalEnquiries += g._count;
  }
  const countOf = (...keys) =>
    keys.reduce((sum, k) => sum + (byStatus[k] || 0), 0);

  const result = {
    stats: {
      totalEnquiries,
      pending: countOf("PENDING", "IN_REVIEW", "CONTACTED"),
      quoted: countOf("QUOTED", "NEGOTIATING"),
      confirmed: countOf("CONFIRMED"),
      activeBaskets,
    },
    recentEnquiries: recent.map((e) => ({
      id: e.id,
      enquiryNumber: e.enquiryNumber,
      status: e.status,
      itemCount: e._count.items,
      createdAt: e.createdAt,
    })),
  };

  await RedisService.setCache(dashboardKey(retailerId), result, DASHBOARD_TTL);
  return result;
}
