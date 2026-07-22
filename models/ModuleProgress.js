import { pool } from "../config/db.js";

const mapProgress = (row) => ({
  id: row.id,
  userId: row.userId,
  moduleId: row.moduleId,
  moduleTitle: row.moduleTitle,
  score: row.score,
  completed: row.completed,
  submittedAt: row.submittedAt,
});

// Called when a student completes a module/assignment
const upsertScore = async ({ userId, moduleId, score, completed = true }) => {
  const { rows } = await pool.query(
    `INSERT INTO module_progress (user_id, module_id, score, completed, submitted_at)
     VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
     ON CONFLICT (user_id, module_id)
     DO UPDATE SET score = $3, completed = $4, submitted_at = CURRENT_TIMESTAMP,
                   updated_at = CURRENT_TIMESTAMP
     RETURNING id, user_id AS "userId", module_id AS "moduleId", score, completed,
               submitted_at AS "submittedAt"`,
    [userId, moduleId, score, completed],
  );
  return mapProgress(rows[0]);
};

// Student views their own scores across a course's modules
const findByUserAndCourse = async (userId, courseId) => {
  const { rows } = await pool.query(
    `SELECT mp.id, mp.user_id AS "userId", mp.module_id AS "moduleId",
            m.title AS "moduleTitle", mp.score, mp.completed,
            mp.submitted_at AS "submittedAt"
     FROM module_progress mp
     JOIN modules m ON m.id = mp.module_id
     WHERE mp.user_id = $1 AND m.course_id = $2
     ORDER BY m.order_index ASC`,
    [userId, courseId],
  );
  return rows.map(mapProgress);
};

// Check if all modules in a course are completed (used before issuing certificate)
const allModulesCompleted = async (userId, courseId) => {
  const { rows } = await pool.query(
    `SELECT m.id,
            COALESCE(mp.completed, FALSE) AS completed
     FROM modules m
     LEFT JOIN module_progress mp ON mp.module_id = m.id AND mp.user_id = $1
     WHERE m.course_id = $2`,
    [userId, courseId],
  );
  if (rows.length === 0) return false;
  return rows.every((r) => r.completed);
};

export default { upsertScore, findByUserAndCourse, allModulesCompleted };
