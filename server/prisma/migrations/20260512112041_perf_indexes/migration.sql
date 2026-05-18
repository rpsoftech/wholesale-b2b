-- =============================================================================
-- Performance optimizations not expressible in Prisma schema
--   1. Partial indexes (smaller, faster — only index rows that matter)
--   2. Full-text search on Product (tsvector + GIN, ranked relevance)
--   3. Trigram indexes for fuzzy SKU search
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. PARTIAL INDEXES
-- -----------------------------------------------------------------------------

-- Active products by featured / newest — listing pages
CREATE INDEX IF NOT EXISTS "idx_product_active_featured"
  ON "Product" ("isFeatured", "createdAt" DESC)
  WHERE "isActive" = true;

CREATE INDEX IF NOT EXISTS "idx_product_active_new_arrival"
  ON "Product" ("isNewArrival", "createdAt" DESC)
  WHERE "isActive" = true;

CREATE INDEX IF NOT EXISTS "idx_product_active_bestseller"
  ON "Product" ("isBestSeller", "createdAt" DESC)
  WHERE "isActive" = true;

-- Active variants under a product — variant picker
CREATE INDEX IF NOT EXISTS "idx_variant_active_by_product"
  ON "ProductVariant" ("productId", "createdAt" DESC)
  WHERE "isActive" = true;

-- Open enquiries — admin queue
CREATE INDEX IF NOT EXISTS "idx_enquiry_open"
  ON "Enquiry" ("assignedToId", "createdAt" DESC)
  WHERE "status" IN ('PENDING', 'IN_REVIEW', 'CONTACTED', 'NEGOTIATING');

-- Unread notifications — bell badge counter
CREATE INDEX IF NOT EXISTS "idx_notification_unread_admin"
  ON "Notification" ("createdAt" DESC)
  WHERE "audience" = 'ADMIN' AND "status" = 'UNREAD';

CREATE INDEX IF NOT EXISTS "idx_notification_unread_retailer"
  ON "Notification" ("retailerId", "createdAt" DESC)
  WHERE "audience" = 'RETAILER' AND "status" = 'UNREAD';

-- (skipped: partial index with NOW() not allowed — IMMUTABLE-only predicates.
-- The plain @@index([expire]) on Session is sufficient for auth + cleanup queries.)

-- Pending retailer approvals — admin dashboard
CREATE INDEX IF NOT EXISTS "idx_retailer_pending"
  ON "Retailer" ("createdAt" DESC)
  WHERE "status" = 'PENDING';

-- Active draft / sent quotations — admin workboard
CREATE INDEX IF NOT EXISTS "idx_quotation_open"
  ON "Quotation" ("createdById", "updatedAt" DESC)
  WHERE "status" IN ('DRAFT', 'SENT', 'REVISED');

-- Failed syncs — alerts/debugging
CREATE INDEX IF NOT EXISTS "idx_synclog_failures"
  ON "SyncLog" ("startedAt" DESC)
  WHERE "status" IN ('FAILED', 'PARTIAL');

-- -----------------------------------------------------------------------------
-- 2. FULL-TEXT SEARCH on Product (expression-based GIN index)
--    Replaces ILIKE '%term%' (sequential scan) with ranked GIN lookup.
--    Expression-based instead of GENERATED column because to_tsvector with
--    regconfig is treated as STABLE (not IMMUTABLE) for GENERATED purposes
--    but works fine as an expression index.
-- -----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS "idx_product_search_fulltext"
  ON "Product"
  USING GIN (
    (
      setweight(to_tsvector('english', coalesce("name", '')), 'A') ||
      setweight(to_tsvector('english', coalesce("sku", '')), 'A') ||
      setweight(to_tsvector('english', coalesce("shortDescription", '')), 'B') ||
      setweight(to_tsvector('english', coalesce("description", '')), 'C')
    )
  );

-- Usage from app code (must use the SAME expression):
--   SELECT * FROM "Product"
--   WHERE (
--     setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
--     setweight(to_tsvector('english', coalesce(sku, '')), 'A') ||
--     setweight(to_tsvector('english', coalesce("shortDescription", '')), 'B') ||
--     setweight(to_tsvector('english', coalesce(description, '')), 'C')
--   ) @@ plainto_tsquery('english', $1)
--   ORDER BY ts_rank(..., plainto_tsquery('english', $1)) DESC LIMIT 20;

-- -----------------------------------------------------------------------------
-- 3. TRIGRAM INDEXES for fuzzy SKU and slug search
--    ILIKE '%RG10%' is fast with these
-- -----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS "idx_product_sku_trgm"
  ON "Product" USING GIN ("sku" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_variant_sku_trgm"
  ON "ProductVariant" USING GIN ("sku" gin_trgm_ops);

-- -----------------------------------------------------------------------------
-- 4. STATISTICS — help planner pick the right index
-- -----------------------------------------------------------------------------

ANALYZE "Product";
ANALYZE "ProductVariant";
ANALYZE "Category";
ANALYZE "Enquiry";
ANALYZE "Retailer";
ANALYZE "SyncLog";
