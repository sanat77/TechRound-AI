import type { RequestHandler } from "express";
import { sendError } from "../lib/http.js";

/**
 * Rejects requests that have no valid AuthContext.
 * Must be placed after requestAuth in the middleware chain.
 */
export const requireAuth: RequestHandler = (req, res, next) => {
  if (!req.auth) {
    sendError(res, 401, "UNAUTHORIZED", "Authentication required");
    return;
  }
  next();
};
