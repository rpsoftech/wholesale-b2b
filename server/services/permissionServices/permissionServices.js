import prisma from "../../config/prismaClient.js";

export const PermissionService = {
  async createPermission(name, label, module) {
    return await prisma.permission.create({
      data: { name, label, module },
    });
  },

  async getAllPermissions() {
    return await prisma.permission.findMany();
  },

  async assignExtraPermissions(adminId, permissionIds = []) {
    try {
      return prisma.admin.update({
        where: { id: adminId },
        data: {
          extraPermissions: {
            connect: permissionIds.map((id) => ({ id })),
          },
        },
        include: { extraPermissions: true },
      });
    } catch (error) {
      console.log(error);
      throw new Error(
        "Something went wrong while assign permission",
        error.message
      );
    }
  },

  async unassignExtraPermissions(adminId, permissionIds = []) {
    return prisma.admin.update({
      where: { id: adminId },
      data: {
        extraPermissions: {
          disconnect: permissionIds.map((id) => ({ id })),
        },
      },
      include: { extraPermissions: true },
    });
  },
  async fetchAdminPermissions(adminId) {
    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
        extraPermissions: true,
      },
    });

    const rolePermissions = admin.role.permissions.map((rp) => rp.permission);
    const extraPermissions = admin.extraPermissions;

    const combined = [
      ...rolePermissions,
      ...extraPermissions.filter(
        (ep) => !rolePermissions.some((rp) => rp.id === ep.id)
      ),
    ];

    return combined;
  },
};
