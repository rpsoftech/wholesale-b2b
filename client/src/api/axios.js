import axios from "axios";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // send session cookie
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const data = err.response?.data;
    return Promise.reject({
      status: err.response?.status,
      message: data?.message || err.message || "Something went wrong",
      errors: data?.errors, // Zod field-level errors
      raw: data,
    });
  }
);

export default api;
