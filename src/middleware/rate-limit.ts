import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";

const skip = () => env.NODE_ENV === "test";

const tooMany = { error: { message: "Too many requests, please try again later" } };

// Brute-force protection for register and login.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: tooMany,
  skip,
});

// Loose limit for everything else.
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: tooMany,
  skip,
});
