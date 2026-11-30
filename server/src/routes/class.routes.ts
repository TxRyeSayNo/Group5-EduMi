import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { createClassroomSchema, updateClassroomSchema } from "../schemas/class.schema.js";

const router = Router();
const prisma = new PrismaClient();

// Helper: generate random 6-character class code (uppercase letters + numbers)
function generateClassCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// GET /api/classes - List all classrooms
router.get("/", async (_req: Request, res: Response) => {
  try {
    const classrooms = await prisma.classroom.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(classrooms);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch classrooms" });
  }
});

// GET /api/classes/:id - Get single classroom
router.get("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid classroom ID" });
  }

  try {
    const classroom = await prisma.classroom.findUnique({ where: { id } });
    if (!classroom) {
      return res.status(404).json({ error: "Classroom not found" });
    }
    res.json(classroom);
  } catch (error) {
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
        ...parseResult.data,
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
  const id = Number(req.params.id);
  if (isNaN(id)) {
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

    const updated = await prisma.classroom.update({
      where: { id },
      data: parseResult.data,
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to update classroom" });
  }
});

// DELETE /api/classes/:id - Delete classroom
router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid classroom ID" });
  }

  try {
    const existing = await prisma.classroom.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Classroom not found" });
    }

    await prisma.classroom.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete classroom" });
  }
});

export default router;
