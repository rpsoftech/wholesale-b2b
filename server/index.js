/* eslint-disable no-undef */
import "dotenv/config";
import express from "express";
import cors from "cors";
import session from "express-session";
import pgSession from "connect-pg-simple";
import pkg from "pg";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import http from "http";
import { Server as SocketIOServer } from "socket.io";

import apiRoutes from "./modules/index.js";
import { allowedOrigins } from "./config/allowedOrigin.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { initializeRedis } from "./utils/redisClient.js";
import mailTransporter from "./utils/nodeMailer.js";

const { Pool } = pkg;
const port = process.env.PORT || 8000;

// Initialize Express
const app = express();

// Create HTTP server (required for Socket.IO)
const server = http.createServer(app);

// PostgreSQL connection pool
const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Express Session Middleware
app.use(
  session({
    store: new (pgSession(session))({
      pool: pgPool, // Connection pool for session storage
      tableName: "Session", // Session table name
    }),
    secret: process.env.SESSION_SECRET_KEY || "your-secret-key", // Use env variable for secret
    resave: false, // Don't save session if unmodified
    saveUninitialized: false, // Don't create session until something is stored
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 day session
    },
  })
);

// Middleware
app.use(morgan("dev"));
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/v1", apiRoutes);

// Test Route
app.get("/", (req, res) => {
  res.status(200).json("Server started successfully!");
});

// Global Error Handler
app.use(errorHandler);

// Socket setup........................
const io = new SocketIOServer(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("Admin connected via Socket.IO:", socket.id);

  socket.on("disconnect", () => {
    console.log("Admin disconnected:", socket.id);
  });
});

// Export io instance for use in utils like stock alerts
export { io };

try {
  await initializeRedis();
  console.log("✅ Redis initialized successfully");
} catch (error) {
  console.log("⚠️ Redis initialization failed, but continuing without cache");
  console.log("💡 Make sure Redis is installed and running");
}

// Auto-seed canonical permissions + SUPER_ADMIN role (idempotent)
try {
  const { seedPermissions, ensureSuperAdminRole } = await import(
    "./modules/permission/permissionService.js"
  );
  await ensureSuperAdminRole();
  const result = await seedPermissions();
  console.log(
    `✅ Permissions synced (created: ${result.created}, updated: ${result.updated}, unchanged: ${result.unchanged})`
  );
} catch (error) {
  console.error("❌ Permission seed failed:", error.message);
}

// Start Server
server.listen(port, () => {
  console.log(`✅ Server is running on http://localhost:${port}`);
});

// Pre-warm SMTP pool so the first login doesn't pay TLS + greeting latency.
mailTransporter
  .verify()
  .then(() => console.log("✅ SMTP transporter ready (pool warmed)"))
  .catch((err) =>
    console.warn("⚠️  SMTP warmup failed (will retry on first send):", err.message)
  );
