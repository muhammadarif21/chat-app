const API = "http://localhost:3000";

// State Global
const userId = localStorage.getItem("userId");
const username = localStorage.getItem("username") || "Anonymous";
const params = new URLSearchParams(window.location.search);
const selectedUser = params.get("userId");

// DOM Elements
const chatBox = document.getElementById("chatBox");
const messageInput = document.getElementById("message");
const sendBtn = document.getElementById("sendBtn");
const receiverNameEl = document.getElementById("receiverName");

// Initialize Socket
const socket = io(API);

document.addEventListener("DOMContentLoaded", () => {
  if (!userId) {
    alert("User belum login!");
    window.location.href = "login.html"; // Redirect jika perlu
    return;
  }

  if (!selectedUser) {
    alert("Pilih user terlebih dahulu!");
    return;
  }

  // Event Listeners
  sendBtn.addEventListener("click", sendMessage);

  const messageInput = document.getElementById("message");

  // Fungsi untuk mengatur tinggi otomatis
  function autoResize() {
    messageInput.style.height = 'auto'; // Reset tinggi dulu
    messageInput.style.height = messageInput.scrollHeight + 'px'; // Set ke tinggi konten
  }

  // Event Listener saat mengetik
  messageInput.addEventListener("input", autoResize);

  messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
      // Setelah kirim, reset tinggi ke semula
      messageInput.style.height = 'auto';
    }
  });

  // Socket Register
  socket.emit("register", userId);

  // Initial Data
  loadMessages();
  loadReceiverName();
});

// ==========================
// SOCKET RECEIVE
// ==========================
socket.on("receiveMessage", (data) => {
  // Hanya tampilkan jika pesan dari orang yang sedang kita ajak bicara
  if (data.senderId == selectedUser) {
    addMessage(data.message, "other", data.senderName);
  }
});

// ==========================
// SEND MESSAGE
// ==========================
async function sendMessage() {
  const message = messageInput.value.trim();
  if (!message || !selectedUser) return;

  const payload = {
    senderId: userId,
    senderName: username,
    receiverId: selectedUser,
    message
  };

  try {
    // 1. Simpan ke Database
    await fetch(`${API}/api/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    // 2. Beritahu Server via Socket
    socket.emit("sendMessage", payload);

    // 3. Update UI
    addMessage(message, "me", "");
    messageInput.value = "";
  } catch (err) {
    console.error("Gagal mengirim pesan:", err);
    alert("Koneksi error, gagal mengirim pesan.");
  }
}

// ==========================
// LOAD HISTORY & USER
// ==========================
async function loadMessages() {
  try {
    const res = await fetch(`${API}/api/messages?senderId=${userId}&receiverId=${selectedUser}`);
    const messages = await res.json();

    chatBox.innerHTML = "";
    messages.forEach((msg) => {
      const isMe = msg.sender_id == userId;
      const nameToDisplay = isMe ? "You" : msg.sender_name;
      addMessage(msg.message, isMe ? "me" : "other", nameToDisplay);
    });
  } catch (err) {
    console.error("Error loadMessages:", err);
  }
}

async function loadReceiverName() {
  try {
    const res = await fetch(`${API}/api/users/${selectedUser}`);
    if (!res.ok) throw new Error("User tidak ditemukan");
    const user = await res.json();
    receiverNameEl.innerText = `${user.name}`;
  } catch (err) {
    receiverNameEl.innerText = "User tidak ditemukan";
  }
}

// ==========================
// UI HELPER
// ==========================
function addMessage(text, side = "me", name = "") {
  // 1. Buat Wrapper Baris
  const wrapper = document.createElement("div");
  wrapper.className = `message-row ${side}`; // Menggunakan class .message-row .me atau .other

  // 2. Buat Bubble Pesan
  const bubble = document.createElement("div");
  // PENTING: Gunakan class 'message' agar CSS white-space: pre-wrap bekerja
  bubble.className = `message ${side}`;

  // 3. Tambahkan Nama Pengirim (jika ada)
  if (name) {
    const nameTag = document.createElement("div");
    nameTag.className = "message-name";
    nameTag.textContent = name;
    bubble.appendChild(nameTag);
  }

  // 4. Tambahkan Isi Pesan
  const textNode = document.createElement("div");
  textNode.textContent = text;
  // TextContent menjaga karakter \n (baris baru) agar tidak hilang

  bubble.appendChild(textNode);
  wrapper.appendChild(bubble);
  chatBox.appendChild(wrapper);

  // 5. Auto-scroll ke paling bawah
  chatBox.scrollTop = chatBox.scrollHeight;
}
