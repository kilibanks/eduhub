import express from "express";
import Certificate from "../models/Certificate.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin issues a certificate to a user for a course
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { userId, courseId, score } = req.body;
    if (!userId || !courseId || score === undefined)
      return res
        .status(400)
        .json({ message: "userId, courseId, score required" });
    res.status(201).json(await Certificate.create({ userId, courseId, score }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Logged-in user views their own certificates
router.get("/me", protect, async (req, res) => {
  try {
    res.json(await Certificate.findByUser(req.user.id));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
