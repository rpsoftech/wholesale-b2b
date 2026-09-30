-- CreateTable
CREATE TABLE "PageContent" (
    "slug" TEXT NOT NULL,
    "draft" JSONB,
    "published" JSONB,
    "publishedAt" TIMESTAMP(3),
    "updatedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PageContent_pkey" PRIMARY KEY ("slug")
);

