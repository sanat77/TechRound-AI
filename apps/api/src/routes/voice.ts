import { Router } from "express";
import { AccessToken, RoomServiceClient } from "livekit-server-sdk";
import { SessionStatus } from "@techround/shared";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireSessionOwnership } from "../middleware/requireSessionOwnership.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { sendSuccess } from "../lib/http.js";
import { AppError } from "../lib/errors.js";
import { env } from "../lib/env.js";
import { problemService, subscriptionService } from "../lib/services.js";

const DEFAULT_AGENT = "leetcode";
const TOKEN_TTL = "1h";

const router = Router({ mergeParams: true });
const roomService = new RoomServiceClient(
  env.LIVEKIT_URL,
  env.LIVEKIT_API_KEY,
  env.LIVEKIT_API_SECRET,
);

/**
 * POST /api/v1/sessions/:id/voice/token
 *
 * Creates a LiveKit room for the session (idempotent) and returns a join
 * token for the authenticated candidate. The room metadata is used by the
 * Python agent to know which agent type to instantiate.
 */
router.post(
  "/token",
  requireAuth,
  requireSessionOwnership,
  asyncHandler(async (req, res) => {
    const session = req.session!;
    if (session.status !== SessionStatus.Active) {
      throw new AppError(
        400,
        "SESSION_NOT_ACTIVE",
        "Session must be active to join voice room",
      );
    }

    const agentType =
      (req.body as Record<string, string>)["agent"] ?? DEFAULT_AGENT;
    const roomName = `session-${session.id}`;

    // Get user's tier for model selection
    const sub = await subscriptionService.getActive(req.auth!.userId);
    const tier = sub?.tier ?? "FREE";

    // Metadata format: "<agent_type>:<tier>:<userId>:<sessionId>:<timeLimit>:<problem_context>" — parsed by the agent.
    let problemContext = session.problemId || "";
    if (session.problemId) {
      const problem = await problemService.getById(session.problemId).catch(() => undefined);
      if (problem) {
        problemContext = [
          problem.title,
          problem.statement,
          `Constraints: ${problem.constraints.join("; ")}`,
          ...problem.examples.map(
            (e, i) => `Example ${i + 1}: Input: ${e.input} Output: ${e.output}${e.explanation ? ` (${e.explanation})` : ""}`,
          ),
        ].join("\n");
      }
    }

    await roomService.createRoom({
      name: roomName,
      metadata: `${agentType}:${tier}:${req.auth!.userId}:${session.id}:${session.timeLimit}:${problemContext}`,
    });

    const token = new AccessToken(env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET, {
      identity: req.auth!.userId,
      ttl: TOKEN_TTL,
    });
    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
    });

    sendSuccess(res, {
      token: await token.toJwt(),
      url: env.LIVEKIT_URL,
      roomName,
    });
  }),
);

export default router;
