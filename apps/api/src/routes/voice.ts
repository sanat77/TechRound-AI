import { Router } from "express";
import { AccessToken, RoomServiceClient } from "livekit-server-sdk";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireSessionOwnership } from "../middleware/requireSessionOwnership.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { sendSuccess } from "../lib/http.js";
import { AppError } from "../lib/errors.js";
import { env } from "../lib/env.js";

const router = Router({ mergeParams: true });
const roomService = new RoomServiceClient(env.LIVEKIT_URL, env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET);

/** POST /api/v1/sessions/:id/voice/token — generate a LiveKit join token for the candidate */
router.post(
  "/token",
  requireAuth,
  requireSessionOwnership,
  asyncHandler(async (req, res) => {
    const session = req.session!;
    if (session.status !== "ACTIVE") {
      throw new AppError(400, "SESSION_NOT_ACTIVE", "Session must be active to join voice room");
    }

    const roomName = `session-${session.id}`;
    const identity = req.auth!.userId;
    const agentType = (req.body as Record<string, string>)["agent"] ?? "leetcode";

    await roomService.createRoom({
      name: roomName,
      metadata: `${agentType}:${session.problemId || ""}`,
    });

    const token = new AccessToken(env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET, {
      identity,
      ttl: "1h",
    });
    token.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true });

    const jwt = await token.toJwt();
    sendSuccess(res, { token: jwt, url: env.LIVEKIT_URL, roomName });
  })
);

export default router;
