/**
 * Demo catalogue + site settings seed.
 *
 *   node prisma/seedCatalogue.js
 *
 * Idempotent — safe to re-run. Upserts masters by slug, products by sku, and
 * fills SiteSetting with a placeholder WhatsApp number you can edit later
 * from /admin/settings.
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

/* -------------------------------------------------------------------------- */
/*  Reference data                                                            */
/* -------------------------------------------------------------------------- */

const CATEGORIES = [
  { slug: "rings", name: "Rings" },
  { slug: "necklaces", name: "Necklaces" },
  { slug: "bangles", name: "Bangles" },
  { slug: "chains", name: "Chains" },
  { slug: "earrings", name: "Earrings" },
  { slug: "pendants", name: "Pendants" },
];

const METAL_COLORS = [
  { slug: "yellow-gold", name: "Yellow Gold", hexCode: "#E6BE45" },
  { slug: "white-gold", name: "White Gold", hexCode: "#E5E4E2" },
  { slug: "rose-gold", name: "Rose Gold", hexCode: "#B76E79" },
];

const PURITIES = [
  { slug: "22k", name: "22K", sortOrder: 1 },
  { slug: "18k", name: "18K", sortOrder: 2 },
  { slug: "14k", name: "14K", sortOrder: 3 },
];

const STONE_TYPES = [
  { slug: "diamond", name: "Diamond" },
  { slug: "ruby", name: "Ruby" },
  { slug: "emerald", name: "Emerald" },
  { slug: "none", name: "No Stone" },
];

// Image pool — Unsplash free CDN, picked to look like real jewellery.
const IMAGES = {
  rings: [
    "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800",
    "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=800",
  ],
  necklaces: [
    "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800",
    "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800",
  ],
  bangles: [
    "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800",
    "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=800",
  ],
  chains: [
    "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800",
    "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800",
  ],
  earrings: [
    "https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?w=800",
    "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800",
  ],
  pendants: [
    "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800",
    "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800",
  ],
};

// Products to seed — each generates several variants (purity × metal-color).
const PRODUCTS = [
  { category: "rings", name: "Eternal Halo Solitaire Ring", productType: "Diamond", stone: "diamond", baseSku: "KS-RNG-001", weight: 4.5 },
  { category: "rings", name: "Classic Band Engagement Ring", productType: "Gold", stone: "none", baseSku: "KS-RNG-002", weight: 6.2 },
  { category: "rings", name: "Vintage Cocktail Statement Ring", productType: "Diamond", stone: "diamond", baseSku: "KS-RNG-003", weight: 8.1 },
  { category: "rings", name: "Stackable Promise Ring", productType: "Gold", stone: "none", baseSku: "KS-RNG-004", weight: 3.2 },

  { category: "necklaces", name: "Royal Temple Necklace", productType: "Gold", stone: "ruby", baseSku: "KS-NKL-001", weight: 48.3 },
  { category: "necklaces", name: "Filigree Choker", productType: "Gold", stone: "none", baseSku: "KS-NKL-002", weight: 32.1 },
  { category: "necklaces", name: "Pearl & Gold Long Chain", productType: "Gold", stone: "none", baseSku: "KS-NKL-003", weight: 28.5 },

  { category: "bangles", name: "Antique Kada Pair", productType: "Gold", stone: "none", baseSku: "KS-BNG-001", weight: 52.8 },
  { category: "bangles", name: "Filigree Bangle", productType: "Gold", stone: "none", baseSku: "KS-BNG-002", weight: 24.6 },
  { category: "bangles", name: "Diamond Studded Bangle", productType: "Diamond", stone: "diamond", baseSku: "KS-BNG-003", weight: 36.9 },

  { category: "chains", name: "Cable Link Chain 20\"", productType: "Gold", stone: "none", baseSku: "KS-CHN-001", weight: 12.4 },
  { category: "chains", name: "Box Chain 18\"", productType: "Gold", stone: "none", baseSku: "KS-CHN-002", weight: 8.9 },
  { category: "chains", name: "Rope Chain 22\"", productType: "Gold", stone: "none", baseSku: "KS-CHN-003", weight: 15.2 },

  { category: "earrings", name: "Diamond Stud Earrings", productType: "Diamond", stone: "diamond", baseSku: "KS-ERR-001", weight: 3.4 },
  { category: "earrings", name: "Jhumka with Pearl Drops", productType: "Gold", stone: "none", baseSku: "KS-ERR-002", weight: 14.2 },
  { category: "earrings", name: "Hoop Earrings Classic", productType: "Gold", stone: "none", baseSku: "KS-ERR-003", weight: 6.8 },
  { category: "earrings", name: "Emerald Drop Earrings", productType: "Gemstone", stone: "emerald", baseSku: "KS-ERR-004", weight: 9.5 },

  { category: "pendants", name: "Religious Om Pendant", productType: "Gold", stone: "none", baseSku: "KS-PND-001", weight: 5.8 },
  { category: "pendants", name: "Solitaire Diamond Pendant", productType: "Diamond", stone: "diamond", baseSku: "KS-PND-002", weight: 2.9 },
  { category: "pendants", name: "Designer Heart Pendant", productType: "Gold", stone: "none", baseSku: "KS-PND-003", weight: 4.1 },
];

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

async function upsertMany(model, rows, uniqueField = "slug") {
  for (const row of rows) {
    await model.upsert({
      where: { [uniqueField]: row[uniqueField] },
      create: row,
      update: row,
    });
  }
}

function slugFor(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* -------------------------------------------------------------------------- */
/*  Main                                                                      */
/* -------------------------------------------------------------------------- */

async function main() {
  console.log("Seeding site settings…");
  const settingsPayload = {
    whatsappAdminNumber: process.env.SEED_WHATSAPP_NUMBER || "919999999999",
    businessName: "RP Gold",
    supportEmail: "support@rpgold.com",
    supportPhone: "+91 99999 99999",
    adminBaseUrl: process.env.SEED_ADMIN_BASE_URL || null,
  };
  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: settingsPayload,
    create: { id: "default", ...settingsPayload },
  });

  console.log("Seeding masters (categories, metal colors, purities, stone types)…");
  await upsertMany(prisma.category, CATEGORIES);
  await upsertMany(prisma.metalColor, METAL_COLORS);
  await upsertMany(prisma.purity, PURITIES);
  await upsertMany(prisma.stoneType, STONE_TYPES);

  const categoryMap = new Map(
    (await prisma.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id])
  );
  const metalColors = await prisma.metalColor.findMany({ select: { id: true, slug: true } });
  const purities = await prisma.purity.findMany({ select: { id: true, slug: true } });
  const stoneMap = new Map(
    (await prisma.stoneType.findMany({ select: { id: true, slug: true } })).map((s) => [s.slug, s.id])
  );

  console.log(`Seeding ${PRODUCTS.length} products with variants…`);
  let created = 0;
  let skipped = 0;

  for (const p of PRODUCTS) {
    const existing = await prisma.product.findUnique({
      where: { sku: p.baseSku },
      select: { id: true },
    });
    if (existing) {
      skipped += 1;
      continue;
    }

    const categoryImages = IMAGES[p.category] || [];
    const stoneId = stoneMap.get(p.stone) || null;

    // Build a handful of variants: combinations of (purity × metal color).
    // Caps at 6 variants per product to keep DB lean.
    const variants = [];
    let i = 0;
    for (const pur of purities.slice(0, 3)) {
      for (const mc of metalColors) {
        if (variants.length >= 6) break;
        const weightJitter = 1 + (((i + 7) % 5) - 2) * 0.04; // ±8%
        const grossWeight = +(p.weight * weightJitter).toFixed(3);
        const diamondWeight = p.stone === "diamond" ? +(grossWeight * 0.14).toFixed(3) : 0;
        const netWeight = +(grossWeight - diamondWeight).toFixed(3);
        variants.push({
          sku: `${p.baseSku}-${pur.slug.toUpperCase()}-${mc.slug.slice(0, 2).toUpperCase()}`,
          metalColorId: mc.id,
          purityId: pur.id,
          stoneTypeId: stoneId,
          grossWeight,
          netWeight,
          diamondWeight,
          isActive: true,
        });
        i += 1;
      }
    }

    await prisma.product.create({
      data: {
        sku: p.baseSku,
        slug: slugFor(p.name),
        name: p.name,
        description: `${p.name} — handcrafted ${p.productType.toLowerCase()} jewellery by RP Gold artisans. BIS hallmarked.`,
        shortDescription: `${p.productType} · ${p.weight}g`,
        productType: p.productType,
        categoryId: categoryMap.get(p.category) || null,
        tags: [p.category, p.productType.toLowerCase()],
        isActive: true,
        isFeatured: Math.random() > 0.6,
        isNewArrival: Math.random() > 0.7,
        images: {
          create: categoryImages.map((url, idx) => ({
            imageUrl: url,
            altText: p.name,
            displayOrder: idx,
            isPrimary: idx === 0,
          })),
        },
        variants: { create: variants },
      },
    });
    created += 1;
  }

  console.log(`✅ Products: created ${created}, skipped ${skipped} (already existed)`);

  const totals = await Promise.all([
    prisma.product.count(),
    prisma.productVariant.count(),
    prisma.category.count(),
  ]);
  console.log(`📊 Now in DB: ${totals[0]} products, ${totals[1]} variants, ${totals[2]} categories`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
