import "dotenv/config";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { initBot } from "./bot/index.js";
import routes from "./routes/v1.js";
import errorHandler from "./middleware/error.middleware.js";
import db from "./lib/database/db.js";
import configCors from "./middleware/cors.middleware.js";
import { auth } from "./lib/better-auth/auth.js";
import addSession from "./middleware/session.middleware.js";
import sessionValidator from "./middleware/unauthorized-access.middleware.js";

import { PORT } from "./lib/env.js";
import { setupSocketIO } from "./lib/socket/index.js";

const app = new Hono();

// Middleware stack
app.use(async (c, next) => {
  const timestamp = new Date().toISOString();
  const method = c.req.method;
  const url = c.req.url;

  console.log(`[${timestamp}] Incoming Request: ${method} ${url}`);
  const start = Date.now();

  await next();

  const duration = Date.now() - start;
  const status = c.res.status;
  console.log(
    `[${timestamp}] Outgoing Response: ${method} ${url} | Status: ${status} | Duration: ${duration}ms`,
  );
});
app.use(configCors);
app.use(addSession);
app.use(sessionValidator);

app.onError(errorHandler);

// Database
db();

// Auth Route
app.on(["POST", "GET"], "/api/auth/**", (c) => {
  return auth.handler(c.req.raw);
});

// Main Route
app.get("/", (c) => c.text("Welcome to the Telegram Bot API!"));

// Routes
app.route("/api", routes);

// Telegram Bot
initBot();

const server = serve(
  {
    fetch: app.fetch,
    port: PORT,
  },
  (info) => {
    console.log(`Server is running on port ${info.port}`);
  },
);

const io = setupSocketIO(server);

export { io };
