import express from "express";
import cors from "cors";
import "dotenv/config";
import { clerkMiddleware } from "@clerk/express";
import { serve } from "inngest/express";

import { validateEnv } from "./configs/env.js";
import connectdb from "./configs/db.js";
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

await connectdb();

app.use(express.json());
app.use(
  cors({
    origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, "http://localhost:5173"] : true,
    credentials: true,
  })
);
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

if (process.env.VERCEL !== "1") {
  app.listen(port, () =>
    console.log(`Server running at http://localhost:${port}`)
  );
}

export default app;
