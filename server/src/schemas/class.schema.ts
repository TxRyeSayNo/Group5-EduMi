import { z } from "zod";

export const createClassroomSchema = z.object({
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
    .min(1, "Grade cannot be empty"),
  description: z.string().trim().max(500, "Description must be at most 500 characters").optional().default(""),
  schedule: z.string().trim().max(100, "Schedule must be at most 100 characters").optional().default("Thứ 2, 4 (19:30 - 21:00)"),
  teacherName: z.string().trim().max(50).optional().default("Giáo viên bộ môn"),
});

export const updateClassroomSchema = createClassroomSchema.partial();

export type CreateClassroomInput = z.infer<typeof createClassroomSchema>;
export type UpdateClassroomInput = z.infer<typeof updateClassroomSchema>;
