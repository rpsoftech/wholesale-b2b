import "dotenv/config";
import path from "node:path";
import { defineConfig } from "prisma/config";
import { PrismaPg } from "@prisma/adapter-pg";

// Not required for `prisma generate` (no DB connection needed), so don't throw
// here — that would break the build-time postinstall when env isn't present.
// Runtime safety is enforced in config/prismaClient.js.
const connectionString = process.env.DATABASE_URL ?? "";

export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  migrations: {
    path: path.join("prisma", "migrations"),
  },
  datasource: {
    url: connectionString,
  },
  adapter: async () => new PrismaPg({ connectionString }),
});
