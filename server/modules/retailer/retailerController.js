import { successResponse } from "../../utils/responseHandler.js";
import {
  listRetailers,
  getRetailerDetail,
  createRetailerByAdmin,
  approveRetailer,
  rejectRetailer,
  requestResubmit,
  suspendRetailer,
  reinstateRetailer,
  markEmailVerified,
  getRetailerKycDocument,
  retailerStats,
} from "./retailerService.js";
import { sendKycFile } from "../../utils/kycFiles.js";
import {
  listQuerySchema,
  idParamSchema,
  reasonSchema,
  optionalReasonSchema,
  adminCreateRetailerSchema,
} from "./retailerValidator.js";

export async function stats(_req, res, next) {
  try {
    return successResponse(res, 200, "OK", await retailerStats());
  } catch (err) {
    next(err);
  }
}

export async function list(req, res, next) {
  try {
    const query = listQuerySchema.parse(req.query);
    const result = await listRetailers(query);
    return successResponse(res, 200, "OK", result);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const data = adminCreateRetailerSchema.parse(req.body);
    const result = await createRetailerByAdmin(data);
    return successResponse(res, 201, "Retailer registered", result);
  } catch (err) {
    next(err);
  }
}

export async function detail(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const result = await getRetailerDetail(id);
    return successResponse(res, 200, "OK", result);
  } catch (err) {
    next(err);
  }
}

export async function approve(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const result = await approveRetailer(id, req.admin.id);
    return successResponse(res, 200, "Retailer approved", result);
  } catch (err) {
    next(err);
  }
}

export async function reject(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const { reason } = reasonSchema.parse(req.body);
    const result = await rejectRetailer(id, req.admin.id, reason);
    return successResponse(res, 200, "Retailer rejected", result);
  } catch (err) {
    next(err);
  }
}

export async function resubmit(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const { reason } = reasonSchema.parse(req.body);
    const result = await requestResubmit(id, req.admin.id, reason);
    return successResponse(res, 200, "Re-upload requested", result);
  } catch (err) {
    next(err);
  }
}

export async function suspend(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const { reason } = optionalReasonSchema.parse(req.body);
    const result = await suspendRetailer(id, req.admin.id, reason);
    return successResponse(res, 200, "Retailer suspended", result);
  } catch (err) {
    next(err);
  }
}

export async function reinstate(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const result = await reinstateRetailer(id, req.admin.id);
    return successResponse(res, 200, "Retailer reinstated", result);
  } catch (err) {
    next(err);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const result = await markEmailVerified(id);
    return successResponse(res, 200, "Email marked as verified", result);
  } catch (err) {
    next(err);
  }
}

/** Stream a retailer's KYC document to an admin with RETAILER_VIEW. */
export async function kycFile(req, res, next) {
  try {
    const doc = await getRetailerKycDocument(req.params.id, req.params.type);
    return await sendKycFile(res, doc);
  } catch (err) {
    next(err);
  }
}
