import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./src/routes/auth.js";
import planetRoutes from "./src/routes/planets.js";
import materialRoutes from "./src/routes/materials.js";
import questionRoutes from "./src/routes/questions.js";
import quizRoutes from "./src/routes/quiz.js";
import progressRoutes from "./src/routes/progress.js";

export function createApp() {
  const app = express();

  app.use(helmet());

  // CORS: set CORS_ORIGIN in production (e.g. https://your-app.vercel.app)
  const origin = process.env.CORS_ORIGIN || true;
  app.use(cors({ origin, credentials: true }));

  app.use(express.json({ limit: "2mb" }));
  app.use(morgan("dev"));

  app.get("/", (req, res) => {
    res.json({ name: "Jelajahi TataSurya API", status: "ok" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/planets", planetRoutes);
  app.use("/api/materials", materialRoutes);
  app.use("/api/questions", questionRoutes);
  app.use("/api/quiz", quizRoutes);
  app.use("/api/progress", progressRoutes);

  app.use((req, res) => {
    res.status(404).json({ error: "Not Found" });
  });

  // Error handler
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || "Internal Server Error" });
  });

  return app;
}

export default createApp();
