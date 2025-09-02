import express from "express";
import {
  registerUser,
  loginUser,
  validateRegister,
  validateLogin,
} from "../controllers/userController.js";

const router = express.Router();

router.post("/register", validateRegister, registerUser);
router.post("/login", validateLogin, loginUser);

export default router;
