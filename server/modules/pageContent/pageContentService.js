import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";

/** Pages the CMS manages. Add a slug here to open a new editable page. */
export const EDITABLE_PAGES = ["home", "about", "contact"];

const ADMIN_SELECT = {
  slug: true,
  draft: true,
  published: true,
  publishedAt: true,
  updatedBy: true,
  updatedAt: true,
};

/** Storefront view — only the published version, or null if never published. */
export async function getPublished(slug) {
  const row = await prisma.pageContent.findUnique({
    where: { slug },
    select: { published: true, publishedAt: true },
  });
  return { content: row?.published ?? null, publishedAt: row?.publishedAt ?? null };
}

/** Admin view — draft + published, plus whether the draft has unpublished changes. */
export async function getForAdmin(slug) {
  const row = await prisma.pageContent.findUnique({ where: { slug }, select: ADMIN_SELECT });
  if (!row) {
    return { slug, draft: null, published: null, publishedAt: null, updatedBy: null, updatedAt: null, hasUnpublishedChanges: false };
  }
  return {
    ...row,
    hasUnpublishedChanges: JSON.stringify(row.draft) !== JSON.stringify(row.published),
  };
}

export async function saveDraft(slug, content, adminName) {
  await prisma.pageContent.upsert({
    where: { slug },
    create: { slug, draft: content, updatedBy: adminName },
    update: { draft: content, updatedBy: adminName },
  });
  return getForAdmin(slug);
}

/** Publish: optionally save `content` as the draft first, then copy draft → published. */
export async function publish(slug, content, adminName) {
  const existing = await prisma.pageContent.findUnique({ where: { slug }, select: { draft: true } });
  const toPublish = content ?? existing?.draft;
  if (!toPublish) {
    throw new AppError("Nothing to publish — save a draft first", 400);
  }
  await prisma.pageContent.upsert({
    where: { slug },
    create: { slug, draft: toPublish, published: toPublish, publishedAt: new Date(), updatedBy: adminName },
    update: { draft: toPublish, published: toPublish, publishedAt: new Date(), updatedBy: adminName },
  });
  return getForAdmin(slug);
}

/** Throw away draft edits — draft goes back to the published version. */
export async function discardDraft(slug, adminName) {
  const row = await prisma.pageContent.findUnique({ where: { slug }, select: { published: true } });
  await prisma.pageContent.upsert({
    where: { slug },
    create: { slug, draft: null, updatedBy: adminName },
    update: { draft: row?.published ?? null, updatedBy: adminName },
  });
  return getForAdmin(slug);
}
