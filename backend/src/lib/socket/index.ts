import { Server } from "socket.io";
import { CLIENT_DOMAIN } from "../env.js";
import type { ServerType } from "@hono/node-server";

export const setupSocketIO = (server: ServerType) => {
  const io = new Server(server, {
    cors: {
      origin: CLIENT_DOMAIN,
      methods: ["GET", "POST", "OPTIONS"],
      credentials: true,
    },
  });

  // WebSocket Connection Setup
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("join", (key) => {
      socket.join(key);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
};
