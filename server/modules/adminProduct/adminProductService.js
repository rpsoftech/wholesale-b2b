import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";

const LIST_SELECT = {
  id: true,
  sku: true,
  slug: true,
  name: true,
  productType: true,
  isActive: true,
  isFeatured: true,
  isNewArrival: true,
  isBestSeller: true,
  visibility: true,
  updatedAt: true,
  createdAt: true,
  erpId: true,
  erpActive: true,
  syncSource: true,
  lastSyncedAt: true,
  description: true,
  shortDescription: true,
  category: { select: { id: true, slug: true, name: true } },
  variants: {
    orderBy: { createdAt: "asc" },
    take: 1,
    select: {
      grossWeight: true,
      netWeight: true,
      tunch: true,
      wastage: true,
      purity: { select: { name: true } },
    },
  },
  images: {
    orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
    take: 1,
    select: { imageUrl: true },
  },
  _count: { select: { variants: true, images: true } },
};

function shapeRow(p) {
  return {
    id: p.id,
    sku: p.sku,
    slug: p.slug,
    name: p.name,
    productType: p.productType,
    category: p.category,
    image: p.images?.[0]?.imageUrl || null,
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    isNewArrival: p.isNewArrival,
    isBestSeller: p.isBestSeller,
    visibility: p.visibility,
    variantCount: p._count.variants,
    imageCount: p._count.images,
    updatedAt: p.updatedAt,
    createdAt: p.createdAt,
    description: p.description,
    shortDescription: p.shortDescription,
    // ERP-synced pieces: name / sku / weights / purity are owned by the ERP
    // and read-only here; images, category, copy and flags stay editable.
    isErp: Boolean(p.erpId),
    erpId: p.erpId,
    erpActive: p.erpActive,
    lastSyncedAt: p.lastSyncedAt,
    firstVariant: p.variants?.[0]
      ? {
          grossWeight: p.variants[0].grossWeight,
          netWeight: p.variants[0].netWeight,
          tunch: p.variants[0].tunch,
          wastage: p.variants[0].wastage,
          purityName: p.variants[0].purity?.name || null,
        }
      : null,
  };
}

export async function listProducts(filters) {
  const { page, limit, q, category, visibility, isActive, source, hasImages, erpActive } = filters;

  const where = {};
  if (visibility) where.visibility = visibility;
  if (isActive !== undefined) where.isActive = isActive;
  if (source === "erp") where.erpId = { not: null };
  if (source === "manual") where.erpId = null;
  if (hasImages === true) where.images = { some: {} };
  if (hasImages === false) where.images = { none: {} };
  if (erpActive !== undefined) where.erpActive = erpActive;
  if (category) where.category = { slug: category };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { sku: { contains: q, mode: "insensitive" } },
      { tags: { has: q.toLowerCase() } },
    ];
  }

  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }], // id breaks ties → stable pages
      skip: (page - 1) * limit,
      take: limit,
      select: LIST_SELECT,
    }),
  ]);

  return {
    data: rows.map(shapeRow),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

export async function listProductImages(id) {
  const product = await prisma.product.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      sku: true,
      images: {
        orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
        select: {
          id: true,
          imageUrl: true,
          altText: true,
          isPrimary: true,
          displayOrder: true,
        },
      },
    },
  });
  if (!product) throw new AppError("Product not found", 404);

  return {
    id: product.id,
    name: product.name,
    sku: product.sku,
    images: product.images,
  };
}

export async function stats() {
  // One pass over Product instead of 8 separate COUNT round trips.
  const [r] = await prisma.$queryRaw`
    SELECT
      COUNT(*)                                                        AS "total",
      COUNT(*) FILTER (WHERE p."isActive" = true)                     AS "active",
      COUNT(*) FILTER (WHERE p."isActive" = false)                    AS "hidden",
      COUNT(*) FILTER (WHERE p."visibility" = 'PUBLIC')               AS "publicCount",
      COUNT(*) FILTER (WHERE p."visibility" = 'RETAILERS_ONLY')       AS "retailerOnly",
      COUNT(*) FILTER (WHERE p."erpId" IS NOT NULL)                   AS "erp",
      COUNT(*) FILTER (WHERE p."erpId" IS NOT NULL AND p."erpActive" = false) AS "erpRemoved",
      COUNT(*) FILTER (WHERE p."erpActive" = false)                           AS "outOfStock",
      COUNT(*) FILTER (
        WHERE NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id")
      )                                                               AS "withoutImages"
    FROM "Product" p`;
  const n = (v) => Number(v); // COUNT comes back as BigInt
  return {
    total: n(r.total),
    active: n(r.active),
    hidden: n(r.hidden),
    publicCount: n(r.publicCount),
    retailerOnly: n(r.retailerOnly),
    erp: n(r.erp),
    erpRemoved: n(r.erpRemoved),
    outOfStock: n(r.outOfStock),
    withoutImages: n(r.withoutImages),
  };
}

export async function updateProduct(id, patch) {
  const exists = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!exists) throw new AppError("Product not found", 404);
  if (patch.categoryId) {
    const cat = await prisma.category.findUnique({ where: { id: patch.categoryId }, select: { id: true } });
    if (!cat) throw new AppError("Category not found", 400);
  }

  return prisma.product.update({
    where: { id },
    data: patch,
    select: LIST_SELECT,
  }).then(shapeRow);
}

export async function bulkUpdateVisibility(ids, visibility) {
  const { count } = await prisma.product.updateMany({
    where: { id: { in: ids } },
    data: { visibility },
  });
  return { updated: count, visibility };
}

/** Every category (including empty ones) for the admin re-file dropdown. */
export async function listCategoryOptions() {
  const rows = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, slug: true, name: true, isActive: true, _count: { select: { products: true } } },
  });
  return rows.map(({ _count, ...c }) => ({ ...c, productCount: _count.products }));
}

// ---------------------------------------------------------------- images
// Images live only in our DB (the ERP has none); uploads go through
// POST /admin/media/upload with the SKU, which appends ProductImage rows.

async function ownedImage(productId, imageId) {
  const img = await prisma.productImage.findFirst({ where: { id: imageId, productId } });
  if (!img) throw new AppError("Image not found for this product", 404);
  return img;
}

export async function deleteProductImage(productId, imageId) {
  const img = await ownedImage(productId, imageId);
  await prisma.productImage.delete({ where: { id: img.id } });
  // Keep exactly one primary while any image remains.
  if (img.isPrimary) {
    const next = await prisma.productImage.findFirst({
      where: { productId },
      orderBy: { displayOrder: "asc" },
      select: { id: true },
    });
    if (next) await prisma.productImage.update({ where: { id: next.id }, data: { isPrimary: true } });
  }
  return listProductImages(productId);
}

export async function setPrimaryProductImage(productId, imageId) {
  await ownedImage(productId, imageId);
  await prisma.$transaction([
    prisma.productImage.updateMany({ where: { productId }, data: { isPrimary: false } }),
    prisma.productImage.update({ where: { id: imageId }, data: { isPrimary: true } }),
  ]);
  return listProductImages(productId);
}

export async function reorderProductImages(productId, ids) {
  const images = await prisma.productImage.findMany({ where: { productId }, select: { id: true } });
  const owned = new Set(images.map((i) => i.id));
  if (ids.length !== owned.size || ids.some((id) => !owned.has(id))) {
    throw new AppError("Send every image id of this product exactly once", 400);
  }
  await prisma.$transaction(
    ids.map((id, i) => prisma.productImage.update({ where: { id }, data: { displayOrder: i } }))
  );
  return listProductImages(productId);
}

/** Publish (isActive=true) or unpublish many products at once. */
export async function bulkUpdatePublished(ids, isActive) {
  const { count } = await prisma.product.updateMany({
    where: { id: { in: ids } },
    data: { isActive },
  });
  return { updated: count, isActive };
}
