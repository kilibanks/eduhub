import { body, validationResult } from "express-validator";
import Course from "../models/Course.js";

export const getCourses = async (_req, res) => {
  const courses = await Course.find().sort({ createdAt: -1 });
  res.json(courses);
};

export const validateCourse = [
  body("title").trim().notEmpty(),
  body("description").optional().isString(),
  body("image").optional().isString(),
];

export const createCourse = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  const { title, description, image } = req.body;
  const course = await Course.create({ title, description, image });
  res.status(201).json(course);
};
