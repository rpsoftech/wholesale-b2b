import session from "express-session";
import pgSession from "connect-pg-simple";

/**
 * Admin and retailer logins live in SEPARATE session cookies, so one browser
 * can be signed in to the admin console and the retailer portal at the same
 * time — signing in or out of one never touches the other.
 *
 *   rp_admin.sid     → /api/v1/admin/*, /api/v1/auth/admin/*
 *   rp_retailer.sid  → everything else (retailer auth/portal, public catalogue)
 *
 * Both are stored in the same Postgres "Session" table; they are just
 * different rows. Code keeps reading req.session.user as before.
 */
export const ADMIN_COOKIE = "rp_admin.sid";
export const RETAILER_COOKIE = "rp_retailer.sid";

const ADMIN_PATH = /^\/api\/v1\/(admin|auth\/admin)(\/|$)/;

const isProd = process.env.NODE_ENV === "production";

// Shared cookie options — clearCookie must use the same ones or the browser
// keeps the cookie (matters for SameSite=None + Secure in production).
export const COOKIE_OPTIONS = {
  maxAge: 1000 * 60 * 60 * 24 * 7, // 7 day session
  httpOnly: true,
  // Prod: frontend and API are on different subdomains → cross-site cookie
  // needs SameSite=None + Secure. Dev: same-origin via the Vite proxy.
  sameSite: isProd ? "none" : "lax",
  secure: isProd,
  path: "/",
};

export function createSessionMiddleware(pgPool) {
  const Store = pgSession(session);
  const store = new Store({
    pool: pgPool,
    tableName: "Session",
    // express-session touches the row on every request (an extra UPDATE round
    // trip). The cookie isn't rolling, so a session still ends 7 days after login.
    disableTouch: true,
  });

  const make = (name) =>
    session({
      name,
      store,
      secret: process.env.SESSION_SECRET_KEY || "your-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: COOKIE_OPTIONS,
    });

  const adminSession = make(ADMIN_COOKIE);
  const retailerSession = make(RETAILER_COOKIE);

  return function pickSession(req, res, next) {
    return (ADMIN_PATH.test(req.path) ? adminSession : retailerSession)(req, res, next);
  };
}

/** Destroy the current session and drop its cookie. */
export function endSession(req, res, cookieName) {
  return new Promise((resolve, reject) => {
    req.session.destroy((err) => {
      if (err) return reject(err);
      const { maxAge, ...opts } = COOKIE_OPTIONS; // eslint-disable-line no-unused-vars
      res.clearCookie(cookieName, opts);
      resolve();
    });
  });
}
