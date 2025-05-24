/* eslint-disable no-undef */
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import sessionMiddleware from "./config/sessionConfig.js";

import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pkg from "pg";
import { errorHandler } from "./middleware/errorHandler.js";
import apiRoutes from "./routes/modules.js";

// Increase the max listeners to prevent memory leak warnings

dotenv.config();
const port = process.env.PORT || 8000;

const { Pool } = pkg;
const app = express();
// PostgreSQL connection
const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(
  session({
    store: new (connectPgSimple(session))({
      pool: pgPool,
      tableName: "Session",
    }),
    secret: process.env.SESSION_SECRET_KEY || "your-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // true only for HTTPS
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    },
  })
);

app.use("/", (req, res) => {
  res.status(200).json({ message: "Server started successfully!" });
});

app.use(express.json());

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5173/",
      "https://jupi-diamond.vercel.app",
      "https://jupi-diamond.vercel.app/",
      "http://api.jupidiamonds.com",
      "http://api.jupidiamonds.com/"
    ], 
    credentials: true,
  })
);
app.use(sessionMiddleware);

app.get("/session", (req, res) => {
  res.json(req.session.user || "No session found");
});
app.use("/api/v1", apiRoutes);

//last middleware for global error
app.use(errorHandler);
app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});
