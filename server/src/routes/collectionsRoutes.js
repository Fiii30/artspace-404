import { Router } from "express";
import multer from "multer";
import { adminAuth } from "../middleware/adminAuth.js";
import {
  getCollections,
  getCollectionById,
  createCollection,
  setCollectionArtworks,
  addCollectionMedia,
  deleteCollection,
} from "../controllers/collectionController.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

router.get("/", getCollections);
router.get("/:id", getCollectionById);

router.post("/", adminAuth, createCollection);
router.put("/:id/artworks", adminAuth, setCollectionArtworks);
router.post("/:id/media", adminAuth, upload.single("file"), addCollectionMedia);
router.delete("/:id", adminAuth, deleteCollection);

export default router;
