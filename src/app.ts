import cors from "cors";
import express, {
  type ErrorRequestHandler,
  type Request,
  type Response,
} from "express";
import mongoose from "mongoose";
import { contentRoutes } from "./routes/contentRoutes.js";

const app = express();
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  ...(process.env.CORS_ORIGIN ?? "").split(","),
].map((origin) => origin.trim()).filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get("/api/health", (_request: Request, response: Response) => {
  response.json({ status: "ok" });
});
app.use("/api", contentRoutes);

app.use((_request: Request, response: Response) => {
  response.status(404).json({ error: "Route not found" });
});

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  console.error(error);
  if (error instanceof mongoose.Error.ValidationError) {
    response.status(400).json({ error: error.message });
    return;
  }
  if (error instanceof mongoose.Error.CastError) {
    response.status(400).json({ error: "Invalid content value" });
    return;
  }
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    error.code === 11000
  ) {
    response.status(409).json({ error: "Content conflicts with an existing record" });
    return;
  }
  response.status(500).json({ error: "Internal server error" });
};
app.use(errorHandler);

export default app;
