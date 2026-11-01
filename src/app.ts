import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { apiLimiter, authLimiter } from "./middleware/rate-limit.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { userRouter } from "./modules/users/user.routes.js";

export const app = express();

// Render (and most hosts) sit behind a proxy; needed so rate limiting sees real client IPs.
app.set("trust proxy", 1);

const allowedOrigins = env.CORS_ORIGIN?.split(",").map((o) => o.trim());

app.use(helmet());
app.use(
  cors({
    // Dev: allow all. Production: only the listed origins (none if unset).
    origin: env.NODE_ENV === "production" ? (allowedOrigins ?? false) : true,
  }),
);
app.use(express.json({ limit: "100kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", apiLimiter);
app.use("/api/auth", authLimiter, authRouter);
app.use("/api/users", userRouter);

app.use(notFound);
app.use(errorHandler);
