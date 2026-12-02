import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

beforeEach(async () => {
  await prisma.enrollment.deleteMany();
  await prisma.classroom.deleteMany();
});

describe("US-03: Student Enrollment API (/api/classes/join)", () => {
  it("AC1: creates a pending enrollment record in DB for a valid 6-char code", async () => {
    const cls = await prisma.classroom.create({
      data: {
        name: "Hóa học 11",
        code: "CHM11A",
        subject: "Hóa học",
        grade: "Lớp 11",
      },
    });

    const res = await request(app)
      .post("/api/classes/join")
      .send({ code: "chm11a", studentName: "Nguyễn Minh Anh" });

    expect(res.status).toBe(201);
    expect(res.body.enrollment).toMatchObject({
      classroomId: cls.id,
      studentName: "Nguyễn Minh Anh",
      status: "pending",
    });
    expect(await prisma.enrollment.count({ where: { classroomId: cls.id } })).toBe(1);
  });

  it("AC2: returns 404 'Class code does not exist' when code is not found", async () => {
    const res = await request(app)
      .post("/api/classes/join")
      .send({ code: "NOPE99", studentName: "Trần Lan" });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Class code does not exist" });
    expect(await prisma.enrollment.count()).toBe(0);
  });

  it("returns 409 when the same student joins the same classroom twice", async () => {
    const cls = await prisma.classroom.create({
      data: {
        name: "Tin học đại cương",
        code: "CS101A",
        subject: "Tin học",
        grade: "Đại học",
      },
    });

    await request(app)
      .post("/api/classes/join")
      .send({ code: cls.code, studentName: "Lê Hoàng" });

    const dupRes = await request(app)
      .post("/api/classes/join")
      .send({ code: cls.code, studentName: "Lê Hoàng" });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error).toMatch(/already enrolled/i);
    expect(await prisma.enrollment.count({ where: { classroomId: cls.id } })).toBe(1);
  });

  it("returns 400 when class code is not 6 alphanumeric characters", async () => {
    const res = await request(app)
      .post("/api/classes/join")
      .send({ code: "AB1", studentName: "Phạm Hùng" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/6 alphanumeric/i);
  });
});
