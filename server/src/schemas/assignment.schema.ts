import { z } from "zod";

export const createAssignmentSchema = z.object({
  title: z
    .string({ required_error: "Assignment title is required" })
    .trim()
    .min(1, "Assignment title cannot be empty")
    .max(100, "Assignment title must be at most 100 characters"),
  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters")
    .optional()
    .default(""),
  dueAt: z
    .string({ required_error: "Due date is required" })
    .trim()
    .refine((val) => !Number.isNaN(Date.parse(val)), "Due date must be a valid ISO date string")
    .transform((val) => new Date(val)),
});

export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>;
