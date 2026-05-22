import api from "./axios";

const base = "/retailer";

// Each call unwraps the { success, message, data } envelope to its payload.
export const retailerProfileApi = {
  getProfile: () => api.get(`${base}/profile`).then((r) => r.data.data),

  updateProfile: (payload) =>
    api.patch(`${base}/profile`, payload).then((r) => r.data.data),

  getDashboard: () => api.get(`${base}/dashboard`).then((r) => r.data.data),
};
