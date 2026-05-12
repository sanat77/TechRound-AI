import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { sendSuccess } from "../lib/http.js";
import { AppError } from "../lib/errors.js";
import { stripeService } from "../modules/payments/stripe.service.js";
import { userRepository } from "../modules/users/user.repository.js";

const router = Router();

router.get("/", requireAuth, asyncHandler(async (req, res) => {
  const user = await userRepository.findByCognitoSub(req.auth!.userId);
  if (!user?.stripeCustomerId) return sendSuccess(res, []);

  const methods = await stripeService.listPaymentMethods(user.stripeCustomerId);
  const result = methods.map((m) => ({
    id: m.id,
    brand: m.card?.brand,
    last4: m.card?.last4,
    expMonth: m.card?.exp_month,
    expYear: m.card?.exp_year,
    nickname: m.metadata?.nickname || null,
    isDefault: m.id === user.defaultPaymentMethodId,
  }));
  sendSuccess(res, result);
}));

router.post("/", requireAuth, asyncHandler(async (req, res) => {
  const { paymentMethodId, nickname } = req.body as { paymentMethodId?: string; nickname?: string };
  if (!paymentMethodId) throw new AppError(400, "BAD_REQUEST", "paymentMethodId is required");

  const user = await userRepository.findByCognitoSub(req.auth!.userId);
  if (!user) throw new AppError(404, "NOT_FOUND", "User not found");

  let customerId = user.stripeCustomerId;
  if (!customerId) {
    customerId = await stripeService.createCustomer(req.auth!.userId);
    await userRepository.setStripeCustomerId(user.email, customerId);
  }

  await stripeService.attachPaymentMethod(customerId, paymentMethodId, nickname);

  if (!user.defaultPaymentMethodId) {
    await userRepository.setDefaultPaymentMethod(user.email, paymentMethodId);
  }

  sendSuccess(res, { id: paymentMethodId }, 201);
}));

router.put("/default", requireAuth, asyncHandler(async (req, res) => {
  const { paymentMethodId } = req.body as { paymentMethodId?: string };
  if (!paymentMethodId) throw new AppError(400, "BAD_REQUEST", "paymentMethodId is required");

  const user = await userRepository.findByCognitoSub(req.auth!.userId);
  if (!user) throw new AppError(404, "NOT_FOUND", "User not found");

  await userRepository.setDefaultPaymentMethod(user.email, paymentMethodId);
  sendSuccess(res, { paymentMethodId });
}));

router.delete("/:id", requireAuth, asyncHandler(async (req, res) => {
  const id = req.params.id!;
  const user = await userRepository.findByCognitoSub(req.auth!.userId);
  if (!user) throw new AppError(404, "NOT_FOUND", "User not found");

  if (user.defaultPaymentMethodId === id) {
    throw new AppError(400, "BAD_REQUEST", "Cannot remove default payment method. Set a different default first.");
  }

  await stripeService.detachPaymentMethod(id);
  sendSuccess(res, null);
}));

export default router;
