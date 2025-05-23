import { Prisma } from "@prisma/client";
export function handlePrismaError(error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    console.log("error=", error.code);
    switch (error.code) {
      case "P2002":
        return {
          statusCode: 409,
          message: `Duplicate entry: ${error.meta?.target?.join(", ")}`,
          code: "DUPLICATE_ENTRY",
        };

      case "P2025":
        return {
          statusCode: 404,
          message: `Not found: ${error.meta?.target?.join(", ")}`,
          code: "RECORD_NOT_FOUND",
        };
      default:
        return {
          statusCode: 400,
          message: "Database constraint error",
          code: error.code,
        };
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return {
      statusCode: 400,
      message: "Validation error: Invalid input",
      code: "VALIDATION_ERROR",
    };
  }

  return {
    statusCode: 500,
    message: "Unexpected server error",
    code: "INTERNAL_SERVER_ERROR",
  };
}
