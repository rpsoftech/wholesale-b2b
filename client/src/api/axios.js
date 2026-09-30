import axios from "axios";

const BASE_URL = import.meta.env.VITE_BASE_URL;

/** Absolute URL for an API path (e.g. a protected file endpoint opened in a new tab). */
export const apiUrl = (path) => `${(BASE_URL || "").replace(/\/$/, "")}${path}`;

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // send session cookie
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

// Friendly fallback messages when the server doesn't provide one.
const STATUS_MESSAGE = {
  400: "Invalid request. Please check the details and try again.",
  403: "You don't have permission to do this.",
  404: "The requested item could not be found.",
  409: "This conflicts with existing data.",
  413: "The file is too large to upload.",
  422: "Some details are invalid. Please review and try again.",
  429: "Too many requests. Please wait a moment and try again.",
  500: "Something went wrong on our end. Please try again.",
  502: "Server is unreachable. Please try again shortly.",
  503: "Service temporarily unavailable. Please try again shortly.",
};

// Guard so a burst of failed requests triggers only one redirect.
let redirecting = false;

/**
 * On an authentication failure, bounce the user to the right login screen —
 * but only when they're inside a protected area. Public pages (home,
 * catalogue) probe the session deliberately and must NOT redirect.
 */
function handleAuthFailure() {
  if (redirecting || typeof window === "undefined") return;
  const path = window.location.pathname;

  if (path.startsWith("/admin")) {
    redirecting = true;
    window.location.replace("/rpgold/admin/login");
  } else if (path.startsWith("/portal") || path.startsWith("/kyc")) {
    redirecting = true;
    window.location.replace("/login");
  }
}

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // No response — network down, CORS, DNS, or timeout.
    if (!err.response) {
      return Promise.reject({
        status: 0,
        message:
          err.code === "ECONNABORTED"
            ? "The request timed out. Please try again."
            : "Network error — please check your connection.",
        errors: undefined,
        raw: null,
      });
    }

    const { status, data } = err.response;

    // Session expired / not authenticated inside a protected area.
    // The /me calls (admin + retailer auth contexts) are deliberate session
    // probes that are EXPECTED to 401 when signed out — never redirect on
    // those, or one role's background probe would eject the other role's user.
    const reqUrl = err.config?.url || "";
    const skipAuthRedirect = err.config?.skipAuthRedirect;
    if (status === 401 && !reqUrl.endsWith("/me") && !skipAuthRedirect)
      handleAuthFailure();

    return Promise.reject({
      status,
      message:
        data?.message ||
        STATUS_MESSAGE[status] ||
        err.message ||
        "Something went wrong",
      errors: data?.errors, // Zod field-level errors
      raw: data,
    });
  }
);

export default api;
