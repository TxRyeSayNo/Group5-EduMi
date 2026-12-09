import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { ZodError } from "zod";
import { validateCallerHeader } from "./middleware/caller.js";
import classRoutes from "./routes/class.routes.js";
import enrollmentRoutes from "./routes/enrollment.routes.js";
import assignmentRoutes from "./routes/assignment.routes.js";

export const app = express();

// Hide framework fingerprint
app.disable("x-powered-by");

// Defense-in-depth HTTP security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

// Restrict CORS strictly to configured trusted origin(s)
const allowedOrigins = (process.env.ALLOWED_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / non-browser requests (no Origin header) or allow-listed origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);

// Cap JSON payload size to mitigate memory-exhaustion DoS
app.use(express.json({ limit: "100kb" }));

// Reject malformed X-Teacher-Id headers globally before any route runs
app.use(validateCallerHeader);

// Healthcheck
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "EduMi Virtual Classroom API",
    timestamp: new Date().toISOString(),
  });
});

// Classroom, enrollment & assignment routes
app.use("/api/classes", enrollmentRoutes);
app.use("/api/classes", assignmentRoutes);
app.use("/api/classes", classRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global error handler: never return stack traces or Prisma internals to clients
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: number }).status === 400
  ) {
    return res.status(400).json({ error: "Invalid JSON payload" });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({ error: err.errors[0]?.message || "Validation error" });
  }

  // Keep full details server-side only; return generic error to caller
  console.error("[Server Error]", err instanceof Error ? err.message : "Unknown error");
  return res.status(500).json({ error: "Internal server error" });
});
