import { Server } from "socket.io";
import db from "../config/db.js";

// Gunakan Map untuk performa lebih baik dibanding object literal
const connectedUsers = new Map();

export const initSocket = (server) => {
  const io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL || "http://localhost:3000" }
  });

  io.on("connection", (socket) => {
    handleSocketEvents(socket, io);
  });
};

const handleSocketEvents = (socket, io) => {
  console.log(`User connected: ${socket.id}`);

  // 1. Registrasi User
  socket.on("register", (userId) => {
    connectedUsers.set(userId, socket.id);
    socket.userId = userId; // Simpan di instance socket agar mudah diakses saat disconnect
  });

  // 2. Kirim Pesan
  socket.on("sendMessage", async (data) => {
    try {
      const { senderId, receiverId, message } = data;

      // Simpan ke DB (Gunakan query promise-based)
      await saveMessageToDb(senderId, receiverId, message);

      // Kirim real-time ke penerima jika sedang online
      const receiverSocketId = connectedUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("receiveMessage", { senderId, message });
      }
    } catch (error) {
      console.error("Failed to process message:", error);
      socket.emit("error", { message: "Gagal mengirim pesan" });
    }
  });

  // 3. Cleanup saat Disconnect
  socket.on("disconnect", () => {
    if (socket.userId) {
      connectedUsers.delete(socket.userId);
      console.log(`User ${socket.userId} removed from active list`);
    }
  });
};

// Helper function (Abstraksi Database)
const saveMessageToDb = async (sender, receiver, msg) => {
  const sql = "INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)";
  return db.promise().query(sql, [sender, receiver, msg]);
};