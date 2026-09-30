import api from "./axios";

const base = "/admin/products";

export const adminProductApi = {
  // params: { page, limit, q, category (slug), visibility, isActive ("true"/"false"),
  //          source ("erp"|"manual"), hasImages ("true"/"false"), erpActive ("true"/"false") }
  list: (params) => api.get(base, { params }).then((r) => r.data.data),

  stats: () => api.get(`${base}/stats`).then((r) => r.data.data),

  // → [{ id, slug, name, isActive, productCount }] (all categories, incl. empty)
  categories: () => api.get(`${base}/categories`).then((r) => r.data.data),

  images: (id) => api.get(`${base}/${id}/images`).then((r) => r.data.data),

  // Image management (uploads go through uploadBatchToCdn with the SKU).
  deleteImage: (id, imageId) =>
    api.delete(`${base}/${id}/images/${imageId}`).then((r) => r.data.data),
  setPrimaryImage: (id, imageId) =>
    api.patch(`${base}/${id}/images/${imageId}/primary`).then((r) => r.data.data),
  reorderImages: (id, ids) =>
    api.put(`${base}/${id}/images/order`, { ids }).then((r) => r.data.data),

  update: (id, patch) =>
    api.patch(`${base}/${id}`, patch).then((r) => r.data.data),

  // Publish = show on the website (isActive). New ERP products start unpublished.
  bulkPublish: (ids, isActive) =>
    api.patch(`${base}/bulk-publish`, { ids, isActive }).then((r) => r.data.data),

  bulkVisibility: (ids, visibility) =>
    api
      .patch(`${base}/bulk-visibility`, { ids, visibility })
      .then((r) => r.data.data),
};
