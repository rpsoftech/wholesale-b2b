import bcrypt from "bcryptjs";
import prisma from "../../config/prismaClient.js";

const adminService = {
  async adminRegisteration(data) {
    const { name, email, password } = data;

    if (!name || !email || !password) {
      throw { status: 400, message: "Provide all the required fields" };
    }

    try {
      const existingAdmin = await prisma.admin.findFirst({
        where: {
          email,
          role: "ADMIN",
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
          role: "ADMIN",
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
        ...rolePermissions,
        ...extraPermissions.filter(
          (ep) => !rolePermissions.some((rp) => rp.id === ep.id)
        ),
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
        ...rolePermissions,
        ...extraPermissions.filter(
          (ep) => !rolePermissions.some((rp) => rp.id === ep.id)
        ),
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
    const user = await prisma.retailer.findUnique({
      where: {
        id,
      },
    });

    if (!user) {
      throw { status: 404, message: "User not found" };
    }

    const newIsActive = !user.isActive;

    return await prisma.retailer.update({
      where: { id },
      data: { isActive: newIsActive },
    });
  },
};

export default adminService;
