import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import ModuleContent from "../models/ModuleContent.js";
import { protect, courseAdminOnly } from "../middleware/authMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.join(__dirname, "..", "uploads");

// Make sure the uploads folder exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const ALLOWED_TYPES = {
  video: ["video/mp4", "video/webm", "video/ogg"],
  audio: ["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg"],
  image: ["image/jpeg", "image/png", "image/webp", "image/gif"],
};

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200MB cap — adjust as needed
  fileFilter: (req, file, cb) => {
    const contentType = req.body.type;
    const allowed = ALLOWED_TYPES[contentType];
    if (!allowed) {
      // "note" type shouldn't have a file at all — let it through,
      // the route handler below will just ignore any file for notes
      return cb(null, true);
    }
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error(`Invalid file type for ${contentType}: ${file.mimetype}`));
    }
    cb(null, true);
  },
});

const router = express.Router();

// Admin adds a content item to a module — either uploads a file OR
// provides an externalUrl (link) OR provides noteText, depending on type.
router.post(
  "/:moduleId/content",
  protect,
  courseAdminOnly,
  upload.single("file"),
  async (req, res) => {
    try {
      const { moduleId } = req.params;
      const { type, title, externalUrl, noteText, orderIndex } = req.body;

      if (!type || !["video", "audio", "image", "note"].includes(type)) {
        return res.status(400).json({
          message: "type must be one of: video, audio, image, note",
        });
      }
      if (!title) {
        return res.status(400).json({ message: "title is required" });
      }

      const filePath = req.file ? req.file.filename : null;

      if (type === "note" && !noteText) {
        return res.status(400).json({ message: "noteText is required for notes" });
      }
      if (type !== "note" && !filePath && !externalUrl) {
        return res.status(400).json({
          message: `Provide either a file upload or an externalUrl for ${type} content`,
        });
      }

      const content = await ModuleContent.create({
        moduleId,
        type,
        title,
        filePath,
        externalUrl: externalUrl || null,
        noteText: noteText || null,
        orderIndex: orderIndex ? Number(orderIndex) : 0,
      });

      res.status(201).json(content);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// Anyone logged in (students + admin) can view a module's content
router.get("/:moduleId/content", protect, async (req, res) => {
  try {
    const content = await ModuleContent.findByModule(req.params.moduleId);
    res.json(content);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin deletes a content item
router.delete("/content/:contentId", protect, courseAdminOnly, async (req, res) => {
  try {
    const deleted = await ModuleContent.remove(req.params.contentId);
    if (!deleted) return res.status(404).json({ message: "Content not found" });
    res.json({ message: "Content deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
