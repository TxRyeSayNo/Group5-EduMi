import { z } from "zod";

export const CLASS_CODE_LENGTH = 6;

export const joinClassroomSchema = z.object({
  code: z
    .string({ required_error: "Class code is required" })
    .trim()
    .transform((val) => val.toUpperCase())
    .refine(
      (val) => val.length === CLASS_CODE_LENGTH && /^[A-Z0-9]+$/.test(val),
      `Class code must be exactly ${CLASS_CODE_LENGTH} alphanumeric characters`
    ),
  studentName: z
    .string({ required_error: "Student name is required" })
    .trim()
    .min(1, "Student name cannot be empty")
    .max(80, "Student name must be at most 80 characters"),
});

export const updateEnrollmentStatusSchema = z.object({
  status: z.enum(["pending", "accepted", "rejected"], {
    errorMap: () => ({ message: "Status must be pending, accepted, or rejected" }),
  }),
});

export type JoinClassroomInput = z.infer<typeof joinClassroomSchema>;
export type UpdateEnrollmentStatusInput = z.infer<typeof updateEnrollmentStatusSchema>;
