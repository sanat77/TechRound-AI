import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { sendSuccess, sendError } from "../lib/http.js";
import { userRepository } from "../modules/users/user.repository.js";
import { dynamoSessionRepository } from "../modules/sessions/session.repository.dynamo.js";
import { dynamoSubscriptionRepository } from "../modules/subscriptions/subscription.repository.dynamo.js";
import { authService } from "../modules/auth/auth.service.js";

const router = Router();

router.get("/me", requireAuth, asyncHandler(async (req, res) => {
  const user = await userRepository.findByCognitoSub(req.auth!.userId);
  if (!user) return sendError(res, 404, "NOT_FOUND", "User not found");
  sendSuccess(res, { email: user.email, name: user.name });
}));

router.patch("/me", requireAuth, asyncHandler(async (req, res) => {
  const { name } = req.body as { name?: string };
  if (!name || name.trim().length === 0) {
    return sendError(res, 400, "BAD_REQUEST", "Name is required");
  }
  const user = await userRepository.findByCognitoSub(req.auth!.userId);
  if (!user) return sendError(res, 404, "NOT_FOUND", "User not found");
  await userRepository.updateName(user.email, name.trim());
  sendSuccess(res, { email: user.email, name: name.trim() });
}));

router.delete("/me", requireAuth, asyncHandler(async (req, res) => {
  const userId = req.auth!.userId;

  const user = await userRepository.findByCognitoSub(userId);
  if (!user) return sendError(res, 404, "NOT_FOUND", "User not found");

  await dynamoSessionRepository.deleteByUserId(userId);
  await dynamoSubscriptionRepository.deleteAllByUserId(userId);
  await userRepository.deleteByUserId(userId);
  await authService.deleteCognitoUser(user.email);

  sendSuccess(res, { message: "Account deleted" });
}));

export default router;
