import { io } from "socket.io-client";

const URL = import.meta.env.VITE_SOCKET_URL || "http://127.0.0.1:3001";

export const socket = io(URL, {
  transports: ["websocket"],
  autoConnect: false, 
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 500,
  reconnectionDelayMax: 2000,
});

// Logging optional (boleh dipakai)
socket.on("connect", () => {
  console.log("🟢 Connected to realtime server:", socket.id);
});

socket.on("disconnect", (reason) => {
  console.log("🔴 Realtime disconnected:", reason);
});

socket.on("connect_error", (err) => {
  console.log("⚠️ Realtime connect_error:", err.message);
});
