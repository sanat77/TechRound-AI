import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { sendSuccess } from "../lib/http.js";
import { subscriptionService } from "../lib/services.js";
import { AppError } from "../lib/errors.js";
import type { AccountTier } from "@techround/shared";

const router = Router();

router.get("/active", requireAuth, asyncHandler(async (req, res) => {
  const sub = await subscriptionService.getActive(req.auth!.userId);
  if (!sub) throw new AppError(404, "NOT_FOUND", "No active subscription");
  sendSuccess(res, sub);
}));

// TODO: integrate Stripe payment verification before creating BASIC/PREMIUM subscriptions
router.post("/", requireAuth, asyncHandler(async (req, res) => {
  const body = req.body as Record<string, string | undefined>;
  const tier = body["tier"] as AccountTier | undefined;
  if (!tier || !["FREE", "BASIC", "PREMIUM"].includes(tier)) {
    throw new AppError(400, "BAD_REQUEST", "Valid tier is required (FREE, BASIC, PREMIUM)");
  }
  await subscriptionService.createSubscription(req.auth!.userId, req.auth!.email, tier);
  const sub = await subscriptionService.getActive(req.auth!.userId);
  sendSuccess(res, sub, 201);
}));

export default router;
