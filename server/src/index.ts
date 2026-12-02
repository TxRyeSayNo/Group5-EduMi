import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import classRoutes from "./routes/class.routes.js";
import enrollmentRoutes from "./routes/enrollment.routes.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

// Healthcheck
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "EduMi Virtual Classroom API", timestamp: new Date().toISOString() });
});

// Classroom & enrollment routes
app.use("/api/classes", enrollmentRoutes);
app.use("/api/classes", classRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`EduMi Virtual Classroom API running at http://localhost:${PORT}`);
});
