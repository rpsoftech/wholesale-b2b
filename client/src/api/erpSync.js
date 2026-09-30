import api from "./axios";

const base = "/admin/sync";

export const erpSyncApi = {
  // → { source, running, cron, lastProduct, lastMasters, lastSuccessfulAt, counts }
  status: () => api.get(`${base}/status`).then((r) => r.data.data),

  // scope: "all" | "products" | "masters" → 202 { scope }; rejects with status 409 if a sync is already running
  run: (scope = "all") =>
    api.post(`${base}/run`, { scope }).then((r) => r.data.data),

  // params: { page, limit, entityType (PRODUCT|MASTER_DATA), status (RUNNING|SUCCESS|PARTIAL|FAILED) }
  logs: (params) => api.get(`${base}/logs`, { params }).then((r) => r.data.data),

  // full SyncLog incl. errorDetails + metadata
  log: (id) => api.get(`${base}/logs/${id}`).then((r) => r.data.data),
};
