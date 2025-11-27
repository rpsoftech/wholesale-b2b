import prisma from "../../config/prismaClient.js";
import { paginate } from "../../utils/pagination.js";
import { generateReturnPolicySlug } from "../../utils/ReturnOrNotegenerateSlug.js";

const returnPolicyService = {
  async getReturnPolicy(query) {
    const { search } = query;
    let whereFilter = {};
    if (search !== undefined && search !== "") {
      whereFilter = {
        OR: [
          {
            title: {
              contains: query.search,
              mode: "insensitive",
            },
          },
        ],
      };
    }
    const totalCount = await prisma.returnPolicy.count({
      where: whereFilter,
    });

    const { page, limit, skip, totalPages, currentPage } = paginate(
      query,
      totalCount
    );
    const result = await prisma.returnPolicy.findMany({
      where: whereFilter,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
    });
    if (!result) {
      return {
        success: false,
        status: 404,
        message: "Return policy not found",
      };
    }
    return {
      result,
      pagination: { page, limit, skip, totalPages, currentPage },
    };
  },

  async getReturnPolicyById(id) {
    if (!id) {
      throw {
        status: 400,
        message: "Id is required",
      };
    }
    const returnPolicy = await prisma.returnPolicy.findUnique({
      where: { id },
    });
    if (!returnPolicy) {
      throw {
        status: 404,
        message: "Return policy not found",
      };
    }
    return {
      success: true,
      status: 200,
      data: returnPolicy,
    };
  },

  async createReturnPolicy({ title, content }) {
    if (!title) {
      throw {
        message: "Please provide all the required fields",
      };
    }

    const formattedTitle = title.trim();

    const slug = await generateReturnPolicySlug(title);

    const result = await prisma.returnPolicy.create({
      data: {
        title: formattedTitle,
        content,
        policySlug: slug,
      },
    });
    return result;
  },

  async updateReturnPolicy({ id, title, content }) {
    if (!id || !title) {
      throw {
        message: "Please provide all the required fields",
      };
    }

    const formattedTitle = title.trim();

    const existing = await prisma.returnPolicy.findUnique({
      where: { id },
    });
    if (!existing) {
      throw {
        message: "Return policy not exist",
      };
    }

    let slug = existing.policySlug;
    if (title !== existing.title) {
      slug = await generateReturnPolicySlug(title);
    }
    
    const result = await prisma.returnPolicy.update({
      where: { id },
      data: {
        title: formattedTitle,
        content,
        policySlug: slug,
      },
    });

    return result;
  },

  async deleteReturnPolicy(id) {
    if (!id) {
      throw {
        message: "Please provide all the required fields",
      };
    }
    const existing = await prisma.returnPolicy.findUnique({
      where: { id },
    });
    if (!existing) {
      throw {
        message: "Return policy not exist",
      };
    }
    const result = await prisma.returnPolicy.delete({
      where: { id },
    });

    return result;
  },

  async toggleReturnPolicy(id) {
    if (!id) {
      throw {
        message: "Please provide all the required fields",
      };
    }
    const existing = await prisma.returnPolicy.findUnique({
      where: { id },
    });
    if (!existing) {
      throw {
        message: "Return policy not exist",
      };
    }
    const result = await prisma.returnPolicy.update({
      where: { id },
      data: { isActive: !existing.isActive },
    });

    return result;
  },
};

export default returnPolicyService;
