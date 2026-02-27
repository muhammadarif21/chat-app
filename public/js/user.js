const API = "http://localhost:3000/api";
const userId = localStorage.getItem("userId");
const userListContainer = document.getElementById("userList");

document.addEventListener("DOMContentLoaded", init);

function init() {
  if (!userListContainer) return;
  loadUsers();
}

// ==========================
// FETCH USERS
// ==========================
async function loadUsers() {
  try {
    const users = await fetchUsers();
    renderUsers(users);
  } catch (error) {
    handleError(error);
  }
}

async function fetchUsers() {
  const response = await fetch(`${API}/users`);
  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }
  return response.json();
}

// ==========================
// RENDER UI
// ==========================
function renderUsers(users) {
  userListContainer.innerHTML = "";

  users
    .filter(user => String(user.id) !== String(userId))
    .forEach(user => {
      const userItem = createUserItem(user);
      userListContainer.appendChild(userItem);
    });
}

// ==========================
// CREATE COMPONENT
// ==========================
function createUserItem(user) {
  const div = document.createElement("div");
  div.classList.add("user-item");

  div.appendChild(createAvatar(user.name));
  div.appendChild(createUserInfo(user.name));

  div.addEventListener("click", () => goToChat(user.id));

  return div;
}

function createAvatar(name) {
  const avatar = document.createElement("div");
  avatar.classList.add("avatar");
  avatar.textContent = name.charAt(0).toUpperCase();
  return avatar;
}

function createUserInfo(name) {
  const wrapper = document.createElement("div");
  wrapper.classList.add("user-info");

  const userName = document.createElement("div");
  userName.classList.add("user-name");
  userName.textContent = name;

  const status = document.createElement("div");
  status.classList.add("user-status");
  status.textContent = "Klik untuk chat";

  wrapper.appendChild(userName);
  wrapper.appendChild(status);

  return wrapper;
}

// ==========================
// NAVIGATION
// ==========================
function goToChat(receiverId) {
  window.location.href = `chat.html?userId=${receiverId}`;
}

// ==========================
// ERROR HANDLING
// ==========================
function handleError(error) {
  console.error("Error loadUsers:", error);

  userListContainer.innerHTML = `
    <div class="text-center text-danger p-3">
      Gagal memuat daftar user
    </div>
  `;
}