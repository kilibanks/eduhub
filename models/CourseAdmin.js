import { pool } from "../config/db.js";

const mapAssignment = (row) => ({
  id: row.id,
  courseId: row.courseId,
  courseTitle: row.courseTitle,
  adminId: row.adminId,
  adminName: row.adminName,
  adminEmail: row.adminEmail,
  assignedAt: row.assignedAt,
});

// Assign a user as course admin for a given course.
// Also promotes the user's role to "admin" if they're currently a plain "user".
const assign = async (courseId, adminId) => {
  await pool.query(
    `UPDATE users SET role = 'admin', updated_at = CURRENT_TIMESTAMP
     WHERE id = $1 AND role = 'user'`,
    [adminId]
  );

  const { rows } = await pool.query(
    `INSERT INTO course_admins (course_id, admin_id)
     VALUES ($1, $2)
     ON CONFLICT (course_id, admin_id) DO NOTHING
     RETURNING id, course_id AS "courseId", admin_id AS "adminId", assigned_at AS "assignedAt"`,
    [courseId, adminId]
  );

  return rows[0] || null; // null means it already existed
};

const unassign = async (courseId, adminId) => {
  const { rowCount } = await pool.query(
    "DELETE FROM course_admins WHERE course_id = $1 AND admin_id = $2",
    [courseId, adminId]
  );
  return rowCount > 0;
};

// All courses a given admin is assigned to
const findByAdmin = async (adminId) => {
  const { rows } = await pool.query(
    `SELECT ca.id, ca.course_id AS "courseId", co.title AS "courseTitle",
            ca.admin_id AS "adminId", ca.assigned_at AS "assignedAt"
     FROM course_admins ca
     JOIN courses co ON co.id = ca.course_id
     WHERE ca.admin_id = $1
     ORDER BY ca.assigned_at DESC`,
    [adminId]
  );
  return rows.map(mapAssignment);
};

// Everyone assigned across all courses (for super admin overview)
const findAll = async () => {
  const { rows } = await pool.query(
    `SELECT ca.id, ca.course_id AS "courseId", co.title AS "courseTitle",
            ca.admin_id AS "adminId", u.name AS "adminName", u.email AS "adminEmail",
            ca.assigned_at AS "assignedAt"
     FROM course_admins ca
     JOIN courses co ON co.id = ca.course_id
     JOIN users u ON u.id = ca.admin_id
     ORDER BY co.title ASC, ca.assigned_at DESC`
  );
  return rows.map(mapAssignment);
};

export default { assign, unassign, findByAdmin, findAll };
