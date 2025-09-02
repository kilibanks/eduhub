import express from "express";
import {
  createCourse,
  getCourses,
  validateCourse,
} from "../controllers/courseController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getCourses);
router.post("/", protect, adminOnly, validateCourse, createCourse);

export default router;
