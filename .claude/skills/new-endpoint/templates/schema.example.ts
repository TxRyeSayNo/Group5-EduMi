import { z } from "zod";

export const createResourceSchema = z.object({
  title: z
    .string({ required_error: "Title is required" })
    .trim()
    .min(1, "Title cannot be empty")
    .max(100, "Title must be at most 100 characters"),
  description: z.string().trim().max(500).optional().default(""),
});

export type CreateResourceInput = z.infer<typeof createResourceSchema>;
