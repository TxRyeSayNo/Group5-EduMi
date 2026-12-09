import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

beforeEach(async () => {
  await prisma.assignment.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.classroom.deleteMany();
});

async function seedClassroom() {
  return prisma.classroom.create({
    data: {
      name: "Toán 12 - Luyện đề",
      code: "MAT991",
      subject: "Toán học",
      grade: "Lớp 12",
    },
  });
}

describe("US-06: Class Assignment Reminders (/api/classes/:id/assignments)", () => {
  it("AC1: creates an assignment for a classroom and persists it in DB (201)", async () => {
    const cls = await seedClassroom();
    const dueAt = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString();

    const res = await request(app)
      .post(`/api/classes/${cls.id}/assignments`)
      .send({
        title: "Bài tập Đạo hàm tuần 5",
        description: "Làm bài 1 đến bài 10 trang 42",
        dueAt,
      });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      classroomId: cls.id,
      title: "Bài tập Đạo hàm tuần 5",
      isDueSoon: true,
    });
    expect(await prisma.assignment.count({ where: { classroomId: cls.id } })).toBe(1);
  });

  it("AC2: returns 400 and saves nothing when title is empty or dueAt is invalid", async () => {
    const cls = await seedClassroom();

    const emptyTitleRes = await request(app)
      .post(`/api/classes/${cls.id}/assignments`)
      .send({ title: "   ", dueAt: new Date(Date.now() + 3600_000).toISOString() });

    expect(emptyTitleRes.status).toBe(400);
    expect(emptyTitleRes.body.error).toMatch(/title/i);

    const badDateRes = await request(app)
      .post(`/api/classes/${cls.id}/assignments`)
      .send({ title: "Bài tập tuần 6", dueAt: "not-a-valid-date" });

    expect(badDateRes.status).toBe(400);
    expect(badDateRes.body.error).toMatch(/due/i);
    expect(await prisma.assignment.count()).toBe(0);
  });

  it("AC3: returns 404 'Classroom not found' for an unknown classroom ID", async () => {
    const res = await request(app).get("/api/classes/999999/assignments");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Classroom not found" });
  });

  it("AC4: lists assignments ordered by dueAt ASC with accurate 24h isDueSoon reminder flag", async () => {
    const cls = await seedClassroom();
    const in5Hours = new Date(Date.now() + 5 * 60 * 60 * 1000);
    const in5Days = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    const past2Hours = new Date(Date.now() - 2 * 60 * 60 * 1000);

    await prisma.assignment.createMany({
      data: [
        { classroomId: cls.id, title: "Đề cuối kỳ (5 ngày)", dueAt: in5Days },
        { classroomId: cls.id, title: "Bài kiểm tra nhanh (< 24h)", dueAt: in5Hours },
        { classroomId: cls.id, title: "Bài đã quá hạn", dueAt: past2Hours },
      ],
    });

    const res = await request(app).get(`/api/classes/${cls.id}/assignments`);
    expect(res.status).toBe(200);
    expect(res.body.dueSoonCount).toBe(1);
    expect(res.body.assignments).toHaveLength(3);
    expect(res.body.assignments[0].title).toBe("Bài đã quá hạn");
    expect(res.body.assignments[0].isDueSoon).toBe(false);
    expect(res.body.assignments[1].title).toBe("Bài kiểm tra nhanh (< 24h)");
    expect(res.body.assignments[1].isDueSoon).toBe(true);
    expect(res.body.assignments[2].title).toBe("Đề cuối kỳ (5 ngày)");
    expect(res.body.assignments[2].isDueSoon).toBe(false);
  });

  it("AC5: deletes an assignment (204) and returns 404 when deleting again", async () => {
    const cls = await seedClassroom();
    const created = await prisma.assignment.create({
      data: {
        classroomId: cls.id,
        title: "Bài tập cần xóa",
        dueAt: new Date(Date.now() + 12 * 60 * 60 * 1000),
      },
    });

    const delRes = await request(app).delete(
      `/api/classes/${cls.id}/assignments/${created.id}`
    );
    expect(delRes.status).toBe(204);
    expect(await prisma.assignment.count({ where: { id: created.id } })).toBe(0);

    const secondDel = await request(app).delete(
      `/api/classes/${cls.id}/assignments/${created.id}`
    );
    expect(secondDel.status).toBe(404);
  });
});
