import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";
import { escapeCsvCell } from "../src/utils/csv.js";

beforeEach(async () => {
  await prisma.assignment.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.classroom.deleteMany();
});

describe("Lab 08 Bug Hunt – 5 Reproduced Real Bugs (Regression Suite)", () => {
  it("Bug 1: rejects malformed X-Teacher-Id header with 400 instead of falling back to teacher-demo", async () => {
    const cls = await prisma.classroom.create({
      data: {
        name: "Lớp Demo",
        code: "BUG001",
        subject: "Toán học",
        grade: "Lớp 12",
        ownerId: "teacher-demo",
      },
    });

    const res = await request(app)
      .delete(`/api/classes/${cls.id}`)
      .set("X-Teacher-Id", "evil; DROP TABLE Classroom;");

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/X-Teacher-Id/i);
    expect(await prisma.classroom.findUnique({ where: { id: cls.id } })).not.toBeNull();
  });

  it("Bug 2: blocks case-insensitive duplicate enrollment ('Nguyễn An' vs 'nguyễn an') with 409", async () => {
    const cls = await prisma.classroom.create({
      data: {
        name: "Lớp Văn 11",
        code: "BUG002",
        subject: "Ngữ văn",
        grade: "Lớp 11",
      },
    });

    const first = await request(app)
      .post("/api/classes/join")
      .send({ code: "BUG002", studentName: "Nguyễn An" });
    expect(first.status).toBe(201);

    const dup = await request(app)
      .post("/api/classes/join")
      .send({ code: "BUG002", studentName: "nguyễn an" });

    expect(dup.status).toBe(409);
    expect(await prisma.enrollment.count({ where: { classroomId: cls.id } })).toBe(1);
  });

  it("Bug 3: falls back to default teacherName when whitespace-only string is submitted", async () => {
    const res = await request(app).post("/api/classes").send({
      name: "Lớp Vật lý 10",
      subject: "Vật lý",
      grade: "Lớp 10",
      teacherName: "    ",
    });

    expect(res.status).toBe(201);
    expect(res.body.teacherName).toBe("Giáo viên bộ môn");
  });

  it("Bug 4: returns 400 (not 404) for zero, negative, or fractional classroom IDs", async () => {
    const zeroRes = await request(app).get("/api/classes/0");
    expect(zeroRes.status).toBe(400);

    const negRes = await request(app).get("/api/classes/-5");
    expect(negRes.status).toBe(400);

    const floatRes = await request(app).get("/api/classes/1.5");
    expect(floatRes.status).toBe(400);
  });

  it("Bug 5: neutralizes CSV formula injection even when preceded by leading whitespace", () => {
    expect(escapeCsvCell(" =CMD|' /C calc'!A0")).toBe("' =CMD|' /C calc'!A0");
    expect(escapeCsvCell("  +SUM(A1,B1)")).toBe(`"'  +SUM(A1,B1)"`);
  });
});
