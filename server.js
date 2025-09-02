import express from "express";
import dotenv from "dotenv";
import cors from "cors"; // ✅ import cors
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";

dotenv.config();
connectDB();

const app = express();

// ✅ Enable CORS (allow requests from frontend)
app.use(cors({ origin: "http://localhost:5173" })); // frontend URL

app.use(express.json());

// Routes
app.use("/api/users", userRoutes);
app.use("/api/courses", courseRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
