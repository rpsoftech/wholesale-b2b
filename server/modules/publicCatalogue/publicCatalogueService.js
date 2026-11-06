import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";

// Build the visibility clause based on who's looking.
// Guests / not-logged-in retailers   → only PUBLIC products.
// Authenticated retailers (any KYC) → all visibility levels.
function visibilityWhere(canSeePrivate) {
  return canSeePrivate ? {} : { visibility: "PUBLIC" };
}

// A product is on the storefront while the admin has it switched on
// (`isActive`). The ERP's own active flag (`erpActive`) no longer hides a
// piece — an ERP-inactive product (erpActive = false) still shows, but as
// "out of stock". Manual products have erpActive = null (always available).
const LIVE = { isActive: true };

// Availability for display: ERP-inactive pieces read as out of stock.
const isAvailable = (p) => p.erpActive !== false;

const SORTS = {
  featured: [{ isFeatured: "desc" }, { createdAt: "desc" }, { sku: "asc" }],
  newest: [{ createdAt: "desc" }, { sku: "asc" }],
  "name-asc": [{ name: "asc" }, { sku: "asc" }],
  "name-desc": [{ name: "desc" }, { sku: "asc" }],
  "sku-asc": [{ sku: "asc" }],
};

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
  erpActive: true,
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
    available: isAvailable(p),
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

// Escape a user term so it is treated as literal text inside a Postgres regex.
function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Return product ids matching a free-text query, word-aware. Every term must
 * match (AND) against the product name, its category name (both at a word
 * start), the SKU (contains), or a tag (exact). Uses Postgres `~*` which rides
 * the trigram GIN index on Product.name.
 */
async function searchProductIds(q) {
  const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6);
  if (!terms.length) return [];

  const params = [];
  const clauses = terms.map((t) => {
    const wordStart = `\\m${escapeRegex(t)}`; // match at the beginning of a word
    const like = `%${t}%`;
    const iName = params.push(wordStart);
    const iCat = params.push(wordStart);
    const iSku = params.push(like);
    const iTag = params.push(t);
    return `(p.name ~* $${iName} OR c.name ~* $${iCat} OR p.sku ILIKE $${iSku} OR $${iTag} = ANY(p.tags))`;
  });

  const sql = `
    SELECT p.id
    FROM "Product" p
    LEFT JOIN "Category" c ON c.id = p."categoryId"
    WHERE ${clauses.join(" AND ")}
  `;
  const rows = await prisma.$queryRawUnsafe(sql, ...params);
  return rows.map((r) => r.id);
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
    purity,
    minWeight,
    maxWeight,
    isFeatured,
    isNewArrival,
    isBestSeller,
    sort,
  } = filters;

  const and = [LIVE, visibilityWhere(canSeePrivate)];
  if (productType) and.push({ productType: { equals: productType, mode: "insensitive" } });
  if (gender) and.push({ gender });
  if (isFeatured) and.push({ isFeatured: true });
  if (isNewArrival) and.push({ isNewArrival: true });
  if (isBestSeller) and.push({ isBestSeller: true });
  if (category) and.push({ category: { slug: category } });
  if (collection) and.push({ collections: { some: { slug: collection } } });
  if (purity || minWeight != null || maxWeight != null) {
    const v = { isActive: true };
    if (purity) v.purity = { slug: purity };
    if (minWeight != null || maxWeight != null) {
      v.grossWeight = {};
      if (minWeight != null) v.grossWeight.gte = minWeight;
      if (maxWeight != null) v.grossWeight.lte = maxWeight;
    }
    and.push({ variants: { some: v } });
  }
  if (q && q.trim()) {
    // Word-aware search. Plain `contains` is a naive substring match, so
    // "rings" also matched "ea-RINGS". We match each term at a WORD START
    // (Postgres `\m`) instead: "ring"/"rings" find rings, never earrings,
    // while a prefix like "brace" still finds bracelets. SKUs stay a loose
    // contains (partial codes like "AB00"), tags an exact match.
    const ids = await searchProductIds(q);
    and.push({ id: { in: ids } });
  }
  const where = { AND: and };

  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: SORTS[sort] || SORTS.featured,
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

export async function getProductBySlug(slug, { canSeePrivate = false, canSeeTradeTerms = false } = {}) {
  const p = await prisma.product.findFirst({
    where: {
      AND: [{ OR: [{ slug }, { sku: slug }] }, LIVE, visibilityWhere(canSeePrivate)],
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
      erpActive: true,
      createdAt: true,
      syncSource: true,
      lastSyncedAt: true,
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
          tunch: true,
          wastage: true,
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

  // ERP trade terms (tunch / wastage) are pricing information — only KYC
  // approved retailers get them.
  const { variants, erpActive, ...rest } = p;
  return {
    ...rest,
    available: erpActive !== false, // ERP-inactive → out of stock
    variants: variants.map(({ tunch, wastage, ...v }) =>
      canSeeTradeTerms ? { ...v, tradeTerms: { tunch, wastage } } : v
    ),
  };
}

/**
 * Filter options for the storefront, each with the number of live products
 * behind it. Categories / purities with nothing to show are left out, so the
 * navigation never leads to an empty page.
 */
export async function listFacets({ canSeePrivate = false } = {}) {
  const live = { AND: [LIVE, visibilityWhere(canSeePrivate)] };
  const [categories, collections, purities] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        imageUrl: true,
        _count: { select: { products: { where: live } } },
      },
    }),
    prisma.collection.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        imageUrl: true,
        _count: { select: { products: { where: live } } },
      },
    }),
    prisma.purity.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        _count: { select: { variants: { where: { isActive: true, product: live } } } },
      },
    }),
  ]);

  const withCount = (rows, key) =>
    rows
      .map(({ _count, ...r }) => ({ ...r, productCount: _count[key] }))
      .filter((r) => r.productCount > 0);

  return {
    categories: withCount(categories, "products"),
    collections: withCount(collections, "products"),
    purities: withCount(purities, "variants"),
  };
}
