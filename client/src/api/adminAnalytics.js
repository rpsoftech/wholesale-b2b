import api from "./axios";

export const adminAnalyticsApi = {
  // period: "7D" | "30D" | "90D" | "YTD"
  get: (period) => api.get("/admin/analytics", { params: { period } }).then((r) => r.data.data),
};
