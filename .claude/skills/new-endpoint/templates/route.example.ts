import { Router, Request, Response } from "express";
import { prisma } from "../db.js";
import { createResourceSchema } from "../schemas/resource.schema.js";

const router = Router();

// GET /api/<resources>
router.get("/", async (_req: Request, res: Response) => {
  try {
    const items = await prisma.classroom.findMany({ orderBy: { createdAt: "desc" } });
    res.json(items);
  } catch {
    res.status(500).json({ error: "Failed to fetch resources" });
  }
});

// POST /api/<resources>
router.post("/", async (req: Request, res: Response) => {
  const parsed = createResourceSchema.safeParse(req.body);
  if (!parsed.success) {
    const message = parsed.error.errors.map((e) => e.message).join(", ");
    return res.status(400).json({ error: message });
  }
  res.status(201).json(parsed.data);
});

export default router;
