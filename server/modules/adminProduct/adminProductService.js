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
  category: { select: { id: true, slug: true, name: true } },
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
  };
}

export async function listProducts(filters) {
  const { page, limit, q, category, visibility, isActive } = filters;

  const where = {};
  if (visibility) where.visibility = visibility;
  if (isActive !== undefined) where.isActive = isActive;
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
      orderBy: { updatedAt: "desc" },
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
  const [total, active, hidden, publicCount, retailerOnly] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.count({ where: { isActive: false } }),
    prisma.product.count({ where: { visibility: "PUBLIC" } }),
    prisma.product.count({ where: { visibility: "RETAILERS_ONLY" } }),
  ]);
  return { total, active, hidden, publicCount, retailerOnly };
}

export async function updateProduct(id, patch) {
  const exists = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!exists) throw new AppError("Product not found", 404);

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
