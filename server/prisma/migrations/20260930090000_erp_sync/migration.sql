-- ERP (jwelly.rpgold.in) sync fields. Additive only — no data is touched.

-- Purity: ERP purity id (e.g. "7" = 92M)
ALTER TABLE "Purity" ADD COLUMN "erpId" TEXT;
CREATE UNIQUE INDEX "Purity_erpId_key" ON "Purity"("erpId");

-- Product: active flag as last reported by the ERP
ALTER TABLE "Product" ADD COLUMN "erpActive" BOOLEAN;

-- ProductVariant: ERP trade terms
ALTER TABLE "ProductVariant" ADD COLUMN "tunch" DECIMAL(6,2);
ALTER TABLE "ProductVariant" ADD COLUMN "wastage" DECIMAL(6,2);
