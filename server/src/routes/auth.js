import { Router } from "express";
import { changePassword, getMe, login, register } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.patch("/password", protect, changePassword);

export default router;
