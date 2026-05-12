import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireSessionOwnership } from "../middleware/requireSessionOwnership.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { sendSuccess, sendError } from "../lib/http.js";
import { sessionService } from "../lib/services.js";

const router = Router({ mergeParams: true });

/** POST /api/v1/sessions/:id/history — save conversation snapshot */
router.post(
  "/",
  requireAuth,
  requireSessionOwnership,
  asyncHandler(async (req, res) => {
    const { messages } = req.body as { messages: unknown[] };
    if (!Array.isArray(messages)) {
      sendError(res, 400, "BAD_REQUEST", "messages array required");
      return;
    }
    const session = req.session!;
    const key = await sessionService.saveHistory(session.userId, session.id, messages);
    sendSuccess(res, { key });
  }),
);

/** GET /api/v1/sessions/:id/history — load latest conversation snapshot */
router.get(
  "/",
  requireAuth,
  requireSessionOwnership,
  asyncHandler(async (req, res) => {
    const session = req.session!;
    const messages = await sessionService.loadHistory(session.userId, session.id);
    sendSuccess(res, { messages });
  }),
);

export default router;
