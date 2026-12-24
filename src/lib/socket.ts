import { io, type Socket } from "socket.io-client";
import { auth } from "./auth";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    const url = (import.meta as ImportMeta & { env?: { VITE_SOCKET_URL?: string } }).env?.VITE_SOCKET_URL || undefined;
    socket = io(url, {
      autoConnect: false,
      withCredentials: true,
      auth: (cb) => cb({ token: auth.getToken() }),
    });
  }
  return socket;
}

export function connectSocket(): Socket {
  const s = getSocket();
  // refresh token on reconnect
  s.auth = { token: auth.getToken() };
  if (!s.connected) s.connect();
  return s;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
