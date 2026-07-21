import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import connectDB, { pool } from "../config/db.js";

dotenv.config();
await connectDB();

const run = async () => {
  try {
    await pool.query("DELETE FROM certificates");
    await pool.query("DELETE FROM courses");
    await pool.query("DELETE FROM users");

    const admin = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, email`,
      [
        "Admin",
        "admin@kilihub.test",
        await bcrypt.hash("admin123", 10),
        "admin",
      ],
    );

    const courses = await pool.query(
      `INSERT INTO courses (title, description)
       VALUES ($1, $2), ($3, $4), ($5, $6)
       RETURNING id`,
      [
        "Introduction to CBC",
        "Foundations and principles of CBC.",
        "Assessment in CBC",
        "Practical assessment strategies.",
        "Digital Tools for CBC",
        "Leverage ICT for learning.",
      ],
    );

    console.log("Seeded:", {
      admin: admin.rows[0].email,
      courses: courses.rowCount,
    });
  } catch (e) {
    console.error(e);
  } finally {
    await pool.end();
    process.exit(0);
  }
};

run();
