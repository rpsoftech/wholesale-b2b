import api from "./axios";

const base = "/admin/enquiries";

export const adminEnquiryApi = {
  // params: { page, limit, status, assignedToId, unassigned, q, dateFrom, dateTo }
  list: (params) => api.get(base, { params }).then((r) => r.data.data),

  stats: () => api.get(`${base}/stats`).then((r) => r.data.data),

  detail: (id) => api.get(`${base}/${id}`).then((r) => r.data.data),

  updateStatus: (id, { status, note }) =>
    api
      .patch(`${base}/${id}/status`, { status, note: note ?? null })
      .then((r) => r.data.data),

  assign: (id, assignedToId) =>
    api
      .patch(`${base}/${id}/assign`, { assignedToId: assignedToId || null })
      .then((r) => r.data.data),

  setNote: (id, internalNote) =>
    api
      .patch(`${base}/${id}/note`, { internalNote: internalNote ?? null })
      .then((r) => r.data.data),
};
