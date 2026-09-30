import slugify from "slugify";
import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";

/**
 * Admin management of the catalogue taxonomy: storefront categories, ERP
 * collections and master lookups (purities, metal colours, stone types,
 * occasions). Records that come from the ERP keep their name / identity —
 * the next sync would overwrite them — but presentation fields (image,
 * description, order, active) are the admin's.
 */

const slug = (s) => slugify(String(s), { lower: true, strict: true, trim: true });

// Storefront-live = what the public catalogue shows.
const LIVE = { isActive: true, OR: [{ erpActive: null }, { erpActive: true }] };

// ---------------------------------------------------------------- categories

export async function listCategories() {
  const rows = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      imageUrl: true,
      sortOrder: true,
      isActive: true,
      updatedAt: true,
      parentId: true,
      _count: { select: { products: true } },
    },
  });
  // Two extra counts per category — grouped queries instead of N+1.
  const [live, noImages] = await Promise.all([
    prisma.product.groupBy({ by: ["categoryId"], where: LIVE, _count: { _all: true } }),
    prisma.product.groupBy({ by: ["categoryId"], where: { ...LIVE, images: { none: {} } }, _count: { _all: true } }),
  ]);
  const liveBy = new Map(live.map((r) => [r.categoryId, r._count._all]));
  const noImgBy = new Map(noImages.map((r) => [r.categoryId, r._count._all]));
  return rows.map(({ _count, ...c }) => ({
    ...c,
    productCount: _count.products,
    liveCount: liveBy.get(c.id) || 0,
    withoutImages: noImgBy.get(c.id) || 0,
  }));
}

export async function createCategory({ name, description, imageUrl, sortOrder, isActive }) {
  const s = slug(name);
  const clash = await prisma.category.findFirst({ where: { OR: [{ slug: s }, { name: { equals: name, mode: "insensitive" } }] } });
  if (clash) throw new AppError("A category with this name already exists", 409);
  return prisma.category.create({
    data: { name, slug: s, description: description || null, imageUrl: imageUrl || null, sortOrder: sortOrder ?? 50, isActive: isActive ?? true },
  });
}

export async function updateCategory(id, patch) {
  const found = await prisma.category.findUnique({ where: { id }, select: { id: true } });
  if (!found) throw new AppError("Category not found", 404);
  if (patch.name) {
    const clash = await prisma.category.findFirst({
      where: { id: { not: id }, name: { equals: patch.name, mode: "insensitive" } },
    });
    if (clash) throw new AppError("A category with this name already exists", 409);
  }
  // The slug is the public URL (/catalogue/<slug>) — renaming keeps it stable.
  return prisma.category.update({ where: { id }, data: patch });
}

export async function deleteCategory(id) {
  const found = await prisma.category.findUnique({
    where: { id },
    select: { id: true, _count: { select: { products: true } } },
  });
  if (!found) throw new AppError("Category not found", 404);
  if (found._count.products > 0) {
    throw new AppError(`Move its ${found._count.products} product(s) to another category first`, 409);
  }
  await prisma.category.delete({ where: { id } });
  return { id };
}

// --------------------------------------------------------------- collections

export async function listCollections() {
  const rows = await prisma.collection.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      erpId: true,
      slug: true,
      name: true,
      description: true,
      imageUrl: true,
      bannerImage: true,
      sortOrder: true,
      isActive: true,
      lastSyncedAt: true,
      updatedAt: true,
      _count: { select: { products: true } },
    },
  });
  const liveCounts = await Promise.all(
    rows.map((c) => prisma.product.count({ where: { ...LIVE, collections: { some: { id: c.id } } } }))
  );
  return rows.map(({ _count, ...c }, i) => ({
    ...c,
    isErp: Boolean(c.erpId),
    productCount: _count.products,
    liveCount: liveCounts[i],
  }));
}

export async function createCollection({ name, description, imageUrl, bannerImage, sortOrder, isActive }) {
  const clash = await prisma.collection.findFirst({ where: { name: { equals: name, mode: "insensitive" } } });
  if (clash) throw new AppError("A collection with this name already exists", 409);
  return prisma.collection.create({
    data: {
      name,
      slug: slug(name),
      description: description || null,
      imageUrl: imageUrl || null,
      bannerImage: bannerImage || null,
      sortOrder: sortOrder ?? 50,
      isActive: isActive ?? true,
    },
  });
}

export async function updateCollection(id, patch) {
  const found = await prisma.collection.findUnique({ where: { id }, select: { id: true, erpId: true } });
  if (!found) throw new AppError("Collection not found", 404);
  if (found.erpId && patch.name !== undefined) {
    throw new AppError("This collection comes from the ERP — its name is managed there", 400);
  }
  return prisma.collection.update({ where: { id }, data: patch });
}

export async function deleteCollection(id) {
  const found = await prisma.collection.findUnique({
    where: { id },
    select: { id: true, erpId: true, _count: { select: { products: true } } },
  });
  if (!found) throw new AppError("Collection not found", 404);
  if (found.erpId) throw new AppError("ERP collections can't be deleted — hide it instead", 400);
  if (found._count.products > 0) throw new AppError("Remove its products from the collection first", 409);
  await prisma.collection.delete({ where: { id } });
  return { id };
}

// ------------------------------------------------------------------- masters

export const MASTER_MODELS = {
  purities: "purity",
  "metal-colors": "metalColor",
  "stone-types": "stoneType",
  occasions: "occasion",
};

export async function listMasters() {
  const [purities, metalColors, stoneTypes, occasions] = await Promise.all([
    prisma.purity.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, erpId: true, slug: true, name: true, sortOrder: true, isActive: true, updatedAt: true, _count: { select: { variants: true } } },
    }),
    prisma.metalColor.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, slug: true, name: true, hexCode: true, sortOrder: true, isActive: true, updatedAt: true, _count: { select: { variants: true } } },
    }),
    prisma.stoneType.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, slug: true, name: true, imageUrl: true, sortOrder: true, isActive: true, updatedAt: true, _count: { select: { variants: true } } },
    }),
    prisma.occasion.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, slug: true, name: true, imageUrl: true, sortOrder: true, isActive: true, updatedAt: true, _count: { select: { products: true } } },
    }),
  ]);
  const shape = (rows, key) => rows.map(({ _count, ...r }) => ({ ...r, isErp: Boolean(r.erpId), usageCount: _count[key] }));
  return {
    purities: shape(purities, "variants"),
    metalColors: shape(metalColors, "variants"),
    stoneTypes: shape(stoneTypes, "variants"),
    occasions: shape(occasions, "products"),
  };
}

// Which master tables have an image column.
const HAS_IMAGE = new Set(["stoneType", "occasion"]);

export async function createMaster(type, { name, hexCode, imageUrl, sortOrder, isActive }) {
  const model = MASTER_MODELS[type];
  const clash = await prisma[model].findFirst({ where: { OR: [{ slug: slug(name) }, { name: { equals: name, mode: "insensitive" } }] } });
  if (clash) throw new AppError(`"${name}" already exists`, 409);
  const data = { name, slug: slug(name), sortOrder: sortOrder ?? 50, isActive: isActive ?? true };
  if (model === "metalColor" && hexCode) data.hexCode = hexCode;
  if (HAS_IMAGE.has(model) && imageUrl) data.imageUrl = imageUrl;
  return prisma[model].create({ data });
}

export async function updateMaster(type, id, patch) {
  const model = MASTER_MODELS[type];
  const found = await prisma[model].findUnique({ where: { id } });
  if (!found) throw new AppError("Entry not found", 404);
  if (found.erpId && patch.name !== undefined) {
    throw new AppError("This entry comes from the ERP — its name is managed there", 400);
  }
  if (patch.hexCode !== undefined && model !== "metalColor") delete patch.hexCode;
  if (patch.imageUrl !== undefined && !HAS_IMAGE.has(model)) delete patch.imageUrl;
  if (patch.name) patch.slug = found.slug; // keep slug stable (used in filter URLs)
  return prisma[model].update({ where: { id }, data: patch });
}
