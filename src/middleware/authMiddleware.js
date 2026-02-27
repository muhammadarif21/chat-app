import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // 1. Cek keberadaan header
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Akses ditolak, token tidak valid" });
  }

  // 2. Ambil token dengan lebih aman
  const token = authHeader.split(" ")[1];

  // 3. Verifikasi token
  jwt.verify(token, process.env.JWT_SECRET || "fallback_secret", (err, decoded) => {
    if (err) {
      // Bedakan pesan error jika token kadaluwarsa (opsional tapi membantu frontend)
      const message = err.name === "TokenExpiredError" ? "Token kadaluwarsa" : "Token tidak valid";
      return res.status(401).json({ message });
    }

    // 4. Simpan data user ke dalam object request (req)
    req.userId = decoded.id;

    // 5. Lanjut ke controller berikutnya
    next();
  });
};