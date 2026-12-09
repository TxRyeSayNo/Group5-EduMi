import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

beforeEach(async () => {
  await prisma.assignment.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.classroom.deleteMany();
});

async function createClassAs(teacherId: string, name = "Lớp Toán 12") {
  const res = await request(app)
    .post("/api/classes")
    .set("X-Teacher-Id", teacherId)
    .send({ name, subject: "Toán học", grade: "Lớp 12" });
  return res.body as { id: number; code: string; ownerId: string };
}

describe("Lab 07 Security Regression Tests (F1, F2, F3)", () => {
  describe("F1 – Broken Access Control (Server-side ownership enforcement)", () => {
    it("returns 403 when teacher B tries to delete teacher A's classroom", async () => {
      const cls = await createClassAs("teacher-a", "Lớp riêng của Thầy A");

      const res = await request(app)
        .delete(`/api/classes/${cls.id}`)
        .set("X-Teacher-Id", "teacher-b");

      expect(res.status).toBe(403);
      expect(res.body.error).toMatch(/forbidden|own/i);
      expect(await prisma.classroom.findUnique({ where: { id: cls.id } })).not.toBeNull();
    });

    it("returns 403 when teacher B tries to update teacher A's classroom", async () => {
      const cls = await createClassAs("teacher-a", "Lớp gốc của Thầy A");

      const res = await request(app)
        .put(`/api/classes/${cls.id}`)
        .set("X-Teacher-Id", "teacher-b")
        .send({ name: "Bị chiếm quyền" });

      expect(res.status).toBe(403);
      const inDb = await prisma.classroom.findUnique({ where: { id: cls.id } });
      expect(inDb?.name).toBe("Lớp gốc của Thầy A");
    });

    it("returns 403 when teacher B tries to approve enrollment or delete assignment in teacher A's classroom", async () => {
      const cls = await createClassAs("teacher-a", "Lớp có học sinh");
      const enr = await prisma.enrollment.create({
        data: { classroomId: cls.id, studentName: "Minh", status: "pending" },
      });
      const asg = await prisma.assignment.create({
        data: {
          classroomId: cls.id,
          title: "Bài tập 1",
          dueAt: new Date(Date.now() + 3600_000),
        },
      });

      const patchRes = await request(app)
        .patch(`/api/classes/${cls.id}/enrollments/${enr.id}`)
        .set("X-Teacher-Id", "teacher-b")
        .send({ status: "accepted" });
      expect(patchRes.status).toBe(403);

      const delAsgRes = await request(app)
        .delete(`/api/classes/${cls.id}/assignments/${asg.id}`)
        .set("X-Teacher-Id", "teacher-b");
      expect(delAsgRes.status).toBe(403);
      expect(await prisma.assignment.findUnique({ where: { id: asg.id } })).not.toBeNull();
    });

    it("allows owner teacher A to update and delete their own classroom", async () => {
      const cls = await createClassAs("teacher-a", "Lớp của Thầy A");

      const putRes = await request(app)
        .put(`/api/classes/${cls.id}`)
        .set("X-Teacher-Id", "teacher-a")
        .send({ name: "Lớp của Thầy A (updated)" });
      expect(putRes.status).toBe(200);

      const delRes = await request(app)
        .delete(`/api/classes/${cls.id}`)
        .set("X-Teacher-Id", "teacher-a");
      expect(delRes.status).toBe(204);
    });
  });

  describe("F2 – Mass Assignment & Query Validation", () => {
    it("rejects mass-assignment fields (ownerId, code) in PUT /api/classes/:id with 400", async () => {
      const cls = await createClassAs("teacher-a", "Lớp bảo vệ");

      const res = await request(app)
        .put(`/api/classes/${cls.id}`)
        .set("X-Teacher-Id", "teacher-a")
        .send({ name: "Tên mới", ownerId: "attacker", code: "HACKED" });

      expect(res.status).toBe(400);
      const inDb = await prisma.classroom.findUnique({ where: { id: cls.id } });
      expect(inDb?.ownerId).toBe("teacher-a");
      expect(inDb?.code).toBe(cls.code);
    });

    it("rejects oversized search query (?q > 100 chars) with 400 and safely handles SQLi payload", async () => {
      const longRes = await request(app).get(`/api/classes?q=${"a".repeat(101)}`);
      expect(longRes.status).toBe(400);

      // Verifies SQL injection false-positive triage: Prisma queries are parameterized
      const sqliRes = await request(app).get(
        `/api/classes?q=${encodeURIComponent("' OR 1=1 --")}`
      );
      expect(sqliRes.status).toBe(200);
      expect(sqliRes.body).toEqual([]);
    });
  });

  describe("F3 – Error Stack-Trace Leak, Security Headers & Restricted CORS", () => {
    it("returns clean 400 JSON without stack trace on malformed JSON body", async () => {
      const res = await request(app)
        .post("/api/classes")
        .set("Content-Type", "application/json")
        .send("{malformed-json");

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: "Invalid JSON payload" });
      expect(res.text).not.toMatch(/SyntaxError|node_modules|\bat\s+/);
    });

    it("sets security headers, disables X-Powered-By, and restricts CORS to trusted origin", async () => {
      const trustedRes = await request(app)
        .get("/api/health")
        .set("Origin", "http://localhost:5173");

      expect(trustedRes.headers["x-powered-by"]).toBeUndefined();
      expect(trustedRes.headers["x-content-type-options"]).toBe("nosniff");
      expect(trustedRes.headers["x-frame-options"]).toBe("DENY");
      expect(trustedRes.headers["access-control-allow-origin"]).toBe("http://localhost:5173");

      const untrustedRes = await request(app)
        .get("/api/health")
        .set("Origin", "https://evil.example.com");

      expect(untrustedRes.headers["access-control-allow-origin"]).toBeUndefined();
    });
  });
});
