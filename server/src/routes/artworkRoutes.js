import { Router } from "express";
import multer from "multer";

import {
  getAllArtwork,
  getArtworkById,
  createArtwork,
  deleteArtwork,
} from "../controllers/artworkController.js";

import { adminAuth } from "../middleware/adminAuth.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

router.get("/", getAllArtwork);
router.get("/:id", getArtworkById);
router.post("/", adminAuth, upload.single("cover"), createArtwork);
router.delete("/:id", adminAuth, deleteArtwork);

export default router;