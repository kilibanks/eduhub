import express from "express";
import Course from "../models/Course.js";
import { protect, superAdminOnly, courseAdminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public — anyone can browse courses
router.get("/", async (req, res) => {
  try {
    res.json(await Course.findAll());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Only super admin creates new courses
router.post("/", protect, superAdminOnly, async (req, res) => {
  try {
    const { title, description, image } = req.body;
    if (!title || !description)
      return res.status(400).json({ message: "Title and description required" });
    res.status(201).json(await Course.create({ title, description, image }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Super admin OR the mini-admin assigned to this specific course
router.put("/:id", protect, courseAdminOnly, async (req, res) => {
  try {
    const updated = await Course.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: "Course not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Only super admin deletes courses
router.delete("/:id", protect, superAdminOnly, async (req, res) => {
  try {
    const deleted = await Course.remove(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Course not found" });
    res.json({ message: "Course deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
