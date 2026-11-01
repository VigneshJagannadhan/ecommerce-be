import { Router } from "express";
import { validateBody } from "../../middleware/validate.js";
import * as controller from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.schema.js";

export const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), controller.register);
authRouter.post("/login", validateBody(loginSchema), controller.login);
