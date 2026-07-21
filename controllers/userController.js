import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const handleRegister = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existing = await User.findByEmail(email);
    if (existing) {
      return res.status(409).json({ message: "Email already in use" });
    }
    const hashed = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashed });
    res.status(201).json({ message: "Account created" });
  } catch (error) {
    res.status(500).json({ message: "Registration failed" });
  }
};

export const handleLogin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findByEmail(email, true);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: "Incorrect password" });
    }
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });
    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed" });
  }
};
