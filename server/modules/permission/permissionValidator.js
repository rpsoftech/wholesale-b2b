import { z } from "zod";

export const createRoleSchema = z.object({
  name: z
    .string()
    .min(2, "Role name must be at least 2 chars")
    .max(50)
    .regex(/^[A-Z][A-Z0-9_]*$/, "Use UPPER_SNAKE_CASE (e.g. SALES_MANAGER)"),
  description: z.string().max(500).optional(),
  permissionIds: z.array(z.string().uuid()).optional().default([]),
});

export const updateRoleSchema = z.object({
  name: z
    .string()
    .min(2)
    .max(50)
    .regex(/^[A-Z][A-Z0-9_]*$/)
    .optional(),
  description: z.string().max(500).nullable().optional(),
});

export const setRolePermissionsSchema = z.object({
  permissionIds: z.array(z.string().uuid()).min(0),
});

export const listRolesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
});

export const idParamSchema = z.object({
  id: z.string().uuid("Invalid id"),
});
