import { successResponse } from "../../utils/responseHandler.js";
import {
  listNotifications,
  getSummary,
  markRead,
  markAllRead,
} from "./notificationService.js";
import { listQuerySchema, idParamSchema } from "./notificationValidator.js";

// These routes mount under requireAdmin → always the ADMIN audience.
const ADMIN_SCOPE = { audience: "ADMIN" };

export async function list(req, res, next) {
  try {
    const query = listQuerySchema.parse(req.query);
    const result = await listNotifications(ADMIN_SCOPE, query);
    return successResponse(res, 200, "OK", result);
  } catch (err) {
    next(err);
  }
}

export async function summary(req, res, next) {
  try {
    const result = await getSummary(ADMIN_SCOPE);
    return successResponse(res, 200, "OK", result);
  } catch (err) {
    next(err);
  }
}

export async function read(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const result = await markRead(ADMIN_SCOPE, id);
    return successResponse(res, 200, "Marked as read", result);
  } catch (err) {
    next(err);
  }
}

export async function readAll(req, res, next) {
  try {
    const result = await markAllRead(ADMIN_SCOPE);
    return successResponse(res, 200, "All notifications marked read", result);
  } catch (err) {
    next(err);
  }
}
