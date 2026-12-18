import { Router } from "express";
import { changePassword, getMe, login, register } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import loginLimiter from "../middleware/loginLimiter.js";

const router = Router();

router.post("/register", register);
router.post("/login", loginLimiter, login);
router.get("/me", protect, getMe);
router.patch("/password", protect, changePassword);

export default router;
