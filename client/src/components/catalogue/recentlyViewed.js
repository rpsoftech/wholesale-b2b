// Per-browser "recently viewed" list for the product page. Stores the same
// shape publicCatalogueApi.list() returns, so CatalogueProductCard renders
// the entries directly. Storage can be unavailable (private mode, blocked
// site data) — every access is guarded and simply degrades to an empty list.

const KEY = "rpgold:recently-viewed";
const MAX = 12;

/** Maps a publicCatalogueApi.detail() product onto the list-card shape. */
export function toCardShape(p) {
  const v = p.variants?.[0];
  return {
    id: p.id,
    sku: p.sku,
    slug: p.slug,
    name: p.name,
    image: p.images?.[0]?.imageUrl || null,
    altText: p.images?.[0]?.altText || p.name,
    category: p.category ? { name: p.category.name, slug: p.category.slug } : null,
    variantCount: p.variants?.length || 0,
    firstVariant: v ? { grossWeight: v.grossWeight, purityName: v.purity?.name } : null,
    visibility: p.visibility,
    available: p.available !== false,
    isNewArrival: p.isNewArrival,
    isBestSeller: p.isBestSeller,
    isFeatured: p.isFeatured,
  };
}

export function readRecentlyViewed() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** Moves the product to the front of the list (deduped by id). */
export function pushRecentlyViewed(card) {
  try {
    const next = [card, ...readRecentlyViewed().filter((p) => p.id !== card.id)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable — nothing to remember.
  }
}
