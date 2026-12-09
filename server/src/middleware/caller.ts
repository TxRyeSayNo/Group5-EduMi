import { Request } from "express";

export const DEFAULT_DEMO_TEACHER_ID = "teacher-demo";
const CALLER_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

/**
 * Extracts caller identity from X-Teacher-Id header (validated).
 * Falls back to DEFAULT_DEMO_TEACHER_ID when running without authentication (M1/M2 demo scope).
 */
export function getCallerId(req: Request): string {
  const raw = req.header("x-teacher-id")?.trim();
  if (!raw) {
    return DEFAULT_DEMO_TEACHER_ID;
  }
  return CALLER_ID_PATTERN.test(raw) ? raw : DEFAULT_DEMO_TEACHER_ID;
}
