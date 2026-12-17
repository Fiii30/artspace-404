import { Router } from "express";
import multer from "multer";

import {
  addMedia,
  deleteMedia,
} from "../controllers/mediaController.js";

import { adminAuth } from "../middleware/adminAuth.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

router.post(
  "/artwork/:id",
  adminAuth,
  upload.array("files", 10),
  addMedia
);

router.delete("/:id", adminAuth, deleteMedia);

export default router;