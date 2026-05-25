import api from "./axios";

const base = "/public/products";

export const publicCatalogueApi = {
  // params: { page, limit, q, category, collection, productType, gender, isFeatured, isNewArrival, isBestSeller }
  list: (params) => api.get(base, { params }).then((r) => r.data.data),

  detail: (slug) => api.get(`${base}/${slug}`).then((r) => r.data.data),

  facets: () => api.get(`${base}/facets`).then((r) => r.data.data),
};
