import { successResponse } from "../../utils/responseHandler.js";
import {
  listApprovedReviews,
  checkEligibility,
  createReview,
  listMyReviews,
  adminListReviews,
  moderateReview,
  deleteReview,
} from "./reviewService.js";
import {
  slugParamSchema,
  publicListQuerySchema,
  createReviewSchema,
  adminListQuerySchema,
  idParamSchema,
  moderateSchema,
} from "./reviewValidator.js";

// ---- Public ----------------------------------------------------------------

export async function publicList(req, res, next) {
  try {
    const { slug } = slugParamSchema.parse(req.params);
    const query = publicListQuerySchema.parse(req.query);
    return successResponse(res, 200, "OK", await listApprovedReviews(slug, query));
  } catch (err) {
    next(err);
  }
}

// ---- Retailer (behind requireRetailer → req.retailer is set) ---------------

export async function eligibility(req, res, next) {
  try {
    const { slug } = slugParamSchema.parse(req.params);
    return successResponse(res, 200, "OK", await checkEligibility(req.retailer, slug));
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const body = createReviewSchema.parse(req.body || {});
    const result = await createReview(req.retailer, body);
    return successResponse(res, 201, "Review submitted — it will appear once approved.", result);
  } catch (err) {
    next(err);
  }
}

export async function mine(req, res, next) {
  try {
    const query = publicListQuerySchema.pick({ page: true, limit: true }).parse(req.query);
    return successResponse(res, 200, "OK", await listMyReviews(req.retailer.id, query));
  } catch (err) {
    next(err);
  }
}

// ---- Admin (behind requireAdmin + requirePermission) -----------------------

export async function adminList(req, res, next) {
  try {
    const query = adminListQuerySchema.parse(req.query);
    return successResponse(res, 200, "OK", await adminListReviews(query));
  } catch (err) {
    next(err);
  }
}

export async function adminModerate(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const body = moderateSchema.parse(req.body || {});
    const result = await moderateReview(req.admin.id, id, body);
    return successResponse(res, 200, "Review updated", result);
  } catch (err) {
    next(err);
  }
}

export async function adminDelete(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    return successResponse(res, 200, "Review deleted", await deleteReview(id));
  } catch (err) {
    next(err);
  }
}
