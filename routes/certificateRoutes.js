import express from "express";
import Certificate from "../models/Certificate.js";
import ModuleProgress from "../models/ModuleProgress.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import pool from "../config/db.js";

const router = express.Router();

// Admin issues a certificate — only if all modules are completed
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { userId, courseId, message } = req.body;
    if (!userId || !courseId)
      return res.status(400).json({ message: "userId and courseId required" });

    const allDone = await ModuleProgress.allModulesCompleted(userId, courseId);
    if (!allDone)
      return res
        .status(400)
        .json({ message: "Student hasn't completed all modules yet" });

    res
      .status(201)
      .json(await Certificate.create({ userId, courseId, message }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin views all issued certificates across all users
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT c.id, c.user_id AS "userId", u.name AS "userName", u.email AS "userEmail",
              c.course_id AS "courseId", co.title AS "courseTitle",
              c.message, c.issued_at AS "issuedAt"
       FROM certificates c
       JOIN users u ON u.id = c.user_id
       JOIN courses co ON co.id = c.course_id
       ORDER BY c.issued_at DESC`
    );
    res.json(rows);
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
