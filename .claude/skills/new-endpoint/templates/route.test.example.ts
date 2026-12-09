import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

beforeEach(async () => {
  await prisma.enrollment.deleteMany();
  await prisma.classroom.deleteMany();
});

describe("Resource API (/api/<resources>)", () => {
  it("returns 400 when required fields are empty", async () => {
    const res = await request(app).post("/api/classes").send({ name: "" });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/empty|required/i);
    expect(await prisma.classroom.count()).toBe(0);
  });
});
