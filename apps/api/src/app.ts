import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import { requestAuth } from "./middleware/requestAuth.js";
import apiRouter from "./routes/index.js";
import { sendError } from "./lib/http.js";
import { AppError } from "./lib/errors.js";
import { logger } from "./lib/logger.js";
import { env } from "./lib/env.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(requestAuth);

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.use("/api/v1", apiRouter);

  // 404 handler
  app.use((_req, res) => {
    sendError(res, 404, "NOT_FOUND", "Route not found");
  });

  // Global error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      sendError(res, err.statusCode, err.code, err.message);
      return;
    }
    logger.error("Unhandled error", err);
    sendError(res, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  });

  return app;
}
