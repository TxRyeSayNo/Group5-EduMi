import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

beforeEach(async () => {
  await prisma.enrollment.deleteMany();
  await prisma.classroom.deleteMany();
});

describe("US-02: View Classroom details & roster (GET /api/classes/:id)", () => {
  it("AC1: returns 200 with full classroom metadata, studentCount, and enrollments roster", async () => {
    const cls = await prisma.classroom.create({
      data: {
        name: "Giải tích 1 - K68",
        code: "CAL101",
        subject: "Toán học",
        grade: "Đại học",
        schedule: "Thứ 2, 5 (14:00 - 16:00)",
        teacherName: "TS. Trần Văn Bình",
        description: "Lớp ôn tập Giải tích đại cương",
      },
    });

    await prisma.enrollment.createMany({
      data: [
        { classroomId: cls.id, studentName: "Nguyễn An", status: "accepted" },
        { classroomId: cls.id, studentName: "Lê Minh Châu", status: "pending" },
      ],
    });

    const res = await request(app).get(`/api/classes/${cls.id}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: cls.id,
      name: "Giải tích 1 - K68",
      code: "CAL101",
      subject: "Toán học",
      grade: "Đại học",
      teacherName: "TS. Trần Văn Bình",
      studentCount: 2,
    });
    expect(Array.isArray(res.body.enrollments)).toBe(true);
    expect(res.body.enrollments).toHaveLength(2);
    const studentNames = (res.body.enrollments as Array<{ studentName: string }>).map(
      (e) => e.studentName
    );
    expect(studentNames).toContain("Nguyễn An");
    expect(studentNames).toContain("Lê Minh Châu");
  });

  it("AC1 (empty roster): returns studentCount 0 and empty enrollments array", async () => {
    const cls = await prisma.classroom.create({
      data: {
        name: "Văn học hiện đại",
        code: "LIT202",
        subject: "Ngữ văn",
        grade: "Lớp 11",
      },
    });

    const res = await request(app).get(`/api/classes/${cls.id}`);

    expect(res.status).toBe(200);
    expect(res.body.studentCount).toBe(0);
    expect(res.body.enrollments).toEqual([]);
  });

  it("AC2: returns 404 with 'Classroom not found' for a non-existent ID", async () => {
    const res = await request(app).get("/api/classes/999999");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Classroom not found" });
  });

  it("returns 400 for an invalid non-numeric classroom ID", async () => {
    const res = await request(app).get("/api/classes/not-a-number");

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/invalid/i);
  });
});
