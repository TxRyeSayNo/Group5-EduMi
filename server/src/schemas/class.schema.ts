import { z } from "zod";

const baseClassroomSchema = z.object({
  name: z
    .string({ required_error: "Class name is required" })
    .trim()
    .min(1, "Class name cannot be empty")
    .max(100, "Class name must be at most 100 characters"),
  subject: z
    .string({ required_error: "Subject is required" })
    .trim()
    .min(1, "Subject cannot be empty")
    .max(50, "Subject must be at most 50 characters"),
  grade: z
    .string({ required_error: "Grade is required" })
    .trim()
    .min(1, "Grade cannot be empty")
    .max(30, "Grade must be at most 30 characters"),
  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters")
    .optional()
    .default(""),
  schedule: z
    .string()
    .trim()
    .max(100, "Schedule must be at most 100 characters")
    .optional()
    .transform((val) => (val === undefined ? undefined : val.length > 0 ? val : "Thứ 2, 4 (19:30 - 21:00)")),
  teacherName: z
    .string()
    .trim()
    .max(50, "Teacher name must be at most 50 characters")
    .optional()
    .transform((val) => (val === undefined ? undefined : val.length > 0 ? val : "Giáo viên bộ môn")),
});

// .strict() rejects unexpected fields like ownerId, code, or id (prevents mass assignment)
export const createClassroomSchema = baseClassroomSchema.strict();

export const updateClassroomSchema = baseClassroomSchema.partial().strict();

export const listClassroomsQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(100, "Search query must be at most 100 characters")
    .optional()
    .default(""),
  subject: z
    .string()
    .trim()
    .max(50, "Subject filter must be at most 50 characters")
    .optional()
    .default(""),
});

export type CreateClassroomInput = z.infer<typeof createClassroomSchema>;
export type UpdateClassroomInput = z.infer<typeof updateClassroomSchema>;
