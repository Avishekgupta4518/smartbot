import express from "express";
import dotenv from "dotenv";
dotenv.config();
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./data/assets.js";
import connectDb from "./config/db.js";
import authRouter from "./routes/authRoute.js";
import botRouter from "./routes/botRoute.js";
import fileRouter from "./routes/fileRoute.js";
import taskRouter from "./routes/taskRoute.js";
import chatRouter from "./routes/chatRoute.js";

const app = express();

const port = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/bots", botRouter);
app.use("/api/files", fileRouter);
app.use("/api/tasks", taskRouter)
app.use("/api/chat", chatRouter)

app.use(errorHandler);

async function startServer() {
  await connectDb();

  app.listen(port, "0.0.0.0", () => {
    console.log(`server is running at ${port}`);
  });
}

startServer();