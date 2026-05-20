import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "./config/prismaClient.js";

const BOOTSTRAP_EMAIL = process.env.ADMIN_BOOTSTRAP_EMAIL;
const BOOTSTRAP_PASSWORD = process.env.ADMIN_BOOTSTRAP_PASSWORD;
const BOOTSTRAP_NAME = process.env.ADMIN_BOOTSTRAP_NAME || "Admin";

async function seedAdmin() {
  if (!BOOTSTRAP_EMAIL || !BOOTSTRAP_PASSWORD) {
    console.error(
      "❌ ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD must be set in .env"
    );
    process.exit(1);
  }

  const existing = await prisma.admin.findUnique({
    where: { email: BOOTSTRAP_EMAIL },
  });

  if (existing) {
    console.log(`ℹ️  Admin already exists: ${BOOTSTRAP_EMAIL} (id=${existing.id})`);
    return;
  }

  // Migrate any legacy SUPER_ADMIN role name → ADMIN, then ensure ADMIN exists.
  await prisma.role.updateMany({
    where: { name: "SUPER_ADMIN" },
    data: { name: "ADMIN" },
  });
  let adminRole = await prisma.role.findUnique({ where: { name: "ADMIN" } });
  if (!adminRole) {
    adminRole = await prisma.role.create({
      data: {
        name: "ADMIN",
        description: "Full access — bypasses permission checks",
      },
    });
    console.log(`✅ Role created: ADMIN (id=${adminRole.id})`);
  }

  const passwordHash = await bcrypt.hash(BOOTSTRAP_PASSWORD, 10);
  const admin = await prisma.admin.create({
    data: {
      name: BOOTSTRAP_NAME,
      email: BOOTSTRAP_EMAIL,
      password: passwordHash,
      isActive: true,
      rolesId: adminRole.id,
    },
  });

  console.log(`✅ Admin created: ${admin.email} (id=${admin.id})`);
  console.log("   Use this email + the bootstrap password to log in.");
}

async function main() {
  console.log("🌱 Starting seed...");
  await seedAdmin();
  console.log("🌱 Seed complete.");
}

main()
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
