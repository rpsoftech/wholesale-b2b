import { z } from "zod";
import { EDITABLE_PAGES } from "./pageContentService.js";

// Hard cap on stored JSON — stays under express.json()'s 100 KB body limit.
const MAX_BYTES = 90 * 1024;

export const slugParamSchema = z.object({
  slug: z.enum(EDITABLE_PAGES, { message: "Unknown page" }),
});

const contentSchema = z
  .record(z.string(), z.unknown())
  .refine((v) => JSON.stringify(v).length <= MAX_BYTES, {
    message: "Page content is too large (max 90 KB)",
  });

export const saveDraftSchema = z.object({ content: contentSchema }).strict();

// Publish may carry the latest editor state so "Publish" works in one click.
export const publishSchema = z.object({ content: contentSchema.optional() }).strict();
