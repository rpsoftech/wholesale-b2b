import prisma from "../../config/prismaClient.js";
import { paginate } from "../../utils/pagination.js";
import { generateNoteSlug } from "../../utils/ReturnOrNotegenerateSlug.js";

const noteService = {
  async getNote(query) {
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
    const totalCount = await prisma.note.count({
      where: whereFilter,
    });

    const { page, limit, skip, totalPages, currentPage } = paginate(
      query,
      totalCount
    );
    const result = await prisma.note.findMany({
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
        message: "Note not found",
      };
    }
    return {
      result,
      pagination: { page, limit, skip, totalPages, currentPage },
    };
  },

  async getNoteById(id) {
    if (!id) {
      throw {
        status: 400,
        message: "Id is required",
      };
    }
    const note = await prisma.note.findUnique({
      where: { id },
    });
    if (!note) {
      throw {
        status: 404,
        message: "Note not found",
      };
    }
    return {
      success: true,
      status: 200,
      data: note,
    };
  },

  async createNote({ title, content }) {
    if (!title) {
      throw {
        message: "Please provide all the required fields",
      };
    }

    const formattedTitle = title.trim();

    const slug = await generateNoteSlug(title);

    // const existing = await prisma.note.findUnique({
    //   where: { noteSlug: slug },
    // });
    // if (existing) {
    //   throw {
    //     status: 409,
    //     message: "Note already exist",
    //   };
    // }
    const result = await prisma.note.create({
      data: {
        title: formattedTitle,
        content,
        noteSlug: slug,
      },
    });
    return result;
  },

  async updateNote({ id, title, content }) {
    if (!id || !title) {
      throw {
        message: "Please provide all the required fields",
      };
    }

    const formattedTitle = title.trim();

    const existing = await prisma.note.findUnique({
      where: { id },
    });
    if (!existing) {
      throw {
        message: "Note not exist",
      };
    }

    let slug = existing.noteSlug;
    if (title !== existing.title) {
      slug = await generateNoteSlug(title);
    }

    const result = await prisma.note.update({
      where: { id },
      data: {
        title: formattedTitle,
        content,
        noteSlug: slug,
      },
    });

    return result;
  },

  async deleteNote(id) {
    if (!id) {
      throw {
        message: "Please provide all the required fields",
      };
    }
    const existing = await prisma.note.findUnique({
      where: { id },
    });
    if (!existing) {
      throw {
        message: "Note not exist",
      };
    }
    const result = await prisma.note.delete({
      where: { id },
    });

    return result;
  },

  async toggleNote(id) {
    if (!id) {
      throw {
        message: "Please provide all the required fields",
      };
    }
    const existing = await prisma.note.findUnique({
      where: { id },
    });
    if (!existing) {
      throw {
        message: "Note not exist",
      };
    }
    const result = await prisma.note.update({
      where: { id },
      data: { isActive: !existing.isActive },
    });

    return result;
  },
};

export default noteService;
