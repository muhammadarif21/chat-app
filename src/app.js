import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();

// --- 1. Middleware ---
app.use(cors({
  origin: process.env.CLIENT_URL || "*", // Batasi origin di production
  methods: ["GET", "POST", "PUT", "DELETE"]
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Penting jika menerima form-data
app.use(express.static("public"));

// --- 2. Routes ---
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "API is healthy 🚀" });
});

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);

// --- 3. Handle 404 (Not Found) ---
app.use((req, res) => {
  res.status(404).json({ message: "Route tidak ditemukan" });
});

// --- 4. Global Error Handler ---
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || "Internal Server Error",
    // Hanya tampilkan stack trace saat development
    stack: process.env.NODE_ENV === "development" ? err.stack : null,
  });
});

export default app;