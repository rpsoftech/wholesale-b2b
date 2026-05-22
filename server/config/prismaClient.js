import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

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

const prisma = new PrismaClient({ adapter });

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
