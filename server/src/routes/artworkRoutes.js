import { Router } from "express";
import multer from "multer";

import {
  getAllArtwork,
  getPinnedArtwork,
  getArtworkById,
  createArtwork,
  togglePinArtwork,
  deleteArtwork,
} from "../controllers/artworkController.js";

import { adminAuth } from "../middleware/adminAuth.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1 * 1024 * 1024 },
});

router.get("/", getAllArtwork);
router.get("/pinned", getPinnedArtwork);
router.get("/:id", getArtworkById);
router.post("/", adminAuth, upload.single("cover"), createArtwork);
router.patch("/:id/pin", adminAuth, togglePinArtwork);
router.delete("/:id", adminAuth, deleteArtwork);

export default router;