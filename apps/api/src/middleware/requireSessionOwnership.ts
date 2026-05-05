import type { RequestHandler } from "express";
import { sendError } from "../lib/http.js";
import { createSessionService } from "../modules/sessions/session.service.js";
import { dynamoSessionRepository } from "../modules/sessions/session.repository.dynamo.js";
import { AppError } from "../lib/errors.js";

const sessionService = createSessionService(dynamoSessionRepository);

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
    // getById queries with userId as PK — only returns sessions owned by this user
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
