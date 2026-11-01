import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

process.env.DATABASE_URL = "postgresql://test:test@localhost/test";
process.env.JWT_SECRET = "test-secret-test-secret-test-secret-123";

const db = vi.hoisted(() => ({
  user: { create: vi.fn(), findUnique: vi.fn() },
}));
vi.mock("../src/lib/prisma.js", () => ({ prisma: db }));

const { app } = await import("../src/app.js");
const { hashPassword } = await import("../src/lib/password.js");
const { Prisma } = await import("../src/generated/prisma/client.js");

const baseUser = {
  id: "u1",
  name: "Jane",
  email: "jane@example.com",
  phone: null,
  role: "CUSTOMER",
  createdAt: new Date(),
  updatedAt: new Date(),
};

beforeEach(() => vi.resetAllMocks());

describe("POST /api/auth/register", () => {
  it("creates a user and never returns the password hash", async () => {
    db.user.create.mockImplementation(async ({ data }) => ({ ...baseUser, ...data }));
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Jane", email: "Jane@Example.com", password: "password123" });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTypeOf("string");
    expect(res.body.user.email).toBe("jane@example.com");
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(db.user.create.mock.calls[0]![0].data.passwordHash).not.toBe("password123");
  });

  it("rejects invalid input", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "", email: "nope", password: "short" });
    expect(res.status).toBe(400);
    expect(res.body.error.details).toHaveProperty("email");
    expect(res.body.error.details).toHaveProperty("password");
  });

  it("returns 409 for a duplicate email", async () => {
    db.user.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("dup", { code: "P2002", clientVersion: "7" }),
    );
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Jane", email: "jane@example.com", password: "password123" });
    expect(res.status).toBe(409);
  });
});

describe("POST /api/auth/login", () => {
  it("logs in with correct credentials", async () => {
    db.user.findUnique.mockResolvedValue({
      ...baseUser,
      passwordHash: await hashPassword("password123"),
    });
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "jane@example.com", password: "password123" });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTypeOf("string");
  });

  it("gives the same 401 for wrong password and unknown email", async () => {
    db.user.findUnique.mockResolvedValueOnce({
      ...baseUser,
      passwordHash: await hashPassword("password123"),
    });
    const wrongPw = await request(app)
      .post("/api/auth/login")
      .send({ email: "jane@example.com", password: "wrong-password" });
    db.user.findUnique.mockResolvedValueOnce(null);
    const unknown = await request(app)
      .post("/api/auth/login")
      .send({ email: "ghost@example.com", password: "password123" });
    expect(wrongPw.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrongPw.body).toEqual(unknown.body);
  });
});

describe("GET /api/users/me", () => {
  it("requires a token", async () => {
    expect((await request(app).get("/api/users/me")).status).toBe(401);
  });

  it("returns the current user with a valid token", async () => {
    db.user.create.mockImplementation(async ({ data }) => ({ ...baseUser, ...data }));
    const reg = await request(app)
      .post("/api/auth/register")
      .send({ name: "Jane", email: "jane@example.com", password: "password123" });
    db.user.findUnique.mockResolvedValue({ ...baseUser, passwordHash: "x" });
    const res = await request(app)
      .get("/api/users/me")
      .set("Authorization", `Bearer ${reg.body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.passwordHash).toBeUndefined();
  });
});
