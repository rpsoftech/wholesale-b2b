import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";

// Build the visibility clause based on who's looking.
// Guests / not-logged-in retailers   → only PUBLIC products.
// Authenticated retailers (any KYC) → all visibility levels.
function visibilityWhere(canSeePrivate) {
  return canSeePrivate ? {} : { visibility: "PUBLIC" };
}

// What every product listing returns — keep it lean; detail endpoint pulls more.
const LIST_SELECT = {
  id: true,
  sku: true,
  slug: true,
  name: true,
  shortDescription: true,
  productType: true,
  gender: true,
  isFeatured: true,
  isNewArrival: true,
  isBestSeller: true,
  visibility: true,
  createdAt: true,
  category: { select: { id: true, slug: true, name: true } },
  images: {
    orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
    take: 1,
    select: { imageUrl: true, altText: true },
  },
  variants: {
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
    take: 1,
    select: {
      id: true,
      sku: true,
      grossWeight: true,
      netWeight: true,
      purity: { select: { name: true } },
      metalColor: { select: { name: true } },
    },
  },
  _count: { select: { variants: { where: { isActive: true } } } },
};

function shapeListItem(p) {
  const v = p.variants?.[0] || null;
  return {
    id: p.id,
    sku: p.sku,
    slug: p.slug,
    name: p.name,
    shortDescription: p.shortDescription,
    productType: p.productType,
    gender: p.gender,
    isFeatured: p.isFeatured,
    isNewArrival: p.isNewArrival,
    isBestSeller: p.isBestSeller,
    visibility: p.visibility,
    category: p.category,
    image: p.images?.[0]?.imageUrl || null,
    altText: p.images?.[0]?.altText || p.name,
    variantCount: p._count.variants,
    firstVariant: v
      ? {
          id: v.id,
          sku: v.sku,
          grossWeight: v.grossWeight,
          netWeight: v.netWeight,
          purityName: v.purity?.name || null,
          metalColorName: v.metalColor?.name || null,
        }
      : null,
  };
}

export async function listProducts(filters, { canSeePrivate = false } = {}) {
  const {
    page,
    limit,
    q,
    category,
    collection,
    productType,
    gender,
    isFeatured,
    isNewArrival,
    isBestSeller,
  } = filters;

  const where = { isActive: true, ...visibilityWhere(canSeePrivate) };
  if (productType) where.productType = productType;
  if (gender) where.gender = gender;
  if (isFeatured) where.isFeatured = true;
  if (isNewArrival) where.isNewArrival = true;
  if (isBestSeller) where.isBestSeller = true;
  if (category) where.category = { slug: category };
  if (collection) where.collections = { some: { slug: collection } };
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
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
      select: LIST_SELECT,
    }),
  ]);

  return {
    data: rows.map(shapeListItem),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

export async function getProductBySlug(slug, { canSeePrivate = false } = {}) {
  const p = await prisma.product.findFirst({
    where: {
      OR: [{ slug }, { sku: slug }],
      isActive: true,
      ...visibilityWhere(canSeePrivate),
    },
    select: {
      id: true,
      sku: true,
      slug: true,
      name: true,
      description: true,
      shortDescription: true,
      productType: true,
      gender: true,
      tags: true,
      visibility: true,
      category: { select: { id: true, slug: true, name: true } },
      collections: { select: { id: true, slug: true, name: true } },
      occasions: { select: { id: true, slug: true, name: true } },
      images: {
        orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
        select: { id: true, imageUrl: true, altText: true, isPrimary: true },
      },
      variants: {
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          sku: true,
          size: true,
          grossWeight: true,
          netWeight: true,
          diamondWeight: true,
          stoneWeight: true,
          numberOfStones: true,
          certification: true,
          certificateNo: true,
          length: true,
          width: true,
          height: true,
          metalColor: { select: { id: true, name: true } },
          purity: { select: { id: true, name: true } },
          stoneType: { select: { id: true, name: true } },
          images: {
            orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
            select: { id: true, imageUrl: true, altText: true, isPrimary: true },
          },
        },
      },
    },
  });
  if (!p) throw new AppError("Product not found", 404);
  return p;
}

export async function listFacets() {
  const [categories, collections] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, slug: true, name: true, imageUrl: true },
    }),
    prisma.collection.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, slug: true, name: true, imageUrl: true },
    }),
  ]);
  return { categories, collections };
}
