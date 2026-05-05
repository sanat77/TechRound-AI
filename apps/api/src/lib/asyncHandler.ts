import type { Request, Response, NextFunction } from "express";
import { AppError } from "./errors.js";
import { sendError } from "./http.js";

type AsyncRouteHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

/** Wraps an async route handler, catching AppErrors and forwarding unexpected errors to next(). */
export function asyncHandler(fn: AsyncRouteHandler) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch((err) => {
      if (err instanceof AppError) return sendError(res, err.statusCode, err.code, err.message);
      next(err);
    });
  };
}
