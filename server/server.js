import express from "express";
import cors from "cors";
import "dotenv/config";
import { clerkMiddleware } from "@clerk/express";
import { serve } from "inngest/express";

import { validateEnv } from "./configs/env.js";
import connectdb, { getLastDbError } from "./configs/db.js";
import mongoose from "mongoose";
import { inngest, functions } from "./inngest/index.js";
import showRouter from "./routes/showRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";
import adminRouter from "./routes/adminRoutes.js";
import userRouter from "./routes/userRoutes.js";
import paymentRouter from "./routes/paymentRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";

validateEnv();

const app = express();
const port = Number(process.env.PORT || 3000);

const configuredOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  const normalized = origin.replace(/\/+$/, "");
  if (configuredOrigins.includes(normalized)) return true;
  if (/^http:\/\/localhost:\d+$/.test(normalized)) return true;
  if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)) return true;
  return false;
};

const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// Apply CORS before any DB/auth middleware so preflight OPTIONS always succeeds cleanly.
app.use(cors(corsOptions));
app.use(express.json());

// Ensure MongoDB connection lazily for API requests without blocking module startup or OPTIONS preflight.
app.use(async (req, res, next) => {
  if (req.method === "OPTIONS" || req.path === "/") {
    return next();
  }
  const connected = await connectdb();
  if (!connected || mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: `Database unavailable: ${getLastDbError() || "Unable to connect to MongoDB"}`,
    });
  }
  next();
});

app.use(clerkMiddleware());

app.use("/api/inngest", serve({ client: inngest, functions }));
app.use("/api/ai", aiRoutes);
app.use("/api/show", showRouter);
app.use("/api/booking", bookingRouter);
app.use("/api/admin", adminRouter);
app.use("/api/user", userRouter);
app.use("/api/payment", paymentRouter);
app.use("/api/comment", commentRoutes);

app.get("/", (req, res) => res.send("TouchCinema Backend Running OK"));

app.use((err, req, res, next) => {
  void next;
  console.error("Unhandled server error:", err?.message || err);
  res.status(err?.status || 500).json({
    success: false,
    message: err?.message || "Internal Server Error",
  });
});

if (process.env.VERCEL !== "1") {
  app.listen(port, () =>
    console.log(`Server running at http://localhost:${port}`)
  );
}

export default app;
