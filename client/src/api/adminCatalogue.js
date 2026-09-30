import api from "./axios";

const base = "/admin/catalogue";

/** Master types accepted by POST/PATCH /admin/catalogue/masters/:type */
export const MASTER_TYPES = {
  purities: "purities",
  metalColors: "metal-colors",
  stoneTypes: "stone-types",
  occasions: "occasions",
};

export const adminCatalogueApi = {
  // ── Categories ─────────────────────────────────────────────────────────
  // → [{ id, slug, name, description, imageUrl, sortOrder, isActive, updatedAt, parentId,
  //      productCount, liveCount, withoutImages }]
  categories: () => api.get(`${base}/categories`).then((r) => r.data.data),

  // body { name, description?, imageUrl?, sortOrder?, isActive? } (409 on duplicate name)
  createCategory: (body) =>
    api.post(`${base}/categories`, body).then((r) => r.data.data),

  // slug never changes — it is the public URL
  updateCategory: (id, patch) =>
    api.patch(`${base}/categories/${id}`, patch).then((r) => r.data.data),

  // 409 while it still has products
  deleteCategory: (id) =>
    api.delete(`${base}/categories/${id}`).then((r) => r.data.data),

  // ── Collections ────────────────────────────────────────────────────────
  // → [{ id, erpId, isErp, slug, name, description, imageUrl, bannerImage, sortOrder, isActive,
  //      lastSyncedAt, updatedAt, productCount, liveCount }]
  collections: () => api.get(`${base}/collections`).then((r) => r.data.data),

  createCollection: (body) =>
    api.post(`${base}/collections`, body).then((r) => r.data.data),

  // name is rejected (400) for ERP rows
  updateCollection: (id, patch) =>
    api.patch(`${base}/collections/${id}`, patch).then((r) => r.data.data),

  // ERP rows → 400; rows with products → 409
  deleteCollection: (id) =>
    api.delete(`${base}/collections/${id}`).then((r) => r.data.data),

  // ── Masters ────────────────────────────────────────────────────────────
  // → { purities, metalColors, stoneTypes, occasions } each [{ id, erpId, isErp, slug, name,
  //      sortOrder, isActive, updatedAt, usageCount, hexCode? }]
  masters: () => api.get(`${base}/masters`).then((r) => r.data.data),

  // type ∈ MASTER_TYPES values; body { name, hexCode? (metal-colors), sortOrder?, isActive? }
  createMaster: (type, body) =>
    api.post(`${base}/masters/${type}`, body).then((r) => r.data.data),

  // name is rejected (400) for ERP rows
  updateMaster: (type, id, patch) =>
    api.patch(`${base}/masters/${type}/${id}`, patch).then((r) => r.data.data),
};
