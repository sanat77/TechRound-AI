import { Router } from "express";
import { AccountTier, BillingFrequency } from "@techround/shared";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { sendSuccess } from "../lib/http.js";
import { subscriptionService } from "../lib/services.js";
import { AppError } from "../lib/errors.js";
import { validateEnum } from "../lib/validation.js";

const router = Router();

const VALID_TIERS = Object.values(AccountTier);
const VALID_FREQUENCIES = Object.values(BillingFrequency);

router.get("/active", requireAuth, asyncHandler(async (req, res) => {
  const sub = await subscriptionService.getActive(req.auth!.userId);
  if (!sub) throw new AppError(404, "NOT_FOUND", "No active subscription");
  sendSuccess(res, sub);
}));

router.get("/pending", requireAuth, asyncHandler(async (req, res) => {
  const sub = await subscriptionService.getPending(req.auth!.userId);
  sendSuccess(res, sub ?? null);
}));

router.delete("/pending", requireAuth, asyncHandler(async (req, res) => {
  await subscriptionService.deletePending(req.auth!.userId);
  sendSuccess(res, null);
}));

router.post("/", requireAuth, asyncHandler(async (req, res) => {
  const { tier: rawTier, billingFrequency: rawFreq, paymentMethodId } = req.body as { tier?: string; billingFrequency?: string; paymentMethodId?: string };
  const tier = validateEnum(rawTier, VALID_TIERS, "tier");
  const billingFrequency = validateEnum(rawFreq, VALID_FREQUENCIES, "billingFrequency");
  await subscriptionService.createSubscription(req.auth!.userId, req.auth!.email, tier, billingFrequency, paymentMethodId);
  const sub = await subscriptionService.getActive(req.auth!.userId);
  sendSuccess(res, sub, 201);
}));

router.post("/preview-change", requireAuth, asyncHandler(async (req, res) => {
  const { tier: rawTier, billingFrequency: rawFreq } = req.body as { tier?: string; billingFrequency?: string };
  const tier = validateEnum(rawTier, VALID_TIERS, "tier");
  const billingFrequency = validateEnum(rawFreq, VALID_FREQUENCIES, "billingFrequency");
  const result = await subscriptionService.previewChange(req.auth!.userId, tier, billingFrequency);
  sendSuccess(res, result);
}));

router.post("/change-plan", requireAuth, asyncHandler(async (req, res) => {
  const { tier: rawTier, billingFrequency: rawFreq } = req.body as { tier?: string; billingFrequency?: string };
  const tier = validateEnum(rawTier, VALID_TIERS, "tier");
  const billingFrequency = validateEnum(rawFreq, VALID_FREQUENCIES, "billingFrequency");
  const result = await subscriptionService.changePlan(req.auth!.userId, req.auth!.email, tier, billingFrequency);
  sendSuccess(res, result);
}));

// TODO(M5): Add requireServiceToken middleware — currently any authenticated user can call this
router.post("/renew", requireAuth, asyncHandler(async (req, res) => {
  const result = await subscriptionService.chargeRenewal(req.auth!.userId);
  sendSuccess(res, result);
}));

export default router;
