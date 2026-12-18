import { Router } from "express";
import {
  addTask,
  createEmployee,
  deleteEmployee,
  getEmployee,
  listEmployees,
  requestDocument,
  updateEmployee,
} from "../controllers/employeeController.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = Router();

// Every route in this file is for HR only.
router.use(protect, requireRole("hr"));

router.route("/").get(listEmployees).post(createEmployee);
router.route("/:id").get(getEmployee).put(updateEmployee).delete(deleteEmployee);
router.post("/:id/tasks", addTask);
router.post("/:id/documents", requestDocument);

export default router;
