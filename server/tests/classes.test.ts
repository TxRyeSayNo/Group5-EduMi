import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

beforeEach(async () => {
  await prisma.enrollment.deleteMany();
  await prisma.classroom.deleteMany();
});

describe("US-01: Classroom CRUD API (/api/classes)", () => {
  it("AC1: creates a classroom with auto-generated 6-char code and returns 201", async () => {
    const res = await request(app).post("/api/classes").send({
      name: "Toán cao cấp K12",
      subject: "Toán học",
      grade: "Lớp 12",
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      name: "Toán cao cấp K12",
      subject: "Toán học",
      grade: "Lớp 12",
      code: expect.stringMatching(/^[A-Z0-9]{6}$/),
    });
    expect(await prisma.classroom.count()).toBe(1);
  });

  it("AC2: returns 400 and saves nothing when class name is empty", async () => {
    const res = await request(app).post("/api/classes").send({
      name: "   ",
      subject: "Toán học",
      grade: "Lớp 10",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/empty|required/i);
    expect(await prisma.classroom.count()).toBe(0);
  });

  it("AC3: updates an existing classroom and persists changes in DB", async () => {
    const created = await prisma.classroom.create({
      data: {
        name: "Tiếng Anh Cơ Bản",
        code: "ENG101",
        subject: "Tiếng Anh",
        grade: "Lớp 10",
      },
    });

    const res = await request(app)
      .put(`/api/classes/${created.id}`)
      .send({ name: "Tiếng Anh Nâng Cao", schedule: "Thứ 3, 5 (18:00)" });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: created.id,
      name: "Tiếng Anh Nâng Cao",
      schedule: "Thứ 3, 5 (18:00)",
    });

    const inDb = await prisma.classroom.findUnique({ where: { id: created.id } });
    expect(inDb?.name).toBe("Tiếng Anh Nâng Cao");
  });

  it("AC4: deletes an existing classroom and subsequent GET returns 404", async () => {
    const created = await prisma.classroom.create({
      data: {
        name: "Vật lý Chuyên sâu",
        code: "PHY202",
        subject: "Vật lý",
        grade: "Lớp 11",
      },
    });

    const delRes = await request(app).delete(`/api/classes/${created.id}`);
    expect(delRes.status).toBe(204);
    expect(await prisma.classroom.count()).toBe(0);

    const getRes = await request(app).get(`/api/classes/${created.id}`);
    expect(getRes.status).toBe(404);
    expect(getRes.body).toEqual({ error: "Classroom not found" });
  });
});

describe("US-04: Search & Filter API (GET /api/classes)", () => {
  beforeEach(async () => {
    await prisma.classroom.createMany({
      data: [
        { name: "AI Engineering 101", code: "AI1001", subject: "Tin học", grade: "Đại học" },
        { name: "Ôn thi Toán 12", code: "MAT120", subject: "Toán học", grade: "Lớp 12" },
        { name: "IELTS Writing AI Prep", code: "ENG303", subject: "Tiếng Anh", grade: "Lớp 11" },
      ],
    });
  });

  it("AC1: filters classrooms case-insensitively with ?q=", async () => {
    const res = await request(app).get("/api/classes?q=ai");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    const names = (res.body as Array<{ name: string }>).map((c) => c.name);
    expect(names).toContain("AI Engineering 101");
    expect(names).toContain("IELTS Writing AI Prep");
  });

  it("filters classrooms by exact ?subject= and treats empty query as no filter", async () => {
    const subRes = await request(app).get(
      `/api/classes?subject=${encodeURIComponent("Toán học")}`
    );
    expect(subRes.status).toBe(200);
    expect(subRes.body).toHaveLength(1);
    expect(subRes.body[0].name).toBe("Ôn thi Toán 12");

    const allRes = await request(app).get("/api/classes?q=&subject=all");
    expect(allRes.status).toBe(200);
    expect(allRes.body).toHaveLength(3);
  });

  it("AC2: returns empty array when no classroom matches ?q=", async () => {
    const res = await request(app).get("/api/classes?q=zzz-no-match-999");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});
