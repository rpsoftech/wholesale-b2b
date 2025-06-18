import bcrypt from "bcryptjs";
import prisma from "../../config/prismaClient.js";
import { paginate } from "../../utils/pagination.js";

const adminService = {
  async adminRegisteration(data) {
    const { name, email, password, roleId } = data;

    if (!name || !email || !password) {
      throw { status: 400, message: "Provide all the required fields" };
    }

    try {
      const existingAdmin = await prisma.admin.findFirst({
        where: {
          email,
        },
      });

      if (existingAdmin) {
        throw { status: 409, message: "Admin already exists" };
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newAdmin = await prisma.admin.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: {
            connect: {
              id: roleId,
            },
          },
        },
      });

      return newAdmin;
    } catch (error) {
      console.error("Error in adminRegisteration:", error);
      if (error.code === "P2002") {
        throw { status: 409, message: "Email already in use" }; // Prisma unique constraint error
      }
      throw { status: 500, message: "Database error" };
    }
  },

  async fetchStaff(query) {
    try {
      const { search } = query;
      let whereFilter = {
        role: {
          NOT: {
            name: {
              equals: "admin",
            },
          },
        },
      };

      if (search !== null && search !== undefined && search !== "") {
        whereFilter = {
          ...whereFilter,
          OR: [{ purityLabel: { contains: search, mode: "insensitive" } }],
        };
      }

      const totalCount = await prisma.admin.count({
        where: { ...whereFilter },
      });
      const { page, limit, skip, totalPages, currentPage } = paginate(
        query,
        totalCount
      );

      const staff = await prisma.admin.findMany({
        where: whereFilter,
        select: {
          id: true,
          name: true,
          email: true,
          role: {
            select: {
              id: true,
              name: true,
            },
          },
          extraPermissions: true,
          isActive: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      });

      return {
        staff,
        pagination: { page, limit, totalCount, totalPages, currentPage },
      };
    } catch (error) {
      console.error("Error in fetchStaff:", error);
      throw { status: 500, message: "Error fetching staff" };
    }
  },
  async fetchStaffById(id) {
    try {
      if (!id) {
        throw { status: 400, message: "Staff ID is required" };
      }

      const staff = await prisma.admin.findUnique({
        where: {
          id: id,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: {
            select: {
              id: true,
              name: true,
            },
          },
          extraPermissions: true,
          isActive: true,
          createdAt: true,
        },
      });

      if (!staff) {
        throw { status: 404, message: "Staff not found" };
      }

      return staff;
    } catch (error) {
      console.error("Error in fetchStaffById:", error);
      throw { status: 500, message: "Error fetching staff" };
    }
  },

  //update admin staff..................
  async updateAdminStaff(data) {
    const { id, name, email, role, isActive, extraPermissions, password } =
      data;

    if (!id || !name || !email) {
      throw { status: 400, message: "Provide all the required fields" };
    }

    try {
      const existingAdmin = await prisma.admin.findUnique({
        where: {
          id,
        },
      });

      if (!existingAdmin) {
        throw { status: 404, message: "Admin not found" };
      }

      const updateData = {};

      if (name) updateData.name = name;
      if (email) updateData.email = email;
      if (role) {
        updateData.role = {
          connect: {
            id: role,
          },
        };
      }

      if (extraPermissions) {
        updateData.extraPermissions = {
          set: extraPermissions.map((permissionId) => ({
            id: permissionId,
          })),
        };
      }
      if (password) {
        const hashedPassword = await bcrypt.hash(password, 10);
        updateData.password = hashedPassword;
      }

      console.log("update=", updateData);
      const updatedAdmin = await prisma.admin.update({
        where: {
          id,
        },
        data: updateData,
      });

      return updatedAdmin;
    } catch (error) {
      console.error("Error in updateAdminStaff:", error);
      throw { status: 500, message: "Error updating admin staff" };
    }
  },

  async adminLoginFunction(data, session) {
    const { email, password } = data;

    if (!email || !password) {
      throw { statusCode: 400, message: "Provide all the required fields" };
    }

    try {
      const existingAdmin = await prisma.admin.findFirst({
        where: {
          email,
        },
        include: {
          role: {
            include: {
              permissions: true,
            },
          },
          extraPermissions: true,
        },
      });
      console.log("existingAdmin==", existingAdmin);
      if (!existingAdmin) {
        throw { statusCode: 404, message: "Admin not found" };
      }

      if (existingAdmin.isActive === false) {
        throw new Error(
          "Your account is currently inactive. Please contact support for verification."
        );
      }

      const isPasswordCorrect = await bcrypt.compare(
        password,
        existingAdmin.password
      );

      if (!isPasswordCorrect) {
        throw { statusCode: 401, message: "Invalid credential" };
      }

      if (!session) {
        console.log("Session not initialized");
        throw { statusCode: 500, message: "Session not initialized" };
      }

      const rolePermissions = existingAdmin?.role?.permissions?.map(
        (rp) => rp.permission
      );
      const extraPermissions = existingAdmin.extraPermissions;
      const permissions = [
        ...(rolePermissions?.filter((p) => p) || []),
        ...(extraPermissions?.filter(
          (ep) =>
            ep && !(rolePermissions || [])?.some((rp) => rp?.id === ep?.id)
        ) || []),
      ];

      session.admin = {
        id: existingAdmin.id,
        email: existingAdmin.email,
        phone: existingAdmin.phone,
        name: existingAdmin.name,
        role: existingAdmin?.role?.name,
        status: existingAdmin.isActive,
        permissions,
      };

      return {
        message: "Admin login successfully",
        data: {
          id: existingAdmin.id,
          email: existingAdmin.email,
          phone: existingAdmin.phone,
          name: existingAdmin.name,
          role: existingAdmin?.role?.name,
          status: existingAdmin.isActive,
          permissions,
        },
      };
    } catch (error) {
      console.error("Error in adminLoginFunction:", error);
      throw new Error("Something went wrong while login " + error.message);
    }
  },

  async checkAdminSession(adminId) {
    try {
      if (!adminId) {
        throw {
          message: "User is not authenticated",
          isAuthenticated: false,
        };
      }

      const admin = await prisma.admin.findFirst({
        where: {
          id: adminId,
        },
        include: {
          role: {
            include: {
              permissions: true,
            },
          },
          extraPermissions: true,
        },
      });

      if (!admin) {
        throw {
          message: "User not found",
          isAuthenticated: false,
        };
      }

      const rolePermissions = admin?.role?.permissions?.map(
        (rp) => rp.permission
      );
      const extraPermissions = admin.extraPermissions;
      const permissions = [
        ...(rolePermissions?.filter((p) => p) || []),
        ...(extraPermissions?.filter(
          (ep) =>
            ep && !(rolePermissions || [])?.some((rp) => rp?.id === ep?.id)
        ) || []),
      ];

      return {
        message: "User is authenticated",
        admin: {
          id: admin.id,
          email: admin.email,
          phone: admin.phone,
          name: admin.name,
          role: admin?.role?.name,
          status: admin.isActive,
          permissions,
        },
        isAuthenticated: true,
      };
    } catch (error) {
      console.log("session error = ", error);
      throw new Error(
        "Something went wrong while checking session ",
        error.message
      );
    }
  },

  async isActiveUserService(id) {
    try {
      if (!id) {
        throw { status: 400, message: "User ID is required" };
      }

      const user = await prisma.admin.findUnique({
        where: {
          id,
        },
      });

      if (!user) {
        throw { status: 404, message: "User not found" };
      }

      const newIsActive = !user.isActive;

      const updatedUser = await prisma.admin.update({
        where: { id },
        data: { isActive: newIsActive },
      });

      return {
        message: `User ${newIsActive ? "activated" : "deactivated"} successfully`,
        data: updatedUser,
      };
    } catch (error) {
      console.error("Error in isActiveUserService:", error);
      throw {
        status: error.status || 500,
        message: error.message || "Error updating user status",
      };
    }
  },
};

export default adminService;
