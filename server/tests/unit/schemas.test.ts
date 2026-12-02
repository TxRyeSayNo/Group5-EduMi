import { describe, it, expect } from "vitest";
import { createClassroomSchema } from "../../src/schemas/class.schema.js";
import { joinClassroomSchema } from "../../src/schemas/enrollment.schema.js";

describe("US-05: Zod schema boundary validation", () => {
  it("AC1: accepts class name of exactly 100 chars and rejects 101 chars", () => {
    const valid100 = createClassroomSchema.safeParse({
      name: "A".repeat(100),
      subject: "Toán học",
      grade: "Lớp 12",
    });
    expect(valid100.success).toBe(true);

    const invalid101 = createClassroomSchema.safeParse({
      name: "A".repeat(101),
      subject: "Toán học",
      grade: "Lớp 12",
    });
    expect(invalid101.success).toBe(false);
    if (!invalid101.success) {
      expect(invalid101.error.errors[0].message).toBe(
        "Class name must be at most 100 characters"
      );
    }
  });

  it("AC2: rejects classroom creation when required fields are missing", () => {
    const result = createClassroomSchema.safeParse({ grade: "Lớp 10" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.errors.map((e) => e.message).join(", ");
      expect(messages).toMatch(/Class name is required/i);
      expect(messages).toMatch(/Subject is required/i);
    }
  });

  it("normalizes 6-char class code to uppercase and rejects special characters", () => {
    const valid = joinClassroomSchema.safeParse({
      code: " ab12cd ",
      studentName: "Minh",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.code).toBe("AB12CD");
    }

    const invalid = joinClassroomSchema.safeParse({
      code: "AB-12!",
      studentName: "Minh",
    });
    expect(invalid.success).toBe(false);
  });
});
