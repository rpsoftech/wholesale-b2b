import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";

/** Pages the CMS manages. Add a slug here to open a new editable page. */
export const EDITABLE_PAGES = [
  "home",
  "about",
  "contact",
  // Footer legal pages (editable from the admin → Storefront CMS).
  "privacy",
  "terms",
  "refund",
  "shipping",
];

/** Footer legal pages, in display order, with their footer label. */
export const LEGAL_PAGES = [
  { slug: "privacy", label: "Privacy Policy" },
  { slug: "terms", label: "Terms of Service" },
  { slug: "refund", label: "Refund Policy" },
  { slug: "shipping", label: "Shipping Policy" },
];

/**
 * Active footer legal pages for the storefront. A page is active unless its
 * published content turns it off (intro.showOnSite === false). A page that was
 * never published still shows — the storefront renders its built-in copy.
 */
export async function getLegalNav() {
  const rows = await prisma.pageContent.findMany({
    where: { slug: { in: LEGAL_PAGES.map((p) => p.slug) } },
    select: { slug: true, published: true },
  });
  const publishedBySlug = new Map(rows.map((r) => [r.slug, r.published]));
  return LEGAL_PAGES.filter((p) => {
    const pub = publishedBySlug.get(p.slug);
    if (!pub) return true; // not published yet → defaults render, still listed
    return pub?.intro?.showOnSite !== false;
  });
}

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
