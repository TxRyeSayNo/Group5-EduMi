import { Router, Request, Response } from "express";
import { prisma } from "../db.js";
import { getCallerId } from "../middleware/caller.js";
import {
  createClassroomSchema,
  listClassroomsQuerySchema,
  updateClassroomSchema,
} from "../schemas/class.schema.js";

const router = Router();

// Helper: generate random 6-character class code (uppercase letters + numbers)
function generateClassCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// GET /api/classes - List classrooms with validated ?q= and ?subject= filters
router.get("/", async (req: Request, res: Response) => {
  const parsedQuery = listClassroomsQuerySchema.safeParse(req.query);
  if (!parsedQuery.success) {
    const message = parsedQuery.error.errors.map((e) => e.message).join(", ");
    return res.status(400).json({ error: message });
  }

  const rawQuery = parsedQuery.data.q.toLowerCase();
  const rawSubject = parsedQuery.data.subject;

  try {
    const classrooms = await prisma.classroom.findMany({
      where:
        rawSubject && rawSubject.toLowerCase() !== "all"
          ? { subject: rawSubject }
          : undefined,
      orderBy: { createdAt: "desc" },
    });

    const filtered = rawQuery
      ? classrooms.filter(
          (c) =>
            c.name.toLowerCase().includes(rawQuery) ||
            c.subject.toLowerCase().includes(rawQuery) ||
            c.code.toLowerCase().includes(rawQuery) ||
            c.teacherName.toLowerCase().includes(rawQuery)
        )
      : classrooms;

    res.json(filtered);
  } catch {
    res.status(500).json({ error: "Failed to fetch classrooms" });
  }
});

function parsePositiveInt(raw: string | string[] | undefined): number | null {
  if (typeof raw !== "string") return null;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

// GET /api/classes/:id - Get single classroom with student count and roster (US-02)
router.get("/:id", async (req: Request, res: Response) => {
  const id = parsePositiveInt(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid classroom ID" });
  }

  try {
    const classroom = await prisma.classroom.findUnique({
      where: { id },
      include: {
        enrollments: {
          orderBy: { createdAt: "desc" },
        },
      },
    });
    if (!classroom) {
      return res.status(404).json({ error: "Classroom not found" });
    }
    res.json({
      ...classroom,
      studentCount: classroom.enrollments.length,
    });
  } catch {
    res.status(500).json({ error: "Failed to fetch classroom" });
  }
});

// POST /api/classes - Create new classroom
router.post("/", async (req: Request, res: Response) => {
  const parseResult = createClassroomSchema.safeParse(req.body);
  if (!parseResult.success) {
    const message = parseResult.error.errors.map((e) => e.message).join(", ");
    return res.status(400).json({ error: message });
  }

  try {
    // Generate unique code
    let code = generateClassCode();
    while (await prisma.classroom.findUnique({ where: { code } })) {
      code = generateClassCode();
    }

    const created = await prisma.classroom.create({
      data: {
        name: parseResult.data.name,
        subject: parseResult.data.subject,
        grade: parseResult.data.grade,
        description: parseResult.data.description,
        schedule: parseResult.data.schedule,
        teacherName: parseResult.data.teacherName,
        ownerId: getCallerId(req),
        code,
      },
    });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: "Failed to create classroom" });
  }
});

// POST /api/classes/join - Student join classroom via code
router.post("/join", async (req: Request, res: Response) => {
  const code = (req.body.code || "").trim().toUpperCase();
  if (!code) {
    return res.status(400).json({ error: "Class code is required" });
  }

  try {
    const classroom = await prisma.classroom.findUnique({ where: { code } });
    if (!classroom) {
      return res.status(404).json({ error: "Class code does not exist" });
    }
    res.json({ message: `Successfully enrolled in ${classroom.name}`, classroom });
  } catch (error) {
    res.status(500).json({ error: "Failed to join classroom" });
  }
});

// PUT /api/classes/:id - Update classroom
router.put("/:id", async (req: Request, res: Response) => {
  const id = parsePositiveInt(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid classroom ID" });
  }

  const parseResult = updateClassroomSchema.safeParse(req.body);
  if (!parseResult.success) {
    const message = parseResult.error.errors.map((e) => e.message).join(", ");
    return res.status(400).json({ error: message });
  }

  try {
    const existing = await prisma.classroom.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Classroom not found" });
    }
    if (existing.ownerId !== getCallerId(req)) {
      return res.status(403).json({ error: "Forbidden: you do not own this classroom" });
    }

    const updated = await prisma.classroom.update({
      where: { id },
      data: {
        name: parseResult.data.name,
        subject: parseResult.data.subject,
        grade: parseResult.data.grade,
        description: parseResult.data.description,
        schedule: parseResult.data.schedule,
        teacherName: parseResult.data.teacherName,
      },
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to update classroom" });
  }
});

// DELETE /api/classes/:id - Delete classroom
router.delete("/:id", async (req: Request, res: Response) => {
  const id = parsePositiveInt(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid classroom ID" });
  }

  try {
    const existing = await prisma.classroom.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Classroom not found" });
    }
    if (existing.ownerId !== getCallerId(req)) {
      return res.status(403).json({ error: "Forbidden: you do not own this classroom" });
    }

    await prisma.classroom.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete classroom" });
  }
});

export default router;
