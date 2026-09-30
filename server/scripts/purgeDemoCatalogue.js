/**
 * Removes every catalogue record that did not come from the ERP.
 *
 *   node scripts/purgeDemoCatalogue.js           # dry run — prints what would go
 *   node scripts/purgeDemoCatalogue.js --apply   # actually deletes
 *
 * Deleted:
 *   - products without an erpId (+ their variants, images, basket items via cascade;
 *     enquiry / quotation lines keep their snapshot, their variant link becomes null)
 *   - purities / metal colours / stone types / occasions that the ERP does not list
 *     and nothing uses
 *   - collections without an erpId that hold no products
 * Kept: storefront categories (derived from ERP item names, see erpCategoryMap.js),
 * admins, roles, retailers, enquiries, settings.
 */
import "dotenv/config";
import prisma from "../config/prismaClient.js";
import {
  fetchPurities,
  fetchMetalColors,
  fetchStoneTypes,
  fetchOccasions,
} from "../modules/erpSync/erpClient.js";

const APPLY = process.argv.includes("--apply");
const lower = (s) => String(s).trim().toLowerCase();

async function main() {
  const [erpPurities, erpColors, erpStones, erpOccasions] = await Promise.all([
    fetchPurities(),
    fetchMetalColors(),
    fetchStoneTypes(),
    fetchOccasions(),
  ]);
  const erpNames = {
    metalColor: new Set(erpColors.map(lower)),
    stoneType: new Set(erpStones.map(lower)),
    occasion: new Set(erpOccasions.map(lower)),
  };
  const erpPurityIds = new Set(erpPurities.map((p) => String(p.id)));

  const products = await prisma.product.findMany({
    where: { erpId: null },
    select: { id: true, sku: true, name: true, _count: { select: { variants: true, images: true } } },
  });

  // Masters are judged AFTER the demo products are gone, so count usage
  // coming from ERP products only.
  const erpVariant = { product: { erpId: { not: null } } };
  const [purities, colors, stones, occasions, collections] = await Promise.all([
    prisma.purity.findMany({ select: { id: true, name: true, erpId: true, _count: { select: { variants: { where: erpVariant } } } } }),
    prisma.metalColor.findMany({ select: { id: true, name: true, _count: { select: { variants: { where: erpVariant } } } } }),
    prisma.stoneType.findMany({ select: { id: true, name: true, _count: { select: { variants: { where: erpVariant } } } } }),
    prisma.occasion.findMany({ select: { id: true, name: true, _count: { select: { products: { where: { erpId: { not: null } } } } } } }),
    prisma.collection.findMany({ where: { erpId: null }, select: { id: true, name: true, _count: { select: { products: { where: { erpId: { not: null } } } } } } }),
  ]);

  const plan = {
    products,
    purities: purities.filter((p) => !(p.erpId && erpPurityIds.has(p.erpId)) && p._count.variants === 0),
    metalColors: colors.filter((c) => !erpNames.metalColor.has(lower(c.name)) && c._count.variants === 0),
    stoneTypes: stones.filter((s) => !erpNames.stoneType.has(lower(s.name)) && s._count.variants === 0),
    occasions: occasions.filter((o) => !erpNames.occasion.has(lower(o.name)) && o._count.products === 0),
    collections: collections.filter((c) => c._count.products === 0),
  };

  console.log(`${APPLY ? "Deleting" : "Would delete"}:`);
  console.log(`  products     ${plan.products.length}  (${plan.products.reduce((n, p) => n + p._count.variants, 0)} variants, ${plan.products.reduce((n, p) => n + p._count.images, 0)} images)`);
  for (const key of ["purities", "metalColors", "stoneTypes", "occasions", "collections"]) {
    console.log(`  ${key.padEnd(12)} ${plan[key].length}  ${plan[key].map((r) => r.name).join(", ")}`);
  }
  if (!APPLY) {
    console.log("\nDry run — nothing changed. Re-run with --apply to delete.");
    return;
  }

  const ids = (rows) => rows.map((r) => r.id);
  await prisma.$transaction([
    prisma.product.deleteMany({ where: { id: { in: ids(plan.products) }, erpId: null } }),
    prisma.purity.deleteMany({ where: { id: { in: ids(plan.purities) } } }),
    prisma.metalColor.deleteMany({ where: { id: { in: ids(plan.metalColors) } } }),
    prisma.stoneType.deleteMany({ where: { id: { in: ids(plan.stoneTypes) } } }),
    prisma.occasion.deleteMany({ where: { id: { in: ids(plan.occasions) } } }),
    prisma.collection.deleteMany({ where: { id: { in: ids(plan.collections) }, erpId: null } }),
  ]);
  console.log("\nDone.");
}

main()
  .catch((err) => {
    console.error("❌", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit();
  });
