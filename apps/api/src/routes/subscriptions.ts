import { Router } from "express";
import { AccountTier, BillingFrequency } from "@techround/shared";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { sendSuccess } from "../lib/http.js";
import { subscriptionService } from "../lib/services.js";
import { AppError } from "../lib/errors.js";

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

// Initial subscription creation (from select-tier page)
router.post("/", requireAuth, asyncHandler(async (req, res) => {
  const { tier, billingFrequency, paymentMethodId } = req.body as { tier?: AccountTier; billingFrequency?: BillingFrequency; paymentMethodId?: string };
  if (!tier || !VALID_TIERS.includes(tier)) {
    throw new AppError(400, "BAD_REQUEST", "Valid tier is required (FREE, BASIC, PREMIUM)");
  }
  if (!billingFrequency || !VALID_FREQUENCIES.includes(billingFrequency)) {
    throw new AppError(400, "BAD_REQUEST", "Valid billingFrequency is required (MONTHLY, ANNUAL)");
  }
  await subscriptionService.createSubscription(req.auth!.userId, req.auth!.email, tier, billingFrequency, paymentMethodId);
  const sub = await subscriptionService.getActive(req.auth!.userId);
  sendSuccess(res, sub, 201);
}));

// Preview tier change cost (read-only)
router.post("/preview-tier-change", requireAuth, asyncHandler(async (req, res) => {
  const { tier } = req.body as { tier?: AccountTier };
  if (!tier || !VALID_TIERS.includes(tier)) {
    throw new AppError(400, "BAD_REQUEST", "Valid tier is required (FREE, BASIC, PREMIUM)");
  }
  const result = await subscriptionService.previewTierChange(req.auth!.userId, tier);
  sendSuccess(res, result);
}));

// Preview frequency change cost (read-only)
router.post("/preview-frequency-change", requireAuth, asyncHandler(async (req, res) => {
  const { billingFrequency } = req.body as { billingFrequency?: BillingFrequency };
  if (!billingFrequency || !VALID_FREQUENCIES.includes(billingFrequency)) {
    throw new AppError(400, "BAD_REQUEST", "Valid billingFrequency is required (MONTHLY, ANNUAL)");
  }
  const result = await subscriptionService.previewFrequencyChange(req.auth!.userId, billingFrequency);
  sendSuccess(res, result);
}));

// Change tier (upgrade or downgrade)
router.post("/change-tier", requireAuth, asyncHandler(async (req, res) => {
  const { tier } = req.body as { tier?: AccountTier };
  if (!tier || !VALID_TIERS.includes(tier)) {
    throw new AppError(400, "BAD_REQUEST", "Valid tier is required (FREE, BASIC, PREMIUM)");
  }
  const result = await subscriptionService.changeTier(req.auth!.userId, req.auth!.email, tier);
  sendSuccess(res, result);
}));

// Change billing frequency (monthly ↔ annual)
router.post("/change-frequency", requireAuth, asyncHandler(async (req, res) => {
  const { billingFrequency } = req.body as { billingFrequency?: BillingFrequency };
  if (!billingFrequency || !VALID_FREQUENCIES.includes(billingFrequency)) {
    throw new AppError(400, "BAD_REQUEST", "Valid billingFrequency is required (MONTHLY, ANNUAL)");
  }
  const result = await subscriptionService.changeFrequency(req.auth!.userId, req.auth!.email, billingFrequency as BillingFrequency);
  sendSuccess(res, result);
}));

// Internal — called by billing-processor Lambda to charge renewal
router.post("/renew", requireAuth, asyncHandler(async (req, res) => {
  const result = await subscriptionService.chargeRenewal(req.auth!.userId);
  sendSuccess(res, result);
}));

export default router;
