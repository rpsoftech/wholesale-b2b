import api from "./axios";

const base = "/auth/retailer";

export const retailerAuthApi = {
  register: (payload) =>
    api.post(`${base}/register`, payload).then((r) => r.data),

  verifyEmail: (token) =>
    api.post(`${base}/verify-email`, { token }).then((r) => r.data),

  resendVerification: (email) =>
    api.post(`${base}/resend-verification`, { email }).then((r) => r.data),

  login: (email, password) =>
    api.post(`${base}/login`, { email, password }).then((r) => r.data),

  verifyOtp: (email, otp) =>
    api.post(`${base}/verify-otp`, { email, otp }).then((r) => r.data),

  resendOtp: (email) =>
    api.post(`${base}/resend-otp`, { email }).then((r) => r.data),

  forgotPassword: (email) =>
    api.post(`${base}/forgot-password`, { email }).then((r) => r.data),

  resetPassword: (token, newPassword) =>
    api
      .post(`${base}/reset-password`, { token, newPassword })
      .then((r) => r.data),

  logout: () => api.post(`${base}/logout`).then((r) => r.data),

  me: () => api.get(`${base}/me`).then((r) => r.data),
};
