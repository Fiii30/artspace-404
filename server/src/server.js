import express from "express";
import cors from "cors";
import multer from "multer";
import "dotenv/config";

import artworkRoutes from "./routes/artworkRoutes.js";
import mediaRoutes from "./routes/mediaRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import collectionRoutes from "./routes/collectionsRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({ success: true, message: "PGM API is running" });
});

app.use("/api/artwork", artworkRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/collections", collectionRoutes);
app.use("/api/categories", categoryRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan.",
  });
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "Ukuran file melebihi batas (foto/cover maks. 1 MB, video maks. 10 MB).",
    });
  }

  return next(err);
});

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`PGM API berjalan di http://localhost:${port}`);
});
