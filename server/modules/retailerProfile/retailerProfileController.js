import { successResponse } from "../../utils/responseHandler.js";
import {
  getProfile,
  updateProfile,
  getDashboard,
} from "./retailerProfileService.js";
import { updateProfileSchema } from "./retailerProfileValidator.js";

// All routes mount behind requireRetailer → req.retailer is always set.

export async function profile(req, res, next) {
  try {
    const data = await getProfile(req.retailer.id);
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const body = updateProfileSchema.parse(req.body);
    const data = await updateProfile(req.retailer.id, body);
    return successResponse(res, 200, "Profile updated", data);
  } catch (err) {
    next(err);
  }
}

export async function dashboard(req, res, next) {
  try {
    const data = await getDashboard(req.retailer.id);
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}
