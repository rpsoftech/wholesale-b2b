export function generateSku(productSlug, metalLabel, gemstoneClarity, index) {
  const namePart = productSlug
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 4); // 4 chars
  const metalPart = (metalLabel || "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 3); // 3 chars
  const gemPart = (gemstoneClarity || "NA")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 3); // 3 chars
  const indexPart = String(index).padStart(2, "0"); // 2 digits
  return `${namePart}-${metalPart}-${gemPart}-${indexPart}`.slice(0, 15);
}
