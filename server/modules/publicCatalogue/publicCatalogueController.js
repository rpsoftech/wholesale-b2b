import prisma from "../../config/prismaClient.js";
import { successResponse } from "../../utils/responseHandler.js";
import {
  listProducts,
  getProductBySlug,
  listFacets,
} from "./publicCatalogueService.js";
import {
  listQuerySchema,
  slugParamSchema,
} from "./publicCatalogueValidator.js";

// Only signed-in retailers see RETAILERS_ONLY products on the storefront.
// Admins viewing /catalogue see the same view a guest would — that way the
// storefront preview is accurate. Admins manage trade-only stock from
// /admin/products instead.
function canSeePrivate(req) {
  const u = req.session?.user;
  return Boolean(u?.retailerId);
}

async function isApprovedRetailer(req) {
  const retailerId = req.session?.user?.retailerId;
  if (!retailerId) return false;
  const r = await prisma.retailer.findUnique({ where: { id: retailerId }, select: { status: true } });
  return r?.status === "APPROVED";
}

export async function list(req, res, next) {
  try {
    const query = listQuerySchema.parse(req.query);
    const data = await listProducts(query, { canSeePrivate: canSeePrivate(req) });
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function detail(req, res, next) {
  try {
    const { slug } = slugParamSchema.parse(req.params);
    const data = await getProductBySlug(slug, {
      canSeePrivate: canSeePrivate(req),
      canSeeTradeTerms: await isApprovedRetailer(req),
    });
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function facets(req, res, next) {
  try {
    const data = await listFacets({ canSeePrivate: canSeePrivate(req) });
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}
