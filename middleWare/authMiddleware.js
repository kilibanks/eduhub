import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { pool } from "../config/db.js";

export const protect = async (req, res, next) => {
  try {
    const auth = req.headers.authorization || "";
    if (!auth.startsWith("Bearer "))
      return res.status(401).json({ message: "No token" });

    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id);
    if (!req.user) return res.status(401).json({ message: "User not found" });

    next();
  } catch (e) {
    return res.status(401).json({ message: "Invalid/expired token" });
  }
};

// Allows admin OR super_admin — use for things any admin-level user can view
export const adminOnly = (req, res, next) => {
  if (req.user?.role === "admin" || req.user?.role === "super_admin")
    return next();
  return res.status(403).json({ message: "Admin only" });
};

// Only the super admin — use for role management, creating/deleting
// courses, and assigning mini-admins
export const superAdminOnly = (req, res, next) => {
  if (req.user?.role === "super_admin") return next();
  return res.status(403).json({ message: "Super admin only" });
};

// Allows super_admin (always) OR an "admin" who is specifically assigned
// to the course in question. Expects the course id to be resolvable from
// req.params.courseId directly, OR req.body.courseId, OR (for module-scoped
// routes) req.params.moduleId — in which case it looks up the module's course.
export const courseAdminOnly = async (req, res, next) => {
  try {
    if (req.user?.role === "super_admin") return next();

    if (req.user?.role !== "admin")
      return res.status(403).json({ message: "Admin access required" });

    let courseId = req.params.courseId || req.body.courseId;

    // If we only have a moduleId (e.g. adding content to a module),
    // resolve it to the module's course_id
    if (!courseId && req.params.moduleId) {
      const { rows } = await pool.query(
        "SELECT course_id FROM modules WHERE id = $1",
        [req.params.moduleId]
      );
      if (rows.length === 0)
        return res.status(404).json({ message: "Module not found" });
      courseId = rows[0].course_id;
    }

    // If we only have a contentId (e.g. deleting a content item),
    // resolve it through module_content -> modules -> course_id
    if (!courseId && req.params.contentId) {
      const { rows } = await pool.query(
        `SELECT m.course_id FROM module_content mc
         JOIN modules m ON m.id = mc.module_id
         WHERE mc.id = $1`,
        [req.params.contentId]
      );
      if (rows.length === 0)
        return res.status(404).json({ message: "Content not found" });
      courseId = rows[0].course_id;
    }

    if (!courseId)
      return res.status(400).json({ message: "courseId could not be determined" });

    const { rows } = await pool.query(
      "SELECT 1 FROM course_admins WHERE course_id = $1 AND admin_id = $2",
      [courseId, req.user.id]
    );

    if (rows.length === 0)
      return res.status(403).json({ message: "Not assigned to this course" });

    next();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
