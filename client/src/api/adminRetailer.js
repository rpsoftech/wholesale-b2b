import api from "./axios";

const base = "/admin/retailers";

export const adminRetailerApi = {
  // params: { page, limit, status, search }
  list: (params) => api.get(base, { params }).then((r) => r.data),

  // { PENDING, APPROVED, REJECTED, RESUBMIT_REQUIRED, SUSPENDED, ALL, awaitingReview }
  stats: () => api.get(`${base}/stats`).then((r) => r.data.data),

  create: (payload) => api.post(base, payload).then((r) => r.data),

  detail: (id) => api.get(`${base}/${id}`).then((r) => r.data),

  approve: (id) => api.post(`${base}/${id}/approve`).then((r) => r.data),

  reject: (id, reason) =>
    api.post(`${base}/${id}/reject`, { reason }).then((r) => r.data),

  requestResubmit: (id, reason) =>
    api.post(`${base}/${id}/request-resubmit`, { reason }).then((r) => r.data),

  suspend: (id, reason) =>
    api.post(`${base}/${id}/suspend`, { reason }).then((r) => r.data),

  reinstate: (id) =>
    api.post(`${base}/${id}/reinstate`).then((r) => r.data),

  verifyEmail: (id) =>
    api.post(`${base}/${id}/verify-email`).then((r) => r.data),
};
