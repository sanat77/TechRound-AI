import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireSessionOwnership } from "../middleware/requireSessionOwnership.js";
import { sessionService } from "../lib/services.js";
import { sendSuccess } from "../lib/http.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { AppError } from "../lib/errors.js";
import { SessionStatus } from "@techround/shared";
import type { Difficulty } from "@techround/shared";

const router = Router();

router.post("/", requireAuth, asyncHandler(async (req, res) => {
  const body = req.body as Record<string, string | number | undefined>;
  const difficulty = body["difficulty"] as string | undefined;
  if (!difficulty || !["EASY", "MEDIUM", "HARD"].includes(difficulty)) {
    throw new AppError(400, "BAD_REQUEST", "Invalid difficulty");
  }
  const session = await sessionService.create(
    req.auth!.userId,
    difficulty as Difficulty,
    Number(body["timeLimit"]),
    Number(body["credits"]),
  );
  sendSuccess(res, session, 201);
}));

router.get("/", requireAuth, asyncHandler(async (req, res) => {
  const status = req.query["status"] as string | undefined;
  if (status && !Object.values(SessionStatus).includes(status as SessionStatus)) {
    throw new AppError(400, "BAD_REQUEST", "Invalid status");
  }
  const sessions = await sessionService.list(req.auth!.userId, status as SessionStatus | undefined);
  sendSuccess(res, sessions);
}));

router.get("/:id", requireAuth, requireSessionOwnership, (req, res) => {
  sendSuccess(res, req.session!);
});

router.post("/:id/end", requireAuth, requireSessionOwnership, asyncHandler(async (req, res) => {
  const session = await sessionService.end(req.auth!.userId, req.params["id"]!);
  sendSuccess(res, session);
}));

router.post("/:id/cancel", requireAuth, requireSessionOwnership, asyncHandler(async (req, res) => {
  const session = await sessionService.cancel(req.auth!.userId, req.params["id"]!);
  sendSuccess(res, session);
}));

/** PATCH /:id/state — persist editor + timer state (called on disconnect) */
router.patch("/:id/state", requireAuth, requireSessionOwnership, asyncHandler(async (req, res) => {
  const { code, languageId, elapsedSeconds } = req.body as {
    code?: string;
    languageId?: string;
    elapsedSeconds?: number;
  };
  const session = await sessionService.update(req.auth!.userId, req.params["id"]!, {
    ...(code !== undefined && { code }),
    ...(languageId !== undefined && { languageId }),
    ...(elapsedSeconds !== undefined && { elapsedSeconds }),
  });
  sendSuccess(res, session);
}));

export default router;
