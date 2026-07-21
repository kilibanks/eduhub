import { Router } from "express";
import { handleRegister, handleLogin } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { pool } from "../config/db.js";

const userRouter = Router();

userRouter.route("/register").post(handleRegister);
userRouter.route("/login").post(handleLogin);

// View own profile
userRouter.get("/me", protect, async (req, res) => {
  res.json(req.user);
});

// Update own profile (name/email only)
userRouter.put("/me", protect, async (req, res) => {
  try {
    const { name, email } = req.body;
    const { rows } = await pool.query(
      `UPDATE users
       SET name = COALESCE($1, name),
           email = COALESCE($2, email),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, name, email, role, created_at AS "createdAt", updated_at AS "updatedAt"`,
      [name, email, req.user.id],
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default userRouter;
