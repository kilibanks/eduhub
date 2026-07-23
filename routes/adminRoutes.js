// routes/admin.js
import express from "express";
import { pool } from "../config/db.js";
import { protect, adminOnly, superAdminOnly } from "../middleware/authMiddleware.js";
import CourseAdmin from "../models/CourseAdmin.js";

const router = express.Router();

// Any admin-level user can view the member list
router.get("/users", protect, adminOnly, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, created_at AS "createdAt" FROM users ORDER BY created_at DESC',
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Only super admin can change roles directly
router.put("/users/:id/role", protect, superAdminOnly, async (req, res) => {
  try {
    const { role } = req.body;
    if (!["user", "admin", "super_admin"].includes(role))
      return res.status(400).json({ message: "Invalid role" });

    const { rows } = await pool.query(
      `UPDATE users SET role = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, name, email, role, created_at AS "createdAt"`,
      [role, req.params.id],
    );

    if (rows.length === 0) return res.status(404).json({ message: "User not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Super admin assigns a user as mini-admin for a specific course
router.post("/course-admins", protect, superAdminOnly, async (req, res) => {
  try {
    const { courseId, adminId } = req.body;
    if (!courseId || !adminId)
      return res.status(400).json({ message: "courseId and adminId required" });

    const assignment = await CourseAdmin.assign(courseId, adminId);
    if (!assignment)
      return res.status(409).json({ message: "Already assigned to this course" });

    res.status(201).json(assignment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Super admin removes a mini-admin's access to a course
router.delete("/course-admins", protect, superAdminOnly, async (req, res) => {
  try {
    const { courseId, adminId } = req.body;
    const removed = await CourseAdmin.unassign(courseId, adminId);
    if (!removed) return res.status(404).json({ message: "Assignment not found" });
    res.json({ message: "Access removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Super admin sees every course-admin assignment across the platform
router.get("/course-admins", protect, superAdminOnly, async (req, res) => {
  try {
    res.json(await CourseAdmin.findAll());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// A mini-admin checks which courses they themselves are assigned to
router.get("/course-admins/me", protect, adminOnly, async (req, res) => {
  try {
    res.json(await CourseAdmin.findByAdmin(req.user.id));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
