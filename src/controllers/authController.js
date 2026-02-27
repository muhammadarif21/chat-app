import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Gunakan utilitas promise agar bisa pakai async/await jika library db mendukung
const query = (sql, params) => {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (err, result) => {
      if (err) reject(err);
      resolve(result);
    });
  });
};

// REGISTER
export const register = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // 1. Hashing password secara asinkron (tidak memblokir server)
    const hashedPassword = await bcrypt.hash(password, 10);

    await query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashedPassword]
    );

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    // 2. Cek jika email sudah terdaftar (Duplicate Entry)
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: "Email sudah digunakan" });
    }
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// LOGIN
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const results = await query("SELECT * FROM users WHERE email = ?", [email]);

    if (results.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    const user = results[0];

    // 3. Bandingkan password secara asinkron
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Password salah" });
    }

    // 4. Gunakan SECRET_KEY dari .env
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET || "fallback_rahasia",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login success",
      token,
      user: { id: user.id, name: user.name }
    });
  } catch (err) {
    res.status(500).json({ error: "Terjadi kesalahan pada server" });
  }
};