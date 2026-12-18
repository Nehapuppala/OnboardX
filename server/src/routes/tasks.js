import { Router } from "express";
import { deleteTask, setTaskCompleted } from "../controllers/taskController.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(protect);
router.patch("/:id", requireRole("employee"), setTaskCompleted);
router.delete("/:id", requireRole("hr"), deleteTask);

export default router;
