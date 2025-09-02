import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Course from "../models/Course.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

dotenv.config();
await connectDB();

const run = async () => {
  try {
    await Course.deleteMany({});
    await User.deleteMany({});

    const admin = await User.create({
      name: "Admin",
      email: "admin@kilihub.test",
      password: await bcrypt.hash("admin123", 10),
      role: "admin",
    });

    const courses = await Course.insertMany([
      {
        title: "Introduction to CBC",
        description: "Foundations and principles of CBC.",
      },
      {
        title: "Assessment in CBC",
        description: "Practical assessment strategies.",
      },
      {
        title: "Digital Tools for CBC",
        description: "Leverage ICT for learning.",
      },
    ]);

    console.log("Seeded:", { admin: admin.email, courses: courses.length });
  } catch (e) {
    console.error(e);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

run();
