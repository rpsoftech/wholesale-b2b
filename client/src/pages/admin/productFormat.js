// Small display helpers shared by the admin Products screens.

/** "92.000" → "92", "5.50" → "5.5"; null/"" → null */
export function fmtNum(v, maxDecimals = 3) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  return String(Number(n.toFixed(maxDecimals)));
}

/** Gross/net weight in grams, e.g. "12.345 g"; null when unknown. */
export function fmtWeight(v) {
  const n = fmtNum(v, 3);
  return n === null ? null : `${n} g`;
}

/** ERP trade terms, e.g. "92 · 5%"; null when neither is set. */
export function fmtTradeTerms(tunch, wastage) {
  const t = fmtNum(tunch, 2);
  const w = fmtNum(wastage, 2);
  if (t === null && w === null) return null;
  return `${t ?? "—"} · ${w === null ? "—" : `${w}%`}`;
}

export function fmtRel(date) {
  if (!date) return "—";
  const d = new Date(date);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

/** Media Gallery deep link that pre-selects this product's SKU for upload. */
export function mediaUploadHref(product) {
  const p = new URLSearchParams({ sku: product.sku || "" });
  if (product.name) p.set("name", product.name);
  if (product.id) p.set("id", product.id);
  return `/admin/media?${p.toString()}`;
}
