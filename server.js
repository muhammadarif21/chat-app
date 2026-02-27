import http from "http";
import app from "./src/app.js";
import { Server } from "socket.io";

const server = http.createServer(app);

const PORT = 3000;

const io = new Server(server, {
  cors: { origin: "*" }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});