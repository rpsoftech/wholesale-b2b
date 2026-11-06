import api from "./axios";

export const pageContentApi = {
  // Storefront — published content only ({ content, publishedAt }).
  getPublished: (slug) => api.get(`/public/pages/${slug}`).then((r) => r.data.data),

  // Active footer legal pages ([{ slug, label }]) — used by the site footer.
  getLegalNav: () => api.get(`/public/pages/legal-nav`).then((r) => r.data.data),

  // Admin CMS
  getAdmin: (slug) => api.get(`/admin/pages/${slug}`).then((r) => r.data.data),
  saveDraft: (slug, content) =>
    api.put(`/admin/pages/${slug}/draft`, { content }).then((r) => r.data.data),
  publish: (slug, content) =>
    api.post(`/admin/pages/${slug}/publish`, { content }).then((r) => r.data.data),
  discard: (slug) => api.post(`/admin/pages/${slug}/discard`).then((r) => r.data.data),
};
