import slugify from "slugify";
import prisma from "../../config/prismaClient.js";
import { notifyAdmins } from "../../utils/notify.js";
import { AppError } from "../../utils/appError.js";
import {
  ERP_BASE_URL,
  fetchAllProducts,
  fetchCategories,
  fetchPurities,
  fetchStoneTypes,
  fetchMetalColors,
  fetchOccasions,
} from "./erpClient.js";
import { STOREFRONT_CATEGORIES, categorySlugFor, titleCase } from "./erpCategoryMap.js";

/**
 * ERP → catalogue sync.
 *
 * Field ownership — the ERP owns what it sends, the admin owns the rest:
 *   ERP:   sku, name, productType, erpActive, collection (ERP category),
 *          variant weights / purity / tunch / wastage / active flag
 *   Admin: images, description, category (after first sync), flags
 *          (featured / new / bestseller), visibility, isActive (= published;
 *          new ERP products start unpublished)
 *
 * A product missing from the ERP feed is never deleted — its `erpActive`
 * goes false, which hides it from the storefront while keeping enquiries,
 * baskets and quotations that reference it intact.
 */

export const SYNC_SOURCE = "ERP";
const WRITE_CONCURRENCY = 8;
const MAX_ERROR_DETAILS = 50;

const slug = (s) => slugify(String(s), { lower: true, strict: true, trim: true });
const num = (v) => (v === null || v === undefined || v === "" ? null : Number(v));
const sameNum = (a, b) => (a === null || a === undefined ? null : Number(a)) === num(b);

// ---------------------------------------------------------------------------
// Run bookkeeping — one sync at a time per process, every run logged.
// ---------------------------------------------------------------------------

let current = null; // { scope, startedAt, promise }

export function currentRun() {
  return current ? { scope: current.scope, startedAt: current.startedAt } : null;
}

async function withLog(entityType, trigger, triggeredById, work) {
  const log = await prisma.syncLog.create({
    data: { entityType, trigger, triggeredById, metadata: { source: ERP_BASE_URL } },
  });
  const started = Date.now();
  try {
    const r = await work();
    const status = r.failedCount > 0 ? (r.createdCount + r.updatedCount > 0 ? "PARTIAL" : "FAILED") : "SUCCESS";
    const done = await prisma.syncLog.update({
      where: { id: log.id },
      data: {
        status,
        completedAt: new Date(),
        durationMs: Date.now() - started,
        totalRecords: r.totalRecords,
        createdCount: r.createdCount,
        updatedCount: r.updatedCount,
        skippedCount: r.skippedCount,
        failedCount: r.failedCount,
        errorMessage: r.failedCount ? `${r.failedCount} record(s) failed` : null,
        errorDetails: r.errors?.length ? r.errors : undefined,
        metadata: { source: ERP_BASE_URL, ...(r.metadata || {}) },
      },
    });
    if (status !== "SUCCESS") {
      await notifyAdmins({
        type: "SYNC_FAILED",
        title: `ERP ${entityType === "PRODUCT" ? "product" : "master data"} sync ${status.toLowerCase()}`,
        message: `${r.failedCount} of ${r.totalRecords} records failed. Open ERP Sync for details.`,
        referenceType: "SyncLog",
        referenceId: log.id,
        url: "/admin/erp-sync",
      });
    }
    return done;
  } catch (err) {
    await prisma.syncLog.update({
      where: { id: log.id },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        durationMs: Date.now() - started,
        errorMessage: String(err?.message || err).slice(0, 1000),
      },
    });
    await notifyAdmins({
      type: "SYNC_FAILED",
      title: "ERP sync failed",
      message: String(err?.message || err).slice(0, 300),
      referenceType: "SyncLog",
      referenceId: log.id,
      url: "/admin/erp-sync",
    });
    throw err;
  }
}

/** Runs `tasks` (async fns) with bounded parallelism. */
async function pool(tasks, size) {
  let i = 0;
  const workers = Array.from({ length: Math.min(size, tasks.length) }, async () => {
    while (i < tasks.length) {
      const idx = i;
      i += 1;
      await tasks[idx]();
    }
  });
  await Promise.all(workers);
}

// ---------------------------------------------------------------------------
// Master data: ERP categories → Collections, purities, stones, colours,
// occasions, plus the storefront categories products are filed under.
// ---------------------------------------------------------------------------

async function upsertNamed(model, names) {
  let created = 0;
  const existing = await prisma[model].findMany({ select: { name: true, slug: true } });
  const known = new Set(existing.flatMap((r) => [r.name.toLowerCase(), r.slug]));
  for (const [idx, raw] of names.entries()) {
    const name = raw.trim();
    if (!name || known.has(name.toLowerCase()) || known.has(slug(name))) continue;
    await prisma[model].create({ data: { name, slug: slug(name), sortOrder: idx + 1 } });
    known.add(name.toLowerCase());
    created += 1;
  }
  return created;
}

async function runMasters() {
  const [categories, purities, stones, colors, occasions] = await Promise.all([
    fetchCategories(),
    fetchPurities(),
    fetchStoneTypes(),
    fetchMetalColors(),
    fetchOccasions(),
  ]);

  let createdCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;
  const errors = [];

  // 1. Storefront categories (created once, never renamed by sync).
  for (const c of STOREFRONT_CATEGORIES) {
    const exists = await prisma.category.findUnique({ where: { slug: c.slug }, select: { id: true } });
    if (exists) {
      skippedCount += 1;
    } else {
      await prisma.category.create({ data: c });
      createdCount += 1;
    }
  }

  // 2. ERP categories → Collections, keyed by ERP id.
  for (const c of categories) {
    try {
      const erpId = String(c.category_id);
      const name = titleCase(c.category_name);
      const data = {
        name,
        isActive: c.isActive !== false,
        sortOrder: Number(c.sort_order) || 0,
        lastSyncedAt: new Date(),
      };
      const found = await prisma.collection.findFirst({
        where: { OR: [{ erpId }, { name }] },
        select: { id: true, erpId: true, name: true, isActive: true, sortOrder: true },
      });
      if (!found) {
        await prisma.collection.create({ data: { ...data, erpId, slug: slug(name) } });
        createdCount += 1;
      } else if (found.erpId !== erpId || found.name !== name || found.isActive !== data.isActive || found.sortOrder !== data.sortOrder) {
        await prisma.collection.update({ where: { id: found.id }, data: { ...data, erpId } });
        updatedCount += 1;
      } else {
        skippedCount += 1;
      }
    } catch (err) {
      errors.push({ entity: "category", erpId: c.category_id, message: err.message });
    }
  }

  // 3. Purities, keyed by ERP id (adopts an existing row with the same name).
  for (const [idx, p] of purities.entries()) {
    const name = String(p.name || "").trim();
    if (!name || name === "0") continue; // ERP placeholder, not a purity
    try {
      const erpId = String(p.id);
      const found = await prisma.purity.findFirst({
        where: { OR: [{ erpId }, { name: { equals: name, mode: "insensitive" } }] },
        select: { id: true, erpId: true, name: true },
      });
      if (!found) {
        await prisma.purity.create({ data: { erpId, name, slug: slug(name), sortOrder: 100 + idx } });
        createdCount += 1;
      } else if (found.erpId !== erpId) {
        await prisma.purity.update({ where: { id: found.id }, data: { erpId } });
        updatedCount += 1;
      } else {
        skippedCount += 1;
      }
    } catch (err) {
      errors.push({ entity: "purity", erpId: p.id, message: err.message });
    }
  }

  // 4. Simple string masters.
  createdCount += await upsertNamed("stoneType", stones);
  createdCount += await upsertNamed("metalColor", colors);
  createdCount += await upsertNamed("occasion", occasions);

  return {
    totalRecords: categories.length + purities.length + stones.length + colors.length + occasions.length,
    createdCount,
    updatedCount,
    skippedCount,
    failedCount: errors.length,
    errors: errors.slice(0, MAX_ERROR_DETAILS),
    metadata: {
      categories: categories.length,
      purities: purities.length,
      stoneTypes: stones.length,
      metalColors: colors.length,
      occasions: occasions.length,
    },
  };
}

// ---------------------------------------------------------------------------
// Products + variants
// ---------------------------------------------------------------------------

function variantSku(productSku, variantId, count) {
  // Single-variant pieces keep the ERP tag as-is; multi-variant ones get the id.
  return count > 1 ? `${productSku}-${variantId}` : productSku;
}

async function uniqueSlug(base, taken) {
  let candidate = base;
  let n = 2;
  // `taken` holds every slug in the table, refreshed once per run.
  while (taken.has(candidate)) {
    candidate = `${base}-${n}`;
    n += 1;
  }
  taken.add(candidate);
  return candidate;
}

async function runProducts() {
  const rows = await fetchAllProducts();
  const now = new Date();

  // Lookups
  const [categories, collections, purities, slugRows, variantSkuRows] = await Promise.all([
    prisma.category.findMany({ select: { id: true, slug: true } }),
    prisma.collection.findMany({ where: { erpId: { not: null } }, select: { id: true, erpId: true } }),
    prisma.purity.findMany({ select: { id: true, name: true } }),
    prisma.product.findMany({ select: { slug: true } }),
    prisma.productVariant.findMany({ where: { erpId: null }, select: { sku: true } }),
  ]);
  const categoryId = new Map(categories.map((c) => [c.slug, c.id]));
  const collectionId = new Map(collections.map((c) => [c.erpId, c.id]));
  const purityByName = new Map(purities.map((p) => [p.name.toUpperCase(), p.id]));
  const takenSlugs = new Set(slugRows.map((r) => r.slug));
  const manualVariantSkus = new Set(variantSkuRows.map((r) => r.sku));

  // Tunch 92 → "92M". Tunch 0 / unknown → no purity.
  const purityFor = (tunch) => {
    const t = Number(tunch);
    if (!t) return null;
    return purityByName.get(`${Math.round(t)}M`) || null;
  };

  const existing = await prisma.product.findMany({
    where: { OR: [{ erpId: { not: null } }, { sku: { in: rows.map((r) => r.sku) } }] },
    select: {
      id: true,
      erpId: true,
      sku: true,
      name: true,
      productType: true,
      erpActive: true,
      categoryId: true,
      collections: { select: { id: true } },
      variants: {
        select: {
          id: true,
          erpId: true,
          sku: true,
          grossWeight: true,
          netWeight: true,
          tunch: true,
          wastage: true,
          purityId: true,
          isActive: true,
        },
      },
    },
  });
  const byErpId = new Map(existing.filter((p) => p.erpId).map((p) => [p.erpId, p]));
  const bySku = new Map(existing.map((p) => [p.sku, p]));

  let createdCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;
  const errors = [];
  const seenErpIds = new Set();
  const touchedIds = [];

  const tasks = rows.map((row) => async () => {
    const erpId = String(row.product_id);
    seenErpIds.add(erpId);
    try {
      const variantsIn = Array.isArray(row.variants) ? row.variants : [];
      const name = titleCase(row.product_name || row.sku);
      const productType = row.product_type ? titleCase(row.product_type) : null;
      const erpActive = row.isActive !== false;
      const collId = collectionId.get(String(row.category_id)) || null;

      const variantData = (v) => ({
        erpId: String(v.variant_id),
        sku: variantSku(row.sku, v.variant_id, variantsIn.length),
        grossWeight: num(v.gross_weight),
        netWeight: num(v.net_weight),
        tunch: num(v.vSellTunch),
        wastage: num(v.vSellWstg),
        purityId: purityFor(v.vSellTunch),
        isActive: v.isActive !== false,
        lastSyncedAt: now,
      });

      const found = byErpId.get(erpId) || bySku.get(row.sku);

      if (!found) {
        for (const v of variantsIn) {
          const vs = variantSku(row.sku, v.variant_id, variantsIn.length);
          if (manualVariantSkus.has(vs)) throw new Error(`Variant SKU ${vs} already used by a manual variant`);
        }
        const catId = categoryId.get(categorySlugFor(row.product_name)) || categoryId.get("others") || null;
        await prisma.product.create({
          data: {
            erpId,
            sku: row.sku,
            slug: await uniqueSlug(slug(`${name}-${row.sku}`), takenSlugs),
            name,
            productType,
            erpActive,
            // New ERP pieces arrive unpublished — an admin decides what goes
            // on the website. Sync never touches isActive after this.
            isActive: false,
            categoryId: catId,
            syncSource: SYNC_SOURCE,
            lastSyncedAt: now,
            collections: collId ? { connect: [{ id: collId }] } : undefined,
            variants: { create: variantsIn.map(variantData) },
          },
        });
        createdCount += 1;
        return;
      }

      // --- Update path: only write what changed. ---
      let changed = false;
      const patch = {};
      if (found.erpId !== erpId) patch.erpId = erpId;
      if (found.sku !== row.sku) patch.sku = row.sku;
      if (found.name !== name) patch.name = name;
      if (found.productType !== productType) patch.productType = productType;
      if (found.erpActive !== erpActive) patch.erpActive = erpActive;
      if (!found.categoryId) {
        patch.categoryId = categoryId.get(categorySlugFor(row.product_name)) || categoryId.get("others") || null;
      }
      if (collId && !found.collections.some((c) => c.id === collId)) {
        patch.collections = { set: [{ id: collId }] };
      }
      if (Object.keys(patch).length) {
        await prisma.product.update({ where: { id: found.id }, data: { ...patch, syncSource: SYNC_SOURCE } });
        changed = true;
      }

      const localByErp = new Map(found.variants.filter((v) => v.erpId).map((v) => [v.erpId, v]));
      const incoming = new Set();
      for (const v of variantsIn) {
        const d = variantData(v);
        incoming.add(d.erpId);
        const lv = localByErp.get(d.erpId) || found.variants.find((x) => !x.erpId && x.sku === d.sku);
        if (!lv) {
          await prisma.productVariant.create({ data: { ...d, productId: found.id } });
          changed = true;
          continue;
        }
        const diff =
          lv.erpId !== d.erpId ||
          lv.sku !== d.sku ||
          !sameNum(lv.grossWeight, d.grossWeight) ||
          !sameNum(lv.netWeight, d.netWeight) ||
          !sameNum(lv.tunch, d.tunch) ||
          !sameNum(lv.wastage, d.wastage) ||
          lv.purityId !== d.purityId ||
          lv.isActive !== d.isActive;
        if (diff) {
          await prisma.productVariant.update({ where: { id: lv.id }, data: d });
          changed = true;
        }
      }
      // ERP variants that disappeared from this product → inactive.
      const gone = found.variants.filter((v) => v.erpId && !incoming.has(v.erpId) && v.isActive);
      if (gone.length) {
        await prisma.productVariant.updateMany({
          where: { id: { in: gone.map((v) => v.id) } },
          data: { isActive: false, lastSyncedAt: now },
        });
        changed = true;
      }

      touchedIds.push(found.id);
      if (changed) updatedCount += 1;
      else skippedCount += 1;
    } catch (err) {
      errors.push({ entity: "product", erpId, sku: row.sku, message: String(err.message).slice(0, 300) });
    }
  });

  await pool(tasks, WRITE_CONCURRENCY);

  // Stamp every product we saw (one query instead of one per row).
  if (touchedIds.length) {
    await prisma.product.updateMany({ where: { id: { in: touchedIds } }, data: { lastSyncedAt: now } });
  }

  // Products the ERP no longer lists → hidden (never deleted).
  const missing = await prisma.product.updateMany({
    where: { erpId: { not: null, notIn: [...seenErpIds] }, erpActive: { not: false } },
    data: { erpActive: false, lastSyncedAt: now },
  });

  return {
    totalRecords: rows.length,
    createdCount,
    updatedCount,
    skippedCount,
    failedCount: errors.length,
    errors: errors.slice(0, MAX_ERROR_DETAILS),
    metadata: { deactivated: missing.count, variants: rows.reduce((n, r) => n + (r.variants?.length || 0), 0) },
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

// A run older than this is treated as dead (crash / restart mid-sync).
const STALE_RUN_MS = 20 * 60 * 1000;

/**
 * scope: "all" (masters then products) | "products" | "masters".
 * Rejects with 409 if a run is already in progress — in this process, or in
 * another one sharing the database (e.g. a second server instance's cron).
 * Resolves as soon as the run is claimed, with `done` settling when it ends.
 */
export async function startSync({ scope = "all", trigger = "MANUAL", triggeredById = null } = {}) {
  if (current) throw new AppError("A sync is already running. Please wait for it to finish.", 409);
  current = { scope, startedAt: new Date(), promise: null }; // claim before the DB check

  try {
    const busy = await prisma.syncLog.findFirst({
      where: { status: "RUNNING", startedAt: { gt: new Date(Date.now() - STALE_RUN_MS) } },
      select: { id: true },
    });
    if (busy) throw new AppError("A sync is already running. Please wait for it to finish.", 409);
  } catch (err) {
    current = null;
    throw err;
  }

  const promise = (async () => {
    const logs = [];
    if (scope === "all" || scope === "masters") {
      logs.push(await withLog("MASTER_DATA", trigger, triggeredById, runMasters));
    }
    if (scope === "all" || scope === "products") {
      logs.push(await withLog("PRODUCT", trigger, triggeredById, runProducts));
    }
    return logs;
  })().finally(() => {
    current = null;
  });

  current.promise = promise;
  return { done: promise };
}

/** Marks RUNNING rows left behind by a crash/restart as FAILED. */
export async function recoverStaleRuns() {
  const { count } = await prisma.syncLog.updateMany({
    where: { status: "RUNNING", startedAt: { lt: new Date(Date.now() - STALE_RUN_MS) } },
    data: { status: "FAILED", completedAt: new Date(), errorMessage: "Interrupted (server restarted)" },
  });
  return count;
}

export async function syncStatus() {
  const [lastProduct, lastMasters, [c], lastSuccess] = await Promise.all([
    prisma.syncLog.findFirst({ where: { entityType: "PRODUCT" }, orderBy: { startedAt: "desc" } }),
    prisma.syncLog.findFirst({ where: { entityType: "MASTER_DATA" }, orderBy: { startedAt: "desc" } }),
    // The four ERP product counts in one pass instead of four round trips.
    prisma.$queryRaw`
      SELECT
        COUNT(*)                                                           AS "erpProducts",
        COUNT(*) FILTER (WHERE p."isActive" = true AND p."erpActive" = true) AS "erpVisible",
        COUNT(*) FILTER (WHERE p."erpActive" = false)                      AS "erpHidden",
        COUNT(*) FILTER (
          WHERE NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id")
        )                                                                  AS "withoutImages"
      FROM "Product" p
      WHERE p."erpId" IS NOT NULL`,
    prisma.syncLog.findFirst({
      where: { entityType: "PRODUCT", status: { in: ["SUCCESS", "PARTIAL"] } },
      orderBy: { startedAt: "desc" },
      select: { completedAt: true },
    }),
  ]);
  return {
    source: ERP_BASE_URL,
    running: currentRun(),
    cron: cronInfo(),
    lastProduct,
    lastMasters,
    lastSuccessfulAt: lastSuccess?.completedAt || null,
    counts: {
      erpProducts: Number(c.erpProducts),
      erpVisible: Number(c.erpVisible),
      erpHidden: Number(c.erpHidden),
      withoutImages: Number(c.withoutImages),
    },
  };
}

export async function listLogs({ page, limit, entityType, status }) {
  const where = {};
  if (entityType) where.entityType = entityType;
  if (status) where.status = status;
  const [total, rows] = await Promise.all([
    prisma.syncLog.count({ where }),
    prisma.syncLog.findMany({
      where,
      orderBy: { startedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        entityType: true,
        status: true,
        trigger: true,
        startedAt: true,
        completedAt: true,
        durationMs: true,
        totalRecords: true,
        createdCount: true,
        updatedCount: true,
        skippedCount: true,
        failedCount: true,
        errorMessage: true,
        triggeredBy: { select: { id: true, name: true } },
      },
    }),
  ]);
  return { data: rows, page, limit, total, totalPages: Math.ceil(total / limit) || 1 };
}

export async function getLog(id) {
  const log = await prisma.syncLog.findUnique({
    where: { id },
    include: { triggeredBy: { select: { id: true, name: true } } },
  });
  if (!log) throw new AppError("Sync log not found", 404);
  return log;
}

// Cron metadata is registered by erpSyncCron.js so the status endpoint can
// show the schedule without importing node-cron here.
let cronMeta = { enabled: false };
export function setCronInfo(meta) {
  cronMeta = meta;
}
function cronInfo() {
  return cronMeta;
}
