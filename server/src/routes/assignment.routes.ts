import { Router, Request, Response } from "express";
import { prisma } from "../db.js";
import { getCallerId } from "../middleware/caller.js";
import { createAssignmentSchema } from "../schemas/assignment.schema.js";

const router = Router();

export const DUE_SOON_WINDOW_MS = 24 * 60 * 60 * 1000;

function computeIsDueSoon(dueAt: Date, nowMs = Date.now()): boolean {
  const diff = dueAt.getTime() - nowMs;
  return diff > 0 && diff <= DUE_SOON_WINDOW_MS;
}

// GET /api/classes/:id/assignments - List assignments ordered by dueAt ASC with 24h reminder flag
router.get("/:id/assignments", async (req: Request, res: Response) => {
  const classroomId = Number(req.params.id);
  if (Number.isNaN(classroomId)) {
    return res.status(400).json({ error: "Invalid classroom ID" });
  }

  try {
    const classroom = await prisma.classroom.findUnique({ where: { id: classroomId } });
    if (!classroom) {
      return res.status(404).json({ error: "Classroom not found" });
    }

    const rows = await prisma.assignment.findMany({
      where: { classroomId },
      orderBy: { dueAt: "asc" },
    });

    const nowMs = Date.now();
    const assignments = rows.map((item) => ({
      ...item,
      isDueSoon: computeIsDueSoon(item.dueAt, nowMs),
    }));

    const dueSoonCount = assignments.filter((a) => a.isDueSoon).length;

    res.json({
      classroomId,
      total: assignments.length,
      dueSoonCount,
      assignments,
    });
  } catch {
    res.status(500).json({ error: "Failed to fetch assignments" });
  }
});

// POST /api/classes/:id/assignments - Create an assignment for a classroom
router.post("/:id/assignments", async (req: Request, res: Response) => {
  const classroomId = Number(req.params.id);
  if (Number.isNaN(classroomId)) {
    return res.status(400).json({ error: "Invalid classroom ID" });
  }

  const parsed = createAssignmentSchema.safeParse(req.body);
  if (!parsed.success) {
    const message = parsed.error.errors.map((e) => e.message).join(", ");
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

    const created = await prisma.assignment.create({
      data: {
        classroomId,
        title: parsed.data.title,
        description: parsed.data.description,
        dueAt: parsed.data.dueAt,
      },
    });

    res.status(201).json({
      ...created,
      isDueSoon: computeIsDueSoon(created.dueAt),
    });
  } catch {
    res.status(500).json({ error: "Failed to create assignment" });
  }
});

// DELETE /api/classes/:id/assignments/:assignmentId - Delete an assignment
router.delete("/:id/assignments/:assignmentId", async (req: Request, res: Response) => {
  const classroomId = Number(req.params.id);
  const assignmentId = Number(req.params.assignmentId);
  if (Number.isNaN(classroomId) || Number.isNaN(assignmentId)) {
    return res.status(400).json({ error: "Invalid classroom or assignment ID" });
  }

  try {
    const classroom = await prisma.classroom.findUnique({ where: { id: classroomId } });
    if (!classroom) {
      return res.status(404).json({ error: "Classroom not found" });
    }
    if (classroom.ownerId !== getCallerId(req)) {
      return res.status(403).json({ error: "Forbidden: you do not own this classroom" });
    }

    const existing = await prisma.assignment.findFirst({
      where: { id: assignmentId, classroomId },
    });
    if (!existing) {
      return res.status(404).json({ error: "Assignment not found" });
    }

    await prisma.assignment.delete({ where: { id: assignmentId } });
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete assignment" });
  }
});

export default router;
