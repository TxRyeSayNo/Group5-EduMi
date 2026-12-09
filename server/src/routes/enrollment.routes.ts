import { Router, Request, Response } from "express";
import { prisma } from "../db.js";
import { getCallerId } from "../middleware/caller.js";
import { buildRosterCsv } from "../utils/csv.js";
import {
  joinClassroomSchema,
  updateEnrollmentStatusSchema,
} from "../schemas/enrollment.schema.js";

const router = Router();

// POST /api/classes/join - Student joins a classroom using its 6-character code
router.post("/join", async (req: Request, res: Response) => {
  const parseResult = joinClassroomSchema.safeParse(req.body);
  if (!parseResult.success) {
    const message = parseResult.error.errors.map((e) => e.message).join(", ");
    return res.status(400).json({ error: message });
  }

  const { code, studentName } = parseResult.data;

  try {
    const classroom = await prisma.classroom.findUnique({ where: { code } });
    if (!classroom) {
      return res.status(404).json({ error: "Class code does not exist" });
    }

    const existingEnrollments = await prisma.enrollment.findMany({
      where: { classroomId: classroom.id },
      select: { studentName: true },
    });

    const normalizedName = studentName.toLowerCase();
    const isDuplicate = existingEnrollments.some(
      (item) => item.studentName.toLowerCase() === normalizedName
    );

    if (isDuplicate) {
      return res.status(409).json({
        error: `${studentName} is already enrolled in ${classroom.name}`,
      });
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        classroomId: classroom.id,
        studentName,
        status: "pending",
      },
    });

    res.status(201).json({
      message: `Enrollment request sent to ${classroom.name} (status: ${enrollment.status})`,
      enrollment,
      classroom,
    });
  } catch {
    res.status(500).json({ error: "Failed to join classroom" });
  }
});

// GET /api/classes/:id/enrollments - List all enrollments for a classroom
router.get("/:id/enrollments", async (req: Request, res: Response) => {
  const classroomId = Number(req.params.id);
  if (Number.isNaN(classroomId)) {
    return res.status(400).json({ error: "Invalid classroom ID" });
  }

  try {
    const classroom = await prisma.classroom.findUnique({
      where: { id: classroomId },
    });
    if (!classroom) {
      return res.status(404).json({ error: "Classroom not found" });
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { classroomId },
      orderBy: { createdAt: "desc" },
    });

    res.json({
      classroomId,
      total: enrollments.length,
      enrollments,
    });
  } catch {
    res.status(500).json({ error: "Failed to fetch enrollments" });
  }
});

// GET /api/classes/:id/enrollments/export - Export classroom roster as UTF-8 CSV (US-07)
router.get("/:id/enrollments/export", async (req: Request, res: Response) => {
  const classroomId = Number(req.params.id);
  if (!Number.isInteger(classroomId) || classroomId <= 0) {
    return res.status(400).json({ error: "Invalid classroom ID" });
  }

  try {
    const classroom = await prisma.classroom.findUnique({ where: { id: classroomId } });
    if (!classroom) {
      return res.status(404).json({ error: "Classroom not found" });
    }
    if (classroom.ownerId !== getCallerId(req)) {
      return res.status(403).json({ error: "Forbidden: you do not own this classroom" });
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { classroomId },
      orderBy: { createdAt: "asc" },
    });

    const csv = buildRosterCsv(classroom.code, enrollments);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="roster-${classroom.code}.csv"`
    );
    res.status(200).send(csv);
  } catch {
    res.status(500).json({ error: "Failed to export roster" });
  }
});

// PATCH /api/classes/:id/enrollments/:enrollmentId - Update enrollment status
router.patch("/:id/enrollments/:enrollmentId", async (req: Request, res: Response) => {
  const classroomId = Number(req.params.id);
  const enrollmentId = Number(req.params.enrollmentId);
  if (Number.isNaN(classroomId) || Number.isNaN(enrollmentId)) {
    return res.status(400).json({ error: "Invalid classroom or enrollment ID" });
  }

  const parseResult = updateEnrollmentStatusSchema.safeParse(req.body);
  if (!parseResult.success) {
    const message = parseResult.error.errors.map((e) => e.message).join(", ");
    return res.status(400).json({ error: message });
  }

  try {
    const classroom = await prisma.classroom.findUnique({ where: { id: classroomId } });
    if (!classroom) {
      return res.status(404).json({ error: "Classroom not found" });
    }
    if (classroom.ownerId !== getCallerId(req)) {
      return res.status(403).json({ error: "Forbidden: you do not own this classroom" });
    }

    const existing = await prisma.enrollment.findFirst({
      where: { id: enrollmentId, classroomId },
    });
    if (!existing) {
      return res.status(404).json({ error: "Enrollment not found" });
    }

    const updated = await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: { status: parseResult.data.status },
    });

    res.json(updated);
  } catch {
    res.status(500).json({ error: "Failed to update enrollment status" });
  }
});

export default router;
