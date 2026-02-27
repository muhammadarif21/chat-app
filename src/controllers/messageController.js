import db from "../config/db.js";
import { promisify } from "util";

// Mengubah db.query menjadi berbasis Promise agar bisa pakai async/await
const queryPromise = promisify(db.query).bind(db);

export const getMessages = async (req, res) => {
  const { senderId, receiverId } = req.query;

  // Validasi input sederhana
  if (!senderId || !receiverId) {
    return res.status(400).json({ message: "Sender ID dan Receiver ID diperlukan" });
  }

  const sql = `
    SELECT m.*, u.name AS sender_name
    FROM messages m
    JOIN users u ON m.sender_id = u.id
    WHERE (sender_id = ? AND receiver_id = ?)
       OR (sender_id = ? AND receiver_id = ?)
    ORDER BY m.created_at ASC
  `;

  try {
    const results = await queryPromise(sql, [senderId, receiverId, receiverId, senderId]);
    res.json(results);
  } catch (err) {
    console.error("Error fetching messages:", err);
    res.status(500).json({ error: "Gagal mengambil riwayat pesan" });
  }
};

export const sendMessage = async (req, res) => {
  const { senderId, receiverId, message } = req.body;

  // Validasi agar tidak mengirim pesan kosong
  if (!message || message.trim() === "") {
    return res.status(400).json({ message: "Isi pesan tidak boleh kosong" });
  }

  const sql = "INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)";

  try {
    const result = await queryPromise(sql, [senderId, receiverId, message]);
    res.status(201).json({
      message: "Pesan berhasil disimpan",
      id: result.insertId
    });
  } catch (err) {
    console.error("DB ERROR on sendMessage:", err);
    res.status(500).json({ error: "Gagal menyimpan pesan ke database" });
  }
};