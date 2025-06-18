import xlsx from "xlsx";

export const parseExcelToProductPayload = (filePath) => {
  const workbook = xlsx.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], {
    defval: "", // ensures missing fields are not `undefined`
    raw: false, // parses numbers/strings reliably
  });

  const grouped = {};

  for (const row of sheetData) {
    const productKey = row["name"]?.trim();

    if (!productKey) continue;

    if (!grouped[productKey]) {
      grouped[productKey] = {
        name: productKey,
        description: row["description"]?.trim() || "",
        jewelryTypeSlug: row["jewelryTypeSlug"]?.trim(),
        collectionSlug: row["collectionSlug"]?.trim(),
        productStyleSlug: row["productStyleSlug"]?.trim(),
        productVariants: [],
      };
    }

    // Parse comma-separated sizes into array
    const productSize = row["productSizeSlug"]
      ? row["productSizeSlug"]
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    grouped[productKey].productVariants.push({
      metalVariantSlug: row["metalVariantSlug"]?.trim() || null,
      gemstoneVariantSlug: row["gemstoneVariantSlug"]?.trim() || null,
      globalMakingChargeSlug: row["globalMakingChargeSlug"]?.trim(),
      metalWeightInGram: parseFloat(row["metalWeightInGram"]) || 0,
      gemstoneWeightInCarat: parseFloat(row["gemstoneWeightInCarat"]) || 0,
      productSizeSlug: row["productSizeSlug"]?.trim() || null,
      occasionSlug: row["occasionSlug"]?.trim() || null,
      couponSlug: row["couponSlug"]?.trim() || null,
      stock: parseInt(row["stock"], 10) || 0,
      productSize,
    });
  }

  return Object.values(grouped);
};
