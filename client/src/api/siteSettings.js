import api from "./axios";

export const siteSettingsApi = {
  // Public — safe for anyone (storefront WhatsApp float, footer, etc.)
  getPublic: () => api.get("/public/settings").then((r) => r.data.data),

  // Admin — full settings + update
  getAdmin: () => api.get("/admin/settings").then((r) => r.data.data),
  update: (patch) =>
    api.patch("/admin/settings", patch).then((r) => r.data.data),
};
