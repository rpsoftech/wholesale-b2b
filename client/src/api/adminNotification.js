import api from "./axios";

const base = "/admin/notifications";

export const adminNotificationApi = {
  // params: { page, limit, status }
  list: (params) => api.get(base, { params }).then((r) => r.data),

  // unread count + recent items — drives the topbar bell
  summary: () => api.get(`${base}/summary`).then((r) => r.data),

  read: (id) => api.post(`${base}/${id}/read`).then((r) => r.data),

  readAll: () => api.post(`${base}/read-all`).then((r) => r.data),
};
