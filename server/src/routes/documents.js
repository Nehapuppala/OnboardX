import { Router } from "express";
import {
  checkCanUpload,
  deleteDocument,
  downloadFile,
  reviewDocument,
  uploadFile,
} from "../controllers/documentController.js";
import { protect, requireRole } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = Router();

router.use(protect);
router
  .route("/:id/file")
  .get(downloadFile)
  .post(requireRole("employee"), checkCanUpload, upload.single("file"), uploadFile);
router.patch("/:id/review", requireRole("hr"), reviewDocument);
router.delete("/:id", requireRole("hr"), deleteDocument);

export default router;
