import type { AccountTier } from "./tier.js";

export type SubscriptionStatus = "ACTIVE" | "CANCELLED";

export interface Subscription {
  userId: string;
  tier: AccountTier;
  status: SubscriptionStatus;
  startDate: string;
  endDate: string;
  cancelledAt?: string;
}
