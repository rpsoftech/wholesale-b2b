import prisma from "../config/prismaClient";

export async function authMiddleware(request, response, next) {
  try {
    if (!request.session || !request.session.userId) {
      //check if the session exists and contains userId
      return response.status(401).json({ message: "User not authenticated" });
    }

    //verify the usesr exist in the database

    const user =
      (await prisma.customer.findUnique({
        where: { id: request.session.userId },
      })) ||
      (await prisma.retailer.findUnique({
        where: { id: request.session.userId },
      })) ||
      (await prisma.admin.findUnique({
        where: { id: request.session.userId },
      }));

    if (!user) {
      return response.status(401).json({ message: "User not authenticated" });
    }

    //attach user info to the request object (optional)
    request.user = user;

    //pass control to the next middleware or route handler
    next();
  } catch (error) {
    console.log("Error in authMiddleware middleware:", error);
    return response.status(500).json({ message: "Internal server error" });
  }
}

export function authorizeRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    next();
  };
}
