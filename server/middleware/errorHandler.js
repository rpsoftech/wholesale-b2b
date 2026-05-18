import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { handlePrismaError } from "../utils/handlePrismaError.js";

export const errorHandler = (err, _req, res, _next) => {
  // Zod validation errors → 400 with field-level details
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
        code: i.code,
      })),
    });
  }

  // Prisma known errors → mapped status + code
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const mapped = handlePrismaError(err);
    return res.status(mapped.statusCode).json({
      success: false,
      message: mapped.message,
      code: mapped.code,
    });
  }

  // AppError or generic
  const statusCode = err.statusCode || 500;
  const payload = {
    success: false,
    message: err.message || "Something went wrong",
  };
  if (process.env.NODE_ENV !== "production" && statusCode >= 500) {
    payload.stack = err.stack;
  }
  res.status(statusCode).json(payload);
};
