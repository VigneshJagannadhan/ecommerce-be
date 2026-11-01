import type { RequestHandler } from "express";
import { AppError } from "../lib/errors.js";
import { verifyToken } from "../lib/jwt.js";

declare module "express-serve-static-core" {
  interface Request {
    user?: { id: string; role: string };
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new AppError(401, "Missing or invalid Authorization header"));
  }
  try {
    const payload = verifyToken(header.slice(7));
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(new AppError(401, "Invalid or expired token"));
  }
};
