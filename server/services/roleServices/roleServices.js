import { prisma } from "../../config/prismaClient.js";

export const RoleService = {
  async createRole(name, description) {
    try {
      return await prisma.role.create({
        data: {
          name: name.trim().toLowerCase(),
          description: description.trim(),
        },
      });
    } catch (error) {
      throw new Error(
        `Something went wrong while creating role: ${error.message}`
      );
    }
  },

  async getAllRoles() {
    try {
      const findAdmin = await prisma.admin.findFirst({
        where: {
          role: {
            name: "Admin",
          },
        },
      });
      const adminRoleId = findAdmin.roleId;
      return await prisma.role.findMany({
        where: {
          NOT: {
            id: adminRoleId,
          },
        },
        include: { permissions: { include: { permission: true } } },
      });
    } catch (error) {
      throw new Error(`Error fetching roles: ${error.message}`);
    }
  },
  //Get role by id.........................................
  async getRoleById(id) {
    try {
      const findRole = await prisma.role.findUnique({ where: { id } });
      if (!findRole) {
        throw new Error("Role not found");
      }

      return findRole;
    } catch (error) {
      throw new Error(`Something went wrong finding role: ${error.message}`);
    }
  },

  async assignPermissions(roleId, permissionIds) {
    await prisma.rolePermission.deleteMany({ where: { roleId } });

    const newPermissions = permissionIds.map((pid) => ({
      roleId,
      permissionId: pid,
    }));

    return await prisma.rolePermission.createMany({ data: newPermissions });
  },

  //update role ................................................................
  async updateRole(data) {
    const { id, name, description } = data;
    try {
      const findRole = await prisma.role.findUnique({
        where: { id },
      });

      if (!findRole) {
        throw new Error("This role was not found!");
      }

      const roleUpdate = await prisma.role.update({
        where: {
          id,
        },
        data: {
          name,
          description,
        },
      });

      return roleUpdate;
    } catch (error) {
      throw new Error(
        `Something went wrong while updating role: ${error.message}`
      );
    }
  },

  //delete role.................................................................
  async deleteRole(id) {
    try {
      const findRole = await prisma.role.findUnique({
        where: { id },
      });

      if (!findRole) {
        throw new Error("This role was not found!");
      }

      const roleDelete = await prisma.role.delete({
        where: {
          id,
        },
      });

      return roleDelete;
    } catch (error) {
      throw new Error(
        `Something went wrong while deleting role: ${error.message}`
      );
    }
  },
};
