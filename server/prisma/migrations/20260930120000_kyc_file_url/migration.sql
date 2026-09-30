-- KYC documents now live on the rpgold CDN. Rename (not drop/add) so existing
-- rows keep their value; legacy S3 keys are migrated by scripts/migrateKycToCdn.js.
ALTER TABLE "KycDocument" RENAME COLUMN "s3Key" TO "fileUrl";
