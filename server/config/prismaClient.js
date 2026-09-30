import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { clearAdminAuthCache } from "../utils/adminAuthCache.js";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set in environment");
}

// Keep the pg pool warm: idle connections to a remote VPS are expensive to
// re-establish, so never close them and enable TCP keepalive.
const adapter = new PrismaPg({
  connectionString,
  max: 10,
  idleTimeoutMillis: 0, // never drop idle connections
  keepAlive: true,
  allowExitOnIdle: false,
});

const WRITE_OPS = new Set([
  "create", "createMany", "createManyAndReturn", "update", "updateMany",
  "updateManyAndReturn", "upsert", "delete", "deleteMany",
]);
const AUTH_MODELS = new Set(["Admin", "Role", "RolePermission", "Permission"]);

// Any write to an auth model invalidates requireAdmin's cache (see
// utils/adminAuthCache.js) — covers current and future write paths.
const prisma = new PrismaClient({ adapter }).$extends({
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        const result = await query(args);
        if (AUTH_MODELS.has(model) && WRITE_OPS.has(operation)) clearAdminAuthCache();
        return result;
      },
    },
  },
});

// Open a connection at startup and ping periodically so the first real request
// (and every request after an idle gap) skips the TCP + auth handshake.
prisma
  .$connect()
  .then(() => console.log("[prisma] connected"))
  .catch((err) => console.error("[prisma] initial connect failed:", err?.message));

setInterval(() => {
  prisma.$queryRaw`SELECT 1`.catch(() => {});
}, 60_000).unref();

export default prisma;
