import prisma from "../../config/prismaClient.js";

const announcementBannerService = {
  async getAnnouncementBanner() {
    try {
      // Since there's only one announcement banner, get the first one
      let banner = await prisma.announcementBanner.findFirst();

      // If no banner exists, create a default one
      if (!banner) {
        banner = await prisma.announcementBanner.create({
          data: {
            imageDesktopUrl: "",
            imageMobileUrl: "",
            redirectUrl: "",
            title: "",
            content: "",
            isActive: false,
          },
        });
      }

      return banner;
    } catch (error) {
      throw error;
    }
  },

  async getPublicAnnouncementBanner() {
    try {
      const banner = await prisma.announcementBanner.findFirst({
        where: { isActive: true },
      });

      return banner || null;
    } catch (error) {
      throw error;
    }
  },

  async updateAnnouncementBanner({
    imageDesktopUrl,
    imageMobileUrl,
    redirectUrl,
    title,
    content,
  }) {
    try {
      // Get the existing banner
      let existingBanner = await prisma.announcementBanner.findFirst();

      // If no banner exists, create one
      if (!existingBanner) {
        return await prisma.announcementBanner.create({
          data: {
            imageDesktopUrl: imageDesktopUrl || "",
            imageMobileUrl: imageMobileUrl || "",
            redirectUrl: redirectUrl || "",
            title: title || "",
            content: content || "",
            isActive: false,
          },
        });
      }

      // Update the existing banner
      return await prisma.announcementBanner.update({
        where: { id: existingBanner.id },
        data: {
          imageDesktopUrl: imageDesktopUrl !== undefined ? imageDesktopUrl : existingBanner.imageDesktopUrl,
          imageMobileUrl: imageMobileUrl !== undefined ? imageMobileUrl : existingBanner.imageMobileUrl,
          redirectUrl: redirectUrl !== undefined ? redirectUrl : existingBanner.redirectUrl,
          title: title !== undefined ? title : existingBanner.title,
          content: content !== undefined ? content : existingBanner.content,
        },
      });
    } catch (error) {
      throw error;
    }
  },

  async toggleAnnouncementBanner() {
    try {
      // Get the existing banner
      let existingBanner = await prisma.announcementBanner.findFirst();

      // If no banner exists, create one with active true
      if (!existingBanner) {
        return await prisma.announcementBanner.create({
          data: {
            imageDesktopUrl: "",
            imageMobileUrl: "",
            redirectUrl: "",
            title: "",
            content: "",
            isActive: true,
          },
        });
      }

      // Toggle the active status
      return await prisma.announcementBanner.update({
        where: { id: existingBanner.id },
        data: {
          isActive: !existingBanner.isActive,
        },
      });
    } catch (error) {
      throw error;
    }
  },
};

export default announcementBannerService;