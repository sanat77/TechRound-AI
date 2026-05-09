import type { AccountTier, Subscription } from "@techround/shared";
import { TIER_CONFIGS } from "@techround/shared";
import type { SubscriptionRepository } from "./subscription.repository.js";
import type { SessionRepository } from "../sessions/session.repository.js";
import { BadRequestError } from "../../lib/errors.js";

export function createSubscriptionService(
  subRepo: SubscriptionRepository,
  sessionRepo: SessionRepository,
) {
  return {
    async getActive(userId: string): Promise<Subscription | undefined> {
      return subRepo.getActive(userId);
    },

    async createFreeSubscription(userId: string, email: string): Promise<void> {
      const sub: Subscription = {
        userId,
        email,
        tier: "FREE",
        status: "ACTIVE",
        startDate: new Date().toISOString(),
        endDate: "9999-12-31T23:59:59.999Z",
      };
      await subRepo.create(sub);
    },

    async createSubscription(userId: string, email: string, tier: AccountTier): Promise<void> {
      // Cancel existing active subscription if any
      const existing = await subRepo.getActive(userId);
      if (existing) {
        await subRepo.cancel(userId, existing.startDate, new Date().toISOString());
      }

      const now = new Date();
      const endDate = tier === "FREE"
        ? "9999-12-31T23:59:59.999Z"
        : new Date(now.getFullYear(), now.getMonth() + 1, now.getDate()).toISOString();

      const sub: Subscription = {
        userId,
        email,
        tier,
        status: "ACTIVE",
        startDate: now.toISOString(),
        endDate,
      };
      await subRepo.create(sub);
    },

    async checkQuota(userId: string, credits: number): Promise<AccountTier> {
      const sub = await subRepo.getActive(userId);
      const isExpired = sub && new Date(sub.endDate) < new Date();
      const tier: AccountTier = (sub && !isExpired) ? sub.tier : "FREE";
      const config = TIER_CONFIGS[tier];

      if (credits > config.maxSessionCredits) {
        throw new BadRequestError(
          `Session exceeds max duration for ${tier} tier (max ${config.maxSessionCredits} credits)`,
        );
      }

      const startDate = sub?.startDate ?? "1970-01-01";
      const sessions = await sessionRepo.findByUserId(userId);
      const usedCredits = sessions
        .filter((s) => s.startedAt && s.startedAt >= startDate)
        .reduce((sum, s) => sum + (s.credits ?? 0), 0);

      if (usedCredits + credits > config.monthlyCredits) {
        throw new BadRequestError(
          `Monthly credit quota exceeded. Used: ${usedCredits}/${config.monthlyCredits} credits (${tier} tier)`,
        );
      }

      return tier;
    },
  };
}
