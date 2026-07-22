import express from "express";
import Module from "../models/Module.js";
import ModuleProgress from "../models/ModuleProgress.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin creates a module under a course
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { courseId, title, description, orderIndex } = req.body;
    if (!courseId || !title)
      return res.status(400).json({ message: "courseId and title required" });
    res
      .status(201)
      .json(await Module.create({ courseId, title, description, orderIndex }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// List modules for a course (public)
router.get("/course/:courseId", async (req, res) => {
  try {
    res.json(await Module.findByCourse(req.params.courseId));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Student submits/completes a module assignment — records score
router.post("/:moduleId/submit", protect, async (req, res) => {
  try {
    const { score } = req.body;
    if (score === undefined || score < 0 || score > 100)
      return res
        .status(400)
        .json({ message: "Score must be between 0 and 100" });

    const progress = await ModuleProgress.upsertScore({
      userId: req.user.id,
      moduleId: req.params.moduleId,
      score,
      completed: true,
    });
    res.json(progress);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Student views their own scores for a course's modules
router.get("/course/:courseId/my-progress", protect, async (req, res) => {
  try {
    res.json(
      await ModuleProgress.findByUserAndCourse(
        req.user.id,
        req.params.courseId,
      ),
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
