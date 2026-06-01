import { io } from "socket.io-client";

// Standalone connection to the backend Socket.IO server (not proxied — connects
// directly; CORS on the server allows the dev origin). Shared singleton.
const URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3000";

const socket = io(URL, {
  withCredentials: true,
  autoConnect: true,
  transports: ["websocket", "polling"],
});

export default socket;
