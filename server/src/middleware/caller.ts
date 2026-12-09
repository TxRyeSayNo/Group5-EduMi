import { NextFunction, Request, Response } from "express";

export const DEFAULT_DEMO_TEACHER_ID = "teacher-demo";
const CALLER_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

/**
 * Middleware: rejects malformed X-Teacher-Id headers with HTTP 400
 * so an attacker cannot fall back to DEFAULT_DEMO_TEACHER_ID via invalid characters.
 */
export function validateCallerHeader(req: Request, res: Response, next: NextFunction) {
  const raw = req.header("x-teacher-id");
  if (raw !== undefined) {
    const trimmed = raw.trim();
    if (!trimmed || !CALLER_ID_PATTERN.test(trimmed)) {
      return res.status(400).json({
        error: "Invalid X-Teacher-Id header format (use 1-64 alphanumeric, _ or - characters)",
      });
    }
  }
  return next();
}

/**
 * Extracts validated caller identity from X-Teacher-Id header,
 * falling back to DEFAULT_DEMO_TEACHER_ID only when the header is absent.
 */
export function getCallerId(req: Request): string {
  const raw = req.header("x-teacher-id")?.trim();
  return raw || DEFAULT_DEMO_TEACHER_ID;
}
