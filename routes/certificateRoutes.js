import express from "express";
import Certificate from "../models/Certificate.js";
import ModuleProgress from "../models/ModuleProgress.js";
import { protect, courseAdminOnly, superAdminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Super admin OR the mini-admin assigned to this course can issue a
// certificate — only if all modules are completed
router.post("/", protect, courseAdminOnly, async (req, res) => {
  try {
    const { userId, courseId, message } = req.body;
    if (!userId || !courseId)
      return res.status(400).json({ message: "userId and courseId required" });

    const allDone = await ModuleProgress.allModulesCompleted(userId, courseId);
    if (!allDone)
      return res.status(400).json({ message: "Student hasn't completed all modules yet" });

    res.status(201).json(await Certificate.create({ userId, courseId, message }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Only super admin sees the full platform-wide certificate overview
router.get("/", protect, superAdminOnly, async (req, res) => {
  try {
    res.json(await Certificate.findAll());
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
