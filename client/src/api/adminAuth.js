import api from "./axios";

export const adminAuthApi = {
  login: (email, password) =>
    api.post("/auth/admin/login", { email, password }).then((r) => r.data),

  verifyOtp: (email, otp) =>
    api.post("/auth/admin/verify-otp", { email, otp }).then((r) => r.data),

  resendOtp: (email) =>
    api.post("/auth/admin/resend-otp", { email }).then((r) => r.data),

  forgotPassword: (email) =>
    api.post("/auth/admin/forgot-password", { email }).then((r) => r.data),

  resetPassword: (token, newPassword) =>
    api
      .post("/auth/admin/reset-password", { token, newPassword })
      .then((r) => r.data),

  logout: () => api.post("/auth/admin/logout").then((r) => r.data),

  me: () => api.get("/auth/admin/me").then((r) => r.data),

  // Own profile: { name?, phone? } → updated admin
  updateMe: (patch) => api.patch("/auth/admin/me", patch).then((r) => r.data.data),

  changePassword: (currentPassword, newPassword) =>
    api.post("/auth/admin/change-password", { currentPassword, newPassword }).then((r) => r.data),
};
