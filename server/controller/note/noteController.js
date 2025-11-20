import noteService from "../../services/note/noteService.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";

const noteController = {
  async getNote(request, response) {
    try {
      const result = await noteService.getNote(request.query);
      return response.status(200).json({
        message: "Note fetched successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in getting note: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async getNoteById(request, response) {
    const { id } = request.params;
    try {
      const result = await noteService.getNoteById(id);
      return response.status(200).json({
        message: "Note fetched successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in getting note: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async createNote(request, response) {
    const { title, content } = request.body;
    try {
      const result = await noteService.createNote({
        title,
        content,
      });
      return response.status(200).json({
        message: "Note created successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in creating note: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async updateNote(request, response) {
    const { id } = request.params;
    const { title, content } = request.body;
    try {
      const result = await noteService.updateNote({
        id,
        title,
        content,
      });
      return response.status(200).json({
        message: "Note updated successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in updating note: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async deleteNote(request, response) {
    const { id } = request.params;
    try {
      const result = await noteService.deleteNote(id);
      return response.status(200).json({
        message: "Note deleted successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in deleting note: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async toggleNote(request, response) {
    const { id } = request.params;
    try {
      const result = await noteService.toggleNote(id);
      return response.status(200).json({
        message: "Note status updated successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in updating note status: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },
};

export default noteController;