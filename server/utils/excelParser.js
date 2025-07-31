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
      // Handle newArrivalUntil date conversion
      let newArrivalUntil = null;
      if (row["newArrivalUntil"]) {
        // Try parsing as Excel date (number) or as string
        const excelDate = parseFloat(row["newArrivalUntil"]);
        if (!isNaN(excelDate)) {
          // Convert Excel date (number) to JS Date
          const excelEpoch = new Date(1899, 11, 30); // Excel's epoch is 1899-12-30
          const jsDate = new Date(excelEpoch.getTime() + excelDate * 24 * 60 * 60 * 1000);
          newArrivalUntil = jsDate.toISOString();
        } else {
          // Try parsing as string date
          try {
            const date = new Date(row["newArrivalUntil"]);
            if (!isNaN(date.getTime())) {
              newArrivalUntil = date.toISOString();
            }
          } catch (e) {
            // If parsing fails, keep it as null
          }
        }
      }

      grouped[productKey] = {
        name: productKey,
        description: row["description"]?.trim() || "",
        jewelryTypeSlug: row["jewelryTypeSlug"]?.trim(),
        collectionSlug: row["collectionSlug"]?.trim(),
        productStyleSlug: row["productStyleSlug"]?.trim()?.split(',').map(s => s.trim()).filter(Boolean) || [],
        occasionSlug: row["occasionSlug"]?.trim() || null,
        tags: row["tags"]?.split(',').map(s => s.trim()).filter(Boolean) || [],
        metaTitle: row["metaTitle"]?.trim() || "",
        metaDescription: row["metaDescription"]?.trim() || "",
        metaKeywords: row["metaKeywords"]?.trim() || "",
        isFeatured: row["isFeatured"]?.toString().toLowerCase() === "true" || false,
        isNewArrival: row["isNewArrival"]?.toString().toLowerCase() === "true" || false,
        newArrivalUntil: newArrivalUntil,
        images: row["images"]?.split(',').map(s => s.trim()).filter(Boolean) || [],
        productVariants: [],
      };
    }

    // Parse comma-separated sizes into array
    const productSize = row["productSize"]
      ? row["productSize"]
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    grouped[productKey].productVariants.push({
      metalVariantSlug: row["metalVariantSlug"]?.trim() || null,
      metalColorSlug: row["metalColorSlug"]?.trim() || null,
      gemstoneVariantSlug: row["gemstoneVariantSlug"]?.trim() || null,
      globalMakingChargeSlug: row["globalMakingChargeSlug"]?.trim() || null,
      globalDiscountSlug: row["globalDiscountSlug"]?.trim() || null,
      metalWeightInGram: parseFloat(row["metalWeightInGram"]) || 0,
      gemstoneWeightInCarat: parseFloat(row["gemstoneWeightInCarat"]) || 0,
      numberOfDiamonds: parseInt(row["numberOfDiamonds"], 10) || 0,
      numberOfgemStones: parseInt(row["numberOfgemStones"], 10) || 0,
      numberOfSideDiamonds: parseInt(row["numberOfSideDiamonds"], 10) || 0,
      sideDiamondPriceCarat: parseFloat(row["sideDiamondPriceCarat"]) || 0,
      sideDiamondWeight: parseFloat(row["sideDiamondWeight"]) || 0,
      totalPriceSideDiamond: parseFloat(row["totalPriceSideDiamond"]) || 0,
      screwOption: row["screwOption"] ? JSON.parse(row["screwOption"]) : null,
      returnPolicyText: row["returnPolicyText"] || null,
      note: row["note"] || null,
      length: parseFloat(row["length"]) || null,
      width: parseFloat(row["width"]) || null,
      height: parseFloat(row["height"]) || null,
      gst: parseInt(row["gst"], 10) || null,
      productSizeSlug: productSize,
      stock: parseInt(row["stock"], 10) || 0,
      couponSlug: row["couponSlug"]?.trim() || null
    });
  }

  return Object.values(grouped);
};