import axios from "axios";
import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";

const CDN_URL = (process.env.CDN_URL || "").replace(/\/$/, "");
const CDN_TOKEN = process.env.CDN_TOKEN || "";

// The CDN may return the public URL under a few different keys — normalise to
// a single absolute string so the frontend never has to guess.
function extractUrl(data) {
  if (!data) return "";
  if (typeof data === "string") return data;
  const candidate =
    data.url ||
    data.fileUrl ||
    data.location ||
    data.link ||
    data.path ||
    data?.data?.url ||
    data?.data?.fileUrl ||
    data?.data?.location ||
    "";
  if (!candidate) return "";
  return /^https?:\/\//i.test(candidate)
    ? candidate
    : `${CDN_URL}/${String(candidate).replace(/^\//, "")}`;
}

/**
 * Forward an in-memory file to the CDN file server.
 * Runs server-side so the browser never hits the CDN directly (no CORS).
 *
 * @param {{ buffer: Buffer, mimetype: string, originalname: string }} file
 * @param {string} [filename]  override the upload filename (e.g. SKU-based)
 * @returns {Promise<{ url: string, raw: any }>}
 */
export async function uploadToCdn(file, filename) {
  if (!CDN_URL) throw new AppError("CDN is not configured (CDN_URL missing)", 500);

  const form = new FormData();
  const blob = new Blob([file.buffer], { type: file.mimetype });
  form.append("file", blob, filename || file.originalname);

  let res;
  try {
    res = await axios.post(`${CDN_URL}/upload`, form, {
      headers: { "X-Api-Token": CDN_TOKEN },
      timeout: 120000,
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    });
  } catch (err) {
    const status = err.response?.status;
    const message =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "CDN upload failed";
    // Surface a 4xx as a client error, anything else as a gateway failure.
    throw new AppError(`CDN upload failed: ${message}`, status >= 400 && status < 500 ? status : 502);
  }

  const url = extractUrl(res.data);
  if (!url) throw new AppError("CDN responded without a file URL", 502);
  return { url, raw: res.data };
}

/**
 * Persist uploaded image URLs against the product/variant that owns the SKU.
 * Resolves the SKU to a Product first, then to a ProductVariant, and appends
 * the URLs as ProductImage / ProductVariantImage rows (display order continues
 * from the existing images; the very first image of an empty set becomes
 * primary).
 *
 * @param {string} sku
 * @param {string[]} urls   successfully-uploaded CDN URLs, in display order
 * @returns {Promise<{ linkedTo: "product"|"variant"|null, count: number }>}
 */
export async function saveImagesForSku(sku, urls) {
  if (!sku || !urls.length) return { linkedTo: null, count: 0 };

  const product = await prisma.product.findUnique({
    where: { sku },
    select: { id: true, _count: { select: { images: true } } },
  });

  if (product) {
    const hasPrimary = await prisma.productImage.count({
      where: { productId: product.id, isPrimary: true },
    });
    const base = product._count.images;
    await prisma.productImage.createMany({
      data: urls.map((imageUrl, i) => ({
        productId: product.id,
        imageUrl,
        displayOrder: base + i,
        isPrimary: !hasPrimary && i === 0,
      })),
    });
    return { linkedTo: "product", count: urls.length };
  }

  const variant = await prisma.productVariant.findUnique({
    where: { sku },
    select: { id: true, _count: { select: { images: true } } },
  });

  if (variant) {
    const hasPrimary = await prisma.productVariantImage.count({
      where: { variantId: variant.id, isPrimary: true },
    });
    const base = variant._count.images;
    await prisma.productVariantImage.createMany({
      data: urls.map((imageUrl, i) => ({
        variantId: variant.id,
        imageUrl,
        displayOrder: base + i,
        isPrimary: !hasPrimary && i === 0,
      })),
    });
    return { linkedTo: "variant", count: urls.length };
  }

  // No product/variant owns this SKU — files are on the CDN but not linked.
  return { linkedTo: null, count: 0 };
}

/**
 * List products that have NO images yet (whether published or not) — used to
 * populate the media upload dropdown. Optional `q` searches SKU and name.
 *
 * @param {{ q?: string, limit: number }} params
 * @returns {Promise<Array<{ id: string, sku: string, name: string }>>}
 */
export async function listProductsWithoutImages({ q, limit }) {
  const where = {
    images: { none: {} },
  };
  if (q) {
    where.OR = [
      { sku: { contains: q, mode: "insensitive" } },
      { name: { contains: q, mode: "insensitive" } },
    ];
  }
  const rows = await prisma.product.findMany({
    where,
    select: {
      id: true,
      sku: true,
      name: true,
      erpId: true,
      createdAt: true,
      category: { select: { name: true } },
      _count: { select: { variants: true } },
      // First variant — enough to tell look-alike names ("S P Set") apart.
      variants: {
        take: 1,
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        select: {
          grossWeight: true,
          size: true,
          purity: { select: { name: true } },
          metalColor: { select: { name: true } },
        },
      },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit,
  });

  return rows.map(({ variants, _count, category, erpId, ...p }) => {
    const v = variants[0];
    return {
      ...p,
      category: category?.name || null,
      isErp: Boolean(erpId),
      variantCount: _count.variants,
      grossWeight: v?.grossWeight != null ? Number(v.grossWeight) : null,
      purity: v?.purity?.name || null,
      metalColor: v?.metalColor?.name || null,
      size: v?.size || null,
    };
  });
}
