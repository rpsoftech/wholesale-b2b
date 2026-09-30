import { z } from "zod";

const url = z.string().trim().url().max(1000);
const optText = (max) => z.string().trim().max(max).nullable().optional();

export const idParamSchema = z.object({ id: z.string().min(1) });
export const masterParamSchema = z.object({
  type: z.enum(["purities", "metal-colors", "stone-types", "occasions"]),
});

export const categoryCreateSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    description: optText(500),
    imageUrl: url.nullable().optional(),
    sortOrder: z.number().int().min(0).max(9999).optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export const categoryUpdateSchema = categoryCreateSchema
  .partial()
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: "Nothing to update" });

export const collectionCreateSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    description: optText(500),
    imageUrl: url.nullable().optional(),
    bannerImage: url.nullable().optional(),
    sortOrder: z.number().int().min(0).max(9999).optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export const collectionUpdateSchema = collectionCreateSchema
  .partial()
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: "Nothing to update" });

export const masterCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(40),
    hexCode: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
    imageUrl: url.nullable().optional(), // stone types & occasions only
    sortOrder: z.number().int().min(0).max(9999).optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export const masterUpdateSchema = masterCreateSchema
  .partial()
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: "Nothing to update" });
