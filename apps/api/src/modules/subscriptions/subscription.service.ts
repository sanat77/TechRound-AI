import { AccountTier, BillingFrequency, SessionStatus, SubscriptionStatus, TIER_CONFIGS, TIER_PRICES } from "@techround/shared";
import type { Subscription } from "@techround/shared";
import type { SubscriptionRepository } from "./subscription.repository.js";
import type { SessionRepository } from "../sessions/session.repository.js";
import type { userRepository } from "../users/user.repository.js";
import { sendEmail, EmailTemplate } from "../../lib/email.js";
import { BadRequestError, PaymentError, AppError } from "../../lib/errors.js";
import { stripeService } from "../payments/stripe.service.js";

type UserRepository = typeof userRepository;

function computeDates(start: Date, frequency: BillingFrequency): { startDate: string; endDate: string; nextBillingDate: string } {
  const end = new Date(start);
  const next = new Date(start);
  switch (frequency) {
    case BillingFrequency.Monthly:
      end.setMonth(end.getMonth() + 1);
      end.setDate(end.getDate() - 1);
      next.setMonth(next.getMonth() + 1);
      break;
    case BillingFrequency.Annual:
      end.setFullYear(end.getFullYear() + 1);
      end.setDate(end.getDate() - 1);
      next.setFullYear(next.getFullYear() + 1);
      break;
  }
  return {
    startDate: start.toISOString().split("T")[0]!,
    endDate: end.toISOString().split("T")[0]!,
    nextBillingDate: next.toISOString().split("T")[0]!,
  };
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000);
}

const FREE_DATES = { endDate: "9999-12-31", nextBillingDate: "9999-12-31" };

function computeProration(current: Subscription, today: string): number {
  const totalDays = daysBetween(current.startDate, current.endDate) + 1;
  const usedDays = daysBetween(current.startDate, today);
  const unusedDays = Math.max(0, totalDays - usedDays);
  const oldPrice = TIER_PRICES[current.tier][current.billingFrequency];
  return Math.round((unusedDays / totalDays) * oldPrice);
}

export function createSubscriptionService(
  subRepo: SubscriptionRepository,
  sessionRepo: SessionRepository,
  userRepo: UserRepository,
) {
  async function resolveAndCharge(userId: string, amountCents: number, paymentMethodId?: string): Promise<void> {
    if (amountCents <= 0) return;

    try {
      const user = await userRepo.findByCognitoSub(userId);
      if (!user) throw new BadRequestError("User not found");

      let customerId = user.stripeCustomerId;
      if (!customerId) {
        customerId = await stripeService.createCustomer(userId);
        await userRepo.setStripeCustomerId(user.email, customerId);
      }

      if (paymentMethodId) {
        await stripeService.attachPaymentMethod(customerId, paymentMethodId);
        await userRepo.setDefaultPaymentMethod(user.email, paymentMethodId);
      }

      const pmId = paymentMethodId ?? user.defaultPaymentMethodId;
      if (!pmId) throw new BadRequestError("No payment method on file");

      await stripeService.chargeWithFallback(customerId, pmId, amountCents);
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new PaymentError(err instanceof Error ? err.message : "Payment failed");
    }
  }

  function computeChange(current: Subscription, newTier: AccountTier, newFrequency: BillingFrequency) {
    const oldPrice = TIER_PRICES[current.tier][current.billingFrequency];
    const newPrice = TIER_PRICES[newTier][newFrequency];
    const immediate = newPrice > oldPrice;
    const today = new Date().toISOString().split("T")[0]!;

    if (immediate) {
      const creditCents = computeProration(current, today);
      const amountDueCents = Math.max(0, newPrice - creditCents);
      return { immediate: true as const, amountDueCents, creditCents, newPriceCents: newPrice, effectiveDate: today };
    }

    return { immediate: false as const, amountDueCents: 0, creditCents: 0, newPriceCents: newPrice, effectiveDate: current.endDate };
  }

  return {
    async getActive(userId: string) {
      return subRepo.getActive(userId);
    },

    async getPending(userId: string) {
      return subRepo.getPending(userId);
    },

    async deletePending(userId: string) {
      await subRepo.deletePending(userId);
    },

    async previewChange(userId: string, newTier: AccountTier, newFrequency: BillingFrequency) {
      const current = await subRepo.getActive(userId);
      if (!current) throw new BadRequestError("No active subscription");
      if (current.tier === newTier && current.billingFrequency === newFrequency) {
        throw new BadRequestError("Already on this plan");
      }
      return computeChange(current, newTier, newFrequency);
    },

    async changePlan(userId: string, email: string, newTier: AccountTier, newFrequency: BillingFrequency) {
      const current = await subRepo.getActive(userId);
      if (!current) throw new BadRequestError("No active subscription");
      if (current.tier === newTier && current.billingFrequency === newFrequency) {
        throw new BadRequestError("Already on this plan");
      }

      const change = computeChange(current, newTier, newFrequency);
      const now = new Date().toISOString();

      if (change.immediate) {
        await resolveAndCharge(userId, change.amountDueCents);
        await subRepo.deletePending(userId);
        await subRepo.cancel(userId, current.startDate, now);

        const dates = computeDates(new Date(), newFrequency);
        const newSub: Subscription = {
          userId, email, tier: newTier,
          status: SubscriptionStatus.Active,
          billingFrequency: newFrequency,
          ...dates,
        };
        await subRepo.create(newSub);

        return { ...change, action: "immediate" as const, subscription: newSub };
      }

      // Deferred downgrade
      const pendingStart = new Date(current.endDate);
      pendingStart.setDate(pendingStart.getDate() + 1);
      const dates = newTier === AccountTier.Free
        ? { startDate: pendingStart.toISOString().split("T")[0]!, ...FREE_DATES }
        : computeDates(pendingStart, newFrequency);

      const pendingSub: Subscription = {
        userId, email, tier: newTier,
        status: SubscriptionStatus.Pending,
        billingFrequency: newFrequency,
        ...dates,
      };
      await subRepo.createPending(pendingSub);

      return { ...change, action: "deferred" as const, subscription: pendingSub };
    },

    async createSubscription(userId: string, email: string, tier: AccountTier, frequency: BillingFrequency, paymentMethodId?: string) {
      if (tier !== AccountTier.Free) {
        if (!paymentMethodId) throw new BadRequestError("Payment method required for paid tiers");
        const amountCents = TIER_PRICES[tier][frequency];
        await resolveAndCharge(userId, amountCents, paymentMethodId);
      }

      const existing = await subRepo.getActive(userId);
      if (existing) {
        await subRepo.cancel(userId, existing.startDate, new Date().toISOString());
      }

      const now = new Date();
      const dates = tier === AccountTier.Free
        ? { startDate: now.toISOString().split("T")[0]!, ...FREE_DATES }
        : computeDates(now, frequency);

      const sub: Subscription = {
        userId, email, tier,
        status: SubscriptionStatus.Active,
        billingFrequency: frequency,
        ...dates,
      };
      await subRepo.create(sub);

      const user = await userRepo.findByCognitoSub(userId);
      const emailParams = { name: user?.name ?? email, email, userId, tier, billingFrequency: frequency, nextBillingDate: dates.nextBillingDate };
      await Promise.all([
        sendEmail(EmailTemplate.WELCOME, emailParams),
        sendEmail(EmailTemplate.ADMIN_NEW_SUBSCRIPTION, emailParams),
      ]);
    },

    async checkQuota(userId: string, credits: number): Promise<AccountTier> {
      const sub = await subRepo.getActive(userId);
      const isExpired = sub && new Date(sub.endDate) < new Date();
      const tier = (sub && !isExpired) ? sub.tier : AccountTier.Free;
      const config = TIER_CONFIGS[tier];

      if (credits > config.maxSessionCredits) {
        throw new BadRequestError(
          `Session exceeds max duration for ${tier} tier (max ${config.maxSessionCredits} credits)`,
        );
      }

      const startDate = sub?.startDate ?? "1970-01-01";
      const sessions = await sessionRepo.findByUserId(userId);
      const usedCredits = sessions
        .filter((s) => s.startedAt && s.startedAt >= startDate && s.status !== SessionStatus.Cancelled)
        .reduce((sum, s) => sum + (s.credits ?? 0), 0);

      if (usedCredits + credits > config.monthlyCredits) {
        throw new BadRequestError(
          `Monthly credit quota exceeded. Used: ${usedCredits}/${config.monthlyCredits} credits (${tier} Tier)`,
        );
      }

      return tier;
    },

    async chargeRenewal(userId: string): Promise<{ tier: AccountTier; amountCents: number }> {
      const sub = await subRepo.getActive(userId);
      if (!sub) throw new BadRequestError("No active subscription");
      if (sub.tier === AccountTier.Free) throw new BadRequestError("Free tier does not renew");

      const amountCents = TIER_PRICES[sub.tier][sub.billingFrequency];
      await resolveAndCharge(userId, amountCents);
      return { tier: sub.tier, amountCents };
    },
  };
}
