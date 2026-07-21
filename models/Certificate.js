import { pool } from "../config/db.js";

const mapCert = (row) => ({
  id: row.id,
  userId: row.userId,
  courseId: row.courseId,
  score: row.score,
  issuedAt: row.issuedAt,
});

const create = async ({ userId, courseId, score }) => {
  const { rows } = await pool.query(
    `INSERT INTO certificates (user_id, course_id, score)
     VALUES ($1, $2, $3)
     RETURNING id, user_id AS "userId", course_id AS "courseId", score, issued_at AS "issuedAt"`,
    [userId, courseId, score],
  );
  return mapCert(rows[0]);
};

const findByUser = async (userId) => {
  const { rows } = await pool.query(
    `SELECT c.id, c.user_id AS "userId", c.course_id AS "courseId", c.score,
            c.issued_at AS "issuedAt", co.title AS "courseTitle"
     FROM certificates c
     JOIN courses co ON co.id = c.course_id
     WHERE c.user_id = $1
     ORDER BY c.issued_at DESC`,
    [userId],
  );
  return rows;
};

export default { create, findByUser };
