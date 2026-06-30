// frontend/src/lib/socket.ts
import { io } from "socket.io-client";

// autoConnect: false impede que conecte antes do login
export const socket = io("http://localhost:3000", {
  autoConnect: false,
});
