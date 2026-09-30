/**
 * Short-lived cache of the admin record (+ role permissions) that
 * requireAdmin loads on every admin request.
 *
 * - Concurrent requests for the same admin share one DB query (the dashboard
 *   fires ~10 calls at once).
 * - Entries live 10s at most, and ANY write to Admin / Role / RolePermission /
 *   Permission clears the whole cache (wired in config/prismaClient.js), so a
 *   deactivated admin or a permission change takes effect on the next request.
 */
const TTL_MS = 10_000;
const cache = new Map(); // adminId -> { at, promise }

export function getCachedAdmin(adminId, load) {
  const hit = cache.get(adminId);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.promise;
  const promise = load(adminId).catch((err) => {
    cache.delete(adminId); // never cache failures
    throw err;
  });
  cache.set(adminId, { at: Date.now(), promise });
  return promise;
}

export function clearAdminAuthCache() {
  cache.clear();
}
