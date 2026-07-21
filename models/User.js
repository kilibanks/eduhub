import { pool } from "../config/db.js";

const mapUser = (row) => ({
  id: row.id,
  _id: row.id,
  name: row.name,
  email: row.email,
  password: row.password,
  role: row.role,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});

const findByEmail = async (email, includePassword = false) => {
  const columns = includePassword
    ? 'id, name, email, password, role, created_at AS "createdAt", updated_at AS "updatedAt"'
    : 'id, name, email, role, created_at AS "createdAt", updated_at AS "updatedAt"';

  const { rows } = await pool.query(
    `SELECT ${columns} FROM users WHERE email = $1`,
    [email],
  );

  return rows[0] ? mapUser(rows[0]) : null;
};

const findById = async (id) => {
  const { rows } = await pool.query(
    'SELECT id, name, email, role, created_at AS "createdAt", updated_at AS "updatedAt" FROM users WHERE id = $1',
    [id],
  );

  return rows[0] ? mapUser(rows[0]) : null;
};

const create = async ({ name, email, password, role = "user" }) => {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at AS "createdAt", updated_at AS "updatedAt"`,
    [name, email, password, role],
  );

  return rows[0] ? mapUser(rows[0]) : null;
};

export default { findByEmail, findById, create };
