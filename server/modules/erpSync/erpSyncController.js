import { successResponse } from "../../utils/responseHandler.js";
import { startSync, syncStatus, listLogs, getLog } from "./erpSyncService.js";
import { runSchema, logsQuerySchema, idParamSchema } from "./erpSyncValidator.js";

/**
 * Kicks off a sync and returns immediately (202) — a full product sync can
 * take longer than a request should stay open. Poll GET /status for progress.
 */
export async function run(req, res, next) {
  try {
    const { scope } = runSchema.parse(req.body || {});
    const { done } = await startSync({ scope, trigger: "MANUAL", triggeredById: req.admin.id });
    done.catch((err) => console.error("[erp-sync] manual sync failed:", err.message));
    return successResponse(res, 202, "Sync started", { scope });
  } catch (err) {
    next(err);
  }
}

export async function status(_req, res, next) {
  try {
    return successResponse(res, 200, "OK", await syncStatus());
  } catch (err) {
    next(err);
  }
}

export async function logs(req, res, next) {
  try {
    const query = logsQuerySchema.parse(req.query);
    return successResponse(res, 200, "OK", await listLogs(query));
  } catch (err) {
    next(err);
  }
}

export async function logDetail(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    return successResponse(res, 200, "OK", await getLog(id));
  } catch (err) {
    next(err);
  }
}
