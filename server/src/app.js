import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import employeeRouter from "./routes/employees.js";
import taskRouter from "./routes/tasks.js";
import documentRouter from "./routes/documents.js";
import { getDashboard } from "./controllers/dashboardController.js";
import { getMyOnboarding } from "./controllers/employeeController.js";
import { protect, requireRole } from "./middleware/auth.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "OnboardX API is running" });
});

app.use("/api/auth", authRouter);
app.use("/api/employees", employeeRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/documents", documentRouter);
app.get("/api/dashboard", protect, requireRole("hr"), getDashboard);
app.get("/api/onboarding", protect, requireRole("employee"), getMyOnboarding);

// These must stay after all routes.
app.use(notFound);
app.use(errorHandler);

export default app;
