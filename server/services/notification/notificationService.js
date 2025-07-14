import prisma from "../../config/prismaClient.js";

const notificationService = {
  async getAllNotification() {
    try {
      const notifications = await prisma.notification.findMany({
        where: { isDeleted: false },
        orderBy: { createdAt: "desc" },
        take: 30,
      });

      return notifications;
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },
};

export default notificationService;
