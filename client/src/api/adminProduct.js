import api from "./axios";

const base = "/admin/products";

export const adminProductApi = {
  // params: { page, limit, q, category, visibility, isActive }
  list: (params) => api.get(base, { params }).then((r) => r.data.data),

  stats: () => api.get(`${base}/stats`).then((r) => r.data.data),

  images: (id) => api.get(`${base}/${id}/images`).then((r) => r.data.data),

  update: (id, patch) =>
    api.patch(`${base}/${id}`, patch).then((r) => r.data.data),

  bulkVisibility: (ids, visibility) =>
    api
      .patch(`${base}/bulk-visibility`, { ids, visibility })
      .then((r) => r.data.data),
};
