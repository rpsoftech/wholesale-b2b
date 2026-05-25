import { successResponse } from "../../utils/responseHandler.js";
import {
  getPublicSettings,
  getAdminSettings,
  updateSettings,
} from "./siteSettingsService.js";
import { updateSettingsSchema } from "./siteSettingsValidator.js";

export async function publicGet(_req, res, next) {
  try {
    const data = await getPublicSettings();
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function adminGet(_req, res, next) {
  try {
    const data = await getAdminSettings();
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function adminUpdate(req, res, next) {
  try {
    const body = updateSettingsSchema.parse(req.body);
    const data = await updateSettings(body);
    return successResponse(res, 200, "Settings updated", data);
  } catch (err) {
    next(err);
  }
}
