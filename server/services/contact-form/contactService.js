import prisma from "../../config/prismaClient.js";

export const contactSupport = {
  async submitContactForm({ name, email, phone, subject, message }) {
    return await prisma.contactMessage.create({
      data: { name, email, phone, subject, message },
    });
  },

  async getAllMessages() {
    return await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });
  },

  async getMessageById(id) {
    return await prisma.contactMessage.findUnique({
      where: { id },
    });
  },

  async updateMessageStatus(id, status) {
    return await prisma.contactMessage.update({
      where: { id },
      data: { status },
    });
  },

  async deleteMessage(id) {
    return await prisma.contactMessage.delete({
      where: { id },
    });
  },
};
