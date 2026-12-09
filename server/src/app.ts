import express from "express";
import cors from "cors";
import classRoutes from "./routes/class.routes.js";
import enrollmentRoutes from "./routes/enrollment.routes.js";
import assignmentRoutes from "./routes/assignment.routes.js";

export const app = express();

app.use(cors());
app.use(express.json());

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
