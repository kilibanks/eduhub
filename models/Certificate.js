import { pool } from "../config/db.js";

const mapCert = (row) => ({
  id: row.id,
  userId: row.userId,
  courseId: row.courseId,
  message: row.message,
  issuedAt: row.issuedAt,
});

const create = async ({ userId, courseId, message = "Congratulations on completing the course!" }) => {
  const { rows } = await pool.query(
    `INSERT INTO certificates (user_id, course_id, message)
     VALUES ($1, $2, $3)
     RETURNING id, user_id AS "userId", course_id AS "courseId", message, issued_at AS "issuedAt"`,
    [userId, courseId, message]
  );
  return mapCert(rows[0]);
};

const findByUser = async (userId) => {
  const { rows } = await pool.query(
    `SELECT c.id, c.user_id AS "userId", c.course_id AS "courseId", c.message,
            c.issued_at AS "issuedAt", co.title AS "courseTitle"
     FROM certificates c
     JOIN courses co ON co.id = c.course_id
     WHERE c.user_id = $1
     ORDER BY c.issued_at DESC`,
    [userId]
  );
  return rows;
};

// Every certificate issued platform-wide (super admin overview)
const findAll = async () => {
  const { rows } = await pool.query(
    `SELECT c.id, c.user_id AS "userId", u.name AS "userName", u.email AS "userEmail",
            c.course_id AS "courseId", co.title AS "courseTitle",
            c.message, c.issued_at AS "issuedAt"
     FROM certificates c
     JOIN users u ON u.id = c.user_id
     JOIN courses co ON co.id = c.course_id
     ORDER BY c.issued_at DESC`
  );
  return rows;
};

export default { create, findByUser, findAll };
