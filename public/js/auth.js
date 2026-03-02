const API = "http://localhost:3000/api/auth";

// Helper untuk validasi dasar
const isValid = (email, password) => email && password.length >= 6;

async function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!isValid(email, password)) {
    return alert("Email dan password (min 6 karakter) wajib diisi!");
  }

  try {
    // Berikan feedback bahwa proses sedang berjalan
    console.log("Logging in...");

    const res = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Gagal login");
    }

    // Simpan data ke localStorage
    localStorage.setItem("token", data.token);
    localStorage.setItem("userId", data.user.id);
    localStorage.setItem("username", data.user.name);

    window.location.href = "user.html";
  } catch (err) {
    alert(err.message);
    console.error("Login Error:", err);
  }
}

async function register() {
  const name = document.getElementById("name")?.value || "User Baru"; // Ambil dari input jika ada
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  /*if (!isValid(email, password)) {
    return alert("Data tidak valid!");
  }*/

  try {
    const res = await fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.message || "Gagal registrasi");

    alert("Registrasi berhasil! Silakan login.");
    // Opsional: langsung arahkan ke form login
  } catch (err) {
    alert(err.message);
    console.error("Register Error:", err);
  }
}