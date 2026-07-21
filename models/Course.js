import { pool } from "../config/db.js";

const mapCourse = (row) => ({
  id: row.id,
  _id: row.id,
  title: row.title,
  description: row.description,
  image: row.image,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});

const findAll = async () => {
  const { rows } = await pool.query(
    'SELECT id, title, description, image, created_at AS "createdAt", updated_at AS "updatedAt" FROM courses ORDER BY created_at DESC',
  );

  return rows.map(mapCourse);
};

const findById = async (id) => {
  const { rows } = await pool.query(
    'SELECT id, title, description, image, created_at AS "createdAt", updated_at AS "updatedAt" FROM courses WHERE id = $1',
    [id],
  );

  return rows[0] ? mapCourse(rows[0]) : null;
};

const create = async ({ title, description, image = "" }) => {
  const { rows } = await pool.query(
    `INSERT INTO courses (title, description, image)
     VALUES ($1, $2, $3)
     RETURNING id, title, description, image, created_at AS "createdAt", updated_at AS "updatedAt"`,
    [title, description, image],
  );

  return rows[0] ? mapCourse(rows[0]) : null;
};

export default { findAll, findById, create };
