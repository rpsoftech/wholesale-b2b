import { lazy } from "react";

/**
 * A drop-in replacement for React.lazy that recovers from the "stale chunk"
 * failure after a deploy.
 *
 * When a new build ships, the already-loaded index.js still references the OLD
 * hashed chunk filenames. If a user (with the old page open, or behind a CDN
 * serving a stale index) navigates to a lazy route, the dynamic import 404s
 * with "Failed to fetch dynamically imported module" and the whole route
 * crashes into the ErrorBoundary.
 *
 * The fix: on a chunk-load error, force ONE hard reload. The reload fetches a
 * fresh index.html that points at the correct, current chunk names. A
 * sessionStorage guard prevents an infinite reload loop if the asset is
 * genuinely missing (real 404, offline, etc.).
 */
const RELOAD_GUARD_KEY = "chunk-reload-at";
const RELOAD_COOLDOWN_MS = 10_000;

function isChunkLoadError(err) {
  const msg = String(err?.message || "");
  return (
    err?.name === "ChunkLoadError" ||
    msg.includes("Failed to fetch dynamically imported module") ||
    msg.includes("error loading dynamically imported module") ||
    msg.includes("Importing a module script failed")
  );
}

export default function lazyWithReload(factory) {
  const Component = lazy(async () => {
    try {
      const mod = await factory();
      // Loaded fine — clear any prior guard so future stale chunks can reload.
      try {
        sessionStorage.removeItem(RELOAD_GUARD_KEY);
      } catch {
        // sessionStorage may be unavailable (private mode) — ignore.
      }
      return mod;
    } catch (err) {
      // Production only: after a deploy, old chunk names 404 and one reload
      // fetches the new build. In dev the Vite server handles re-bundling
      // itself — reloading here too just causes surprise hard refreshes.
      if (import.meta.env.PROD && isChunkLoadError(err)) {
        let last = 0;
        try {
          last = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
        } catch {
          // ignore
        }
        if (Date.now() - last > RELOAD_COOLDOWN_MS) {
          try {
            sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
          } catch {
            // ignore
          }
          window.location.reload();
          // Keep Suspense in its fallback while the reload happens.
          return new Promise(() => {});
        }
      }
      // Not a chunk error, or we already tried reloading — let it surface.
      throw err;
    }
  });
  // Warm the chunk ahead of time (see prefetchRoutes). Errors are ignored —
  // the real render will retry and handle them.
  Component.preload = () => factory().catch(() => {});
  return Component;
}

/** Download route chunks one by one while the browser is idle. */
export function prefetchRoutes(components) {
  const queue = components.filter((c) => c?.preload);
  const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 200));
  const next = () => {
    const c = queue.shift();
    if (!c) return;
    c.preload().finally(() => idle(next));
  };
  idle(next);
}
