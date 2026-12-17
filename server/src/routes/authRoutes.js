import { Router } from "express";

import { login, getMe, logout } from "../controllers/authController.js";

import { adminAuth } from "../middleware/adminAuth.js";

const router = Router();

router.post("/login", login);
router.get("/me", adminAuth, getMe);
router.post("/logout", adminAuth, logout);

export default router;
