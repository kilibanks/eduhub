import { pool } from "../config/db.js";

const mapModule = (row) => ({
  id: row.id,
  courseId: row.courseId,
  title: row.title,
  description: row.description,
  orderIndex: row.orderIndex,
  createdAt: row.createdAt,
});

const findByCourse = async (courseId) => {
  const { rows } = await pool.query(
    `SELECT id, course_id AS "courseId", title, description,
            order_index AS "orderIndex", created_at AS "createdAt"
     FROM modules WHERE course_id = $1 ORDER BY order_index ASC`,
    [courseId],
  );
  return rows.map(mapModule);
};

const findById = async (id) => {
  const { rows } = await pool.query(
    `SELECT id, course_id AS "courseId", title, description,
            order_index AS "orderIndex", created_at AS "createdAt"
     FROM modules WHERE id = $1`,
    [id],
  );
  return rows[0] ? mapModule(rows[0]) : null;
};

const create = async ({
  courseId,
  title,
  description = "",
  orderIndex = 0,
}) => {
  const { rows } = await pool.query(
    `INSERT INTO modules (course_id, title, description, order_index)
     VALUES ($1, $2, $3, $4)
     RETURNING id, course_id AS "courseId", title, description,
               order_index AS "orderIndex", created_at AS "createdAt"`,
    [courseId, title, description, orderIndex],
  );
  return mapModule(rows[0]);
};

export default { findByCourse, findById, create };
