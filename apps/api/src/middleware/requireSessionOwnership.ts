import type { RequestHandler } from "express";
import { sendError } from "../lib/http.js";
import { sessionService } from "../lib/services.js";
import { AppError } from "../lib/errors.js";

/**
 * Loads the session by :id for the authenticated user and attaches it to req.session.
 * Must be placed after requireAuth.
 */
export const requireSessionOwnership: RequestHandler = async (req, res, next) => {
  const { id } = req.params;
  if (!id) {
    sendError(res, 400, "BAD_REQUEST", "Session id is required");
    return;
  }

  try {
    const session = await sessionService.getById(req.auth!.userId, id);
    req.session = session;
    next();
  } catch (err) {
    if (err instanceof AppError) {
      sendError(res, err.statusCode, err.code, err.message);
    } else {
      next(err);
    }
  }
};
