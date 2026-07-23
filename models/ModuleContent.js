import { pool } from "../config/db.js";

const mapContent = (row) => ({
  id: row.id,
  moduleId: row.moduleId,
  type: row.type,
  title: row.title,
  fileUrl: row.filePath ? `/uploads/${row.filePath}` : null,
  externalUrl: row.externalUrl,
  noteText: row.noteText,
  orderIndex: row.orderIndex,
  createdAt: row.createdAt,
});

const findByModule = async (moduleId) => {
  const { rows } = await pool.query(
    `SELECT id, module_id AS "moduleId", type, title,
            file_path AS "filePath", external_url AS "externalUrl",
            note_text AS "noteText", order_index AS "orderIndex",
            created_at AS "createdAt"
     FROM module_content
     WHERE module_id = $1
     ORDER BY order_index ASC, created_at ASC`,
    [moduleId]
  );
  return rows.map(mapContent);
};

const create = async ({
  moduleId,
  type,
  title,
  filePath = null,
  externalUrl = null,
  noteText = null,
  orderIndex = 0,
}) => {
  const { rows } = await pool.query(
    `INSERT INTO module_content
      (module_id, type, title, file_path, external_url, note_text, order_index)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, module_id AS "moduleId", type, title,
               file_path AS "filePath", external_url AS "externalUrl",
               note_text AS "noteText", order_index AS "orderIndex",
               created_at AS "createdAt"`,
    [moduleId, type, title, filePath, externalUrl, noteText, orderIndex]
  );
  return mapContent(rows[0]);
};

const remove = async (id) => {
  const { rowCount } = await pool.query(
    "DELETE FROM module_content WHERE id = $1",
    [id]
  );
  return rowCount > 0;
};

export default { findByModule, create, remove };
