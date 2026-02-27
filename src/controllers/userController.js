import db from "../config/db.js";
import { promisify } from "util";

const queryPromise = promisify(db.query).bind(db);

export const getUserById = async (req, res) => {
  const { id } = req.params;

  try {
    // 1. Menggunakan SQL yang spesifik (Data Projection)
    const sql = "SELECT id, name FROM users WHERE id = ?";
    const results = await queryPromise(sql, [id]);

    // 2. Handling jika user tidak ditemukan
    if (results.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    // 3. Mengirimkan data tanpa membocorkan detail database
    const user = results[0];
    res.json(user);

  } catch (err) {
    // 4. Log error di server, kirim pesan umum ke klien
    console.error("Error getUserById:", err);
    res.status(500).json({ error: "Terjadi kesalahan pada server" });
  }
};