import type { RequestHandler } from "express";

export const isAdmin: RequestHandler = async (req: any, res, next) => {
  try {
    // Check for admin session
    if (req.session?.adminAuth?.isAdmin) {
      return next();
    }

    return res.status(401).json({ message: "Admin authentication required" });
  } catch (error) {
    console.error("Admin auth error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};