import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireSessionOwnership } from "../middleware/requireSessionOwnership.js";
import { createSessionService } from "../modules/sessions/session.service.js";
import { dynamoSessionRepository } from "../modules/sessions/session.repository.dynamo.js";
import { sendSuccess } from "../lib/http.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import type { SessionStatus } from "@techround/shared";

const router = Router();
const sessionService = createSessionService(dynamoSessionRepository);

router.post("/", requireAuth, asyncHandler(async (req, res) => {
  const body = req.body as Record<string, string | undefined>;
  const session = await sessionService.create(req.auth!.userId, body["problemId"] ?? "", body["languageId"] ?? "");
  sendSuccess(res, session, 201);
}));

router.get("/", requireAuth, asyncHandler(async (req, res) => {
  const statusFilter = req.query["status"] as SessionStatus | undefined;
  const sessions = await sessionService.list(req.auth!.userId, statusFilter);
  sendSuccess(res, sessions);
}));

router.get("/:id", requireAuth, requireSessionOwnership, (req, res) => {
  sendSuccess(res, req.session!);
});

router.post("/:id/start", requireAuth, requireSessionOwnership, asyncHandler(async (req, res) => {
  const session = await sessionService.start(req.auth!.userId, req.params["id"]!);
  sendSuccess(res, session);
}));

router.post("/:id/end", requireAuth, requireSessionOwnership, asyncHandler(async (req, res) => {
  const session = await sessionService.end(req.auth!.userId, req.params["id"]!);
  sendSuccess(res, session);
}));

export default router;
