import { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../../lib/errors.js";
import { signToken } from "../../lib/jwt.js";
import { DUMMY_HASH, hashPassword, verifyPassword } from "../../lib/password.js";
import { prisma } from "../../lib/prisma.js";
import { toPublicUser } from "../users/user.dto.js";
import type { LoginInput, RegisterInput } from "./auth.schema.js";

export async function register(input: RegisterInput) {
  const passwordHash = await hashPassword(input.password);
  try {
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone,
        passwordHash,
      },
    });
    return { user: toPublicUser(user), token: signToken({ sub: user.id, role: user.role }) };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new AppError(409, "Email already registered", "EMAIL_TAKEN");
    }
    throw err;
  }
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const valid = await verifyPassword(input.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) {
    throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }
  return { user: toPublicUser(user), token: signToken({ sub: user.id, role: user.role }) };
}
