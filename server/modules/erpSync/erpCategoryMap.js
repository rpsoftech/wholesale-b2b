/**
 * The ERP files every piece under one category ("GOLD JEWELLERY"), so the
 * storefront category is derived from the ERP item name (Gujarati trade
 * terms: VITTY = ring, BUTTY = earring, PENDAL = pendant, LUCKY = bracelet…).
 *
 * Only used when a product is first created (or has no category yet) — once
 * an admin re-files a product, sync never overwrites that choice.
 *
 * Rules run in order; the first match wins.
 */

export const STOREFRONT_CATEGORIES = [
  { slug: "rings", name: "Rings", sortOrder: 1 },
  { slug: "earrings", name: "Earrings", sortOrder: 2 },
  { slug: "chains", name: "Chains", sortOrder: 3 },
  { slug: "mangalsutra", name: "Mangalsutra", sortOrder: 4 },
  { slug: "necklaces", name: "Necklaces", sortOrder: 5 },
  { slug: "pendants", name: "Pendants", sortOrder: 6 },
  { slug: "pendant-sets", name: "Pendant Sets", sortOrder: 7 },
  { slug: "bracelets", name: "Bracelets", sortOrder: 8 },
  { slug: "bangles", name: "Bangles", sortOrder: 9 },
  { slug: "others", name: "Others", sortOrder: 99 },
];

const RULES = [
  { slug: "mangalsutra", test: /MANGAL\s*SUTRA|^MS\b/ },
  { slug: "pendant-sets", test: /PENDAL\s+SET|PENDANT\s+SET|\bP\s+SET\b/ },
  { slug: "chains", test: /CHAIN/ },
  { slug: "rings", test: /VITTY|VINTI|\bRING\b/ },
  { slug: "earrings", test: /BUTTY|BUTTI|LATKAN|ZUMMAR|JHUMKA|JHUMAR|KANSER|EARRING|TOPS\b/ },
  { slug: "bracelets", test: /LUCKY|NAJARIA|NAZARIA|BRACELET/ },
  { slug: "pendants", test: /PENDAL|PENDANT|LOKIT|LOCKET/ },
  { slug: "bangles", test: /BANGLE|KADA|BALOYA|BALI\b/ },
  { slug: "necklaces", test: /\bSET\b|MALA|DOKIYA|NECKLACE|HAAR|\bHAR\b|CHOKER/ },
];

export function categorySlugFor(erpName = "") {
  const name = String(erpName).toUpperCase().replace(/\s+/g, " ").trim();
  const hit = RULES.find((r) => r.test.test(name));
  return hit ? hit.slug : "others";
}

/** "S P L VITTY" → "S P L Vitty", "CHAIN - MACHINE" → "Chain - Machine". */
export function titleCase(value = "") {
  return String(value)
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .replace(/(^|[\s\-/(])([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase());
}
