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

describe("US-07: Export Class Roster CSV (GET /api/classes/:id/enrollments/export)", () => {
  it("exports UTF-8 BOM CSV with headers and enrolled students for owner (200)", async () => {
    const cls = await prisma.classroom.create({
      data: {
        name: "Toán 12",
        code: "EXP101",
        subject: "Toán học",
        grade: "Lớp 12",
        ownerId: "teacher-a",
      },
    });
    await prisma.enrollment.createMany({
      data: [
        { classroomId: cls.id, studentName: "Nguyễn Minh Anh", status: "accepted" },
        { classroomId: cls.id, studentName: "Trần, Bảo", status: "pending" },
      ],
    });

    const res = await request(app)
      .get(`/api/classes/${cls.id}/enrollments/export`)
      .set("X-Teacher-Id", "teacher-a");

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/text\/csv/i);
    expect(res.headers["content-disposition"]).toContain('filename="roster-EXP101.csv"');
    expect(res.text.startsWith("\uFEFFClassCode,StudentName,Status,JoinedAt")).toBe(true);
    expect(res.text).toContain("Nguyễn Minh Anh");
    expect(res.text).toContain('"Trần, Bảo"');
  });

  it("neutralizes Excel CSV formula injection prefixes (=, +, -, @)", () => {
    expect(escapeCsvCell("=SUM(A1:A10)")).toBe("'=SUM(A1:A10)");
    expect(escapeCsvCell("+cmd|' /C calc'!A0")).toBe("'+cmd|' /C calc'!A0");
    expect(escapeCsvCell("Nguyễn, An")).toBe('"Nguyễn, An"');
  });

  it("returns 403 when non-owner teacher B attempts to export teacher A's roster", async () => {
    const cls = await prisma.classroom.create({
      data: {
        name: "Lớp riêng",
        code: "PRV202",
        subject: "Vật lý",
        grade: "Lớp 11",
        ownerId: "teacher-a",
      },
    });

    const res = await request(app)
      .get(`/api/classes/${cls.id}/enrollments/export`)
      .set("X-Teacher-Id", "teacher-b");

    expect(res.status).toBe(403);
  });

  it("returns 404 for unknown classroom and 400 for non-positive ID", async () => {
    const notFound = await request(app).get("/api/classes/999999/enrollments/export");
    expect(notFound.status).toBe(404);

    const invalid = await request(app).get("/api/classes/-1/enrollments/export");
    expect(invalid.status).toBe(400);
  });
});
