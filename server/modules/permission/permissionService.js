import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";
import { PERMISSIONS, ADMIN_ROLE } from "./permissionConstants.js";

// ----------------------------------------------------------------------------
// Permissions
// ----------------------------------------------------------------------------

/**
 * Idempotent seed of canonical permissions.
 * Creates missing rows, updates labels/modules if changed, does not delete extras.
 */
export async function seedPermissions() {
  const existing = await prisma.permission.findMany({
    select: { id: true, name: true, label: true, module: true },
  });
  const byName = new Map(existing.map((p) => [p.name, p]));

  const toCreate = [];
  const toUpdate = [];
  for (const p of PERMISSIONS) {
    const found = byName.get(p.name);
    if (!found) {
      toCreate.push(p);
    } else if (found.label !== p.label || found.module !== p.module) {
      toUpdate.push({ id: found.id, ...p });
    }
  }

  await prisma.$transaction([
    ...(toCreate.length
      ? [prisma.permission.createMany({ data: toCreate, skipDuplicates: true })]
      : []),
    ...toUpdate.map((p) =>
      prisma.permission.update({
        where: { id: p.id },
        data: { label: p.label, module: p.module },
      })
    ),
  ]);

  return {
    total: PERMISSIONS.length,
    created: toCreate.length,
    updated: toUpdate.length,
    unchanged: PERMISSIONS.length - toCreate.length - toUpdate.length,
  };
}

/**
 * Ensure the full-access ADMIN role exists. Called once on boot.
 * Also migrates the legacy "SUPER_ADMIN" role name → "ADMIN" (idempotent).
 */
export async function ensureAdminRole() {
  // One-time migration of the old role name.
  const legacy = await prisma.role.findUnique({
    where: { name: "SUPER_ADMIN" },
  });
  if (legacy) {
    const clash = await prisma.role.findUnique({ where: { name: ADMIN_ROLE } });
    if (!clash) {
      await prisma.role.update({
        where: { id: legacy.id },
        data: { name: ADMIN_ROLE },
      });
    }
  }

  let role = await prisma.role.findUnique({ where: { name: ADMIN_ROLE } });
  if (!role) {
    role = await prisma.role.create({
      data: {
        name: ADMIN_ROLE,
        description: "Full access — bypasses permission checks",
      },
    });
  }
  return role;
}

export async function listPermissions() {
  const rows = await prisma.permission.findMany({
    orderBy: [{ module: "asc" }, { name: "asc" }],
    select: { id: true, name: true, label: true, module: true },
  });

  // Group by module for UI consumption
  const grouped = {};
  for (const p of rows) {
    if (!grouped[p.module]) grouped[p.module] = [];
    grouped[p.module].push(p);
  }
  return { total: rows.length, items: rows, grouped };
}

// ----------------------------------------------------------------------------
// Roles
// ----------------------------------------------------------------------------

function shapeRole(role) {
  return {
    id: role.id,
    name: role.name,
    description: role.description,
    adminCount: role._count?.admins ?? undefined,
    permissions: (role.permissions || []).map((rp) => ({
      id: rp.permission.id,
      name: rp.permission.name,
      label: rp.permission.label,
      module: rp.permission.module,
    })),
    createdAt: role.createdAt,
    updatedAt: role.updatedAt,
  };
}

export async function listRoles({ page, limit, search }) {
  const where = search
    ? { name: { contains: search, mode: "insensitive" } }
    : {};

  const [total, rows] = await Promise.all([
    prisma.role.count({ where }),
    prisma.role.findMany({
      where,
      orderBy: [{ name: "asc" }],
      skip: (page - 1) * limit,
      take: limit,
      include: {
        permissions: { include: { permission: true } },
        _count: { select: { admins: true } },
      },
    }),
  ]);

  return {
    page,
    limit,
    total,
    items: rows.map(shapeRole),
  };
}

export async function getRole(id) {
  const role = await prisma.role.findUnique({
    where: { id },
    include: {
      permissions: { include: { permission: true } },
      _count: { select: { admins: true } },
    },
  });
  if (!role) throw new AppError("Role not found", 404);
  return shapeRole(role);
}

export async function createRole({ name, description, permissionIds }) {
  if (name === ADMIN_ROLE) {
    throw new AppError("Cannot create another ADMIN role", 400);
  }

  // Validate permission IDs exist
  if (permissionIds && permissionIds.length) {
    const found = await prisma.permission.count({
      where: { id: { in: permissionIds } },
    });
    if (found !== permissionIds.length) {
      throw new AppError("One or more permissionIds are invalid", 400);
    }
  }

  const role = await prisma.role.create({
    data: {
      name,
      description,
      permissions: {
        create: (permissionIds || []).map((permissionId) => ({ permissionId })),
      },
    },
    include: {
      permissions: { include: { permission: true } },
      _count: { select: { admins: true } },
    },
  });
  return shapeRole(role);
}

export async function updateRole(id, { name, description }) {
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) throw new AppError("Role not found", 404);
  if (role.name === ADMIN_ROLE) {
    throw new AppError("Cannot modify the ADMIN role", 403);
  }
  if (name === ADMIN_ROLE) {
    throw new AppError("Cannot rename a role to ADMIN", 400);
  }

  const updated = await prisma.role.update({
    where: { id },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(description !== undefined ? { description } : {}),
    },
    include: {
      permissions: { include: { permission: true } },
      _count: { select: { admins: true } },
    },
  });
  return shapeRole(updated);
}

export async function deleteRole(id) {
  const role = await prisma.role.findUnique({
    where: { id },
    include: { _count: { select: { admins: true } } },
  });
  if (!role) throw new AppError("Role not found", 404);
  if (role.name === ADMIN_ROLE) {
    throw new AppError("Cannot delete the ADMIN role", 403);
  }
  if (role._count.admins > 0) {
    throw new AppError(
      `Cannot delete role: ${role._count.admins} admin(s) currently assigned to it`,
      409
    );
  }

  await prisma.role.delete({ where: { id } });
  return { id, deleted: true };
}

/**
 * Replace ALL permissions on a role (set semantics).
 */
export async function setRolePermissions(roleId, permissionIds) {
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) throw new AppError("Role not found", 404);
  if (role.name === ADMIN_ROLE) {
    throw new AppError(
      "The ADMIN role bypasses permissions — no need to assign explicitly",
      400
    );
  }

  if (permissionIds.length) {
    const found = await prisma.permission.count({
      where: { id: { in: permissionIds } },
    });
    if (found !== permissionIds.length) {
      throw new AppError("One or more permissionIds are invalid", 400);
    }
  }

  await prisma.$transaction([
    prisma.rolePermission.deleteMany({ where: { roleId } }),
    ...(permissionIds.length
      ? [
          prisma.rolePermission.createMany({
            data: permissionIds.map((permissionId) => ({
              roleId,
              permissionId,
            })),
            skipDuplicates: true,
          }),
        ]
      : []),
  ]);

  return getRole(roleId);
}
