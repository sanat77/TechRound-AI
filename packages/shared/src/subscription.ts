import type { AccountTier } from "./tier.js";

export type SubscriptionStatus = "ACTIVE" | "CANCELLED";

export interface Subscription {
  userId: string;
  email: string;
  tier: AccountTier;
  status: SubscriptionStatus;
  startDate: string; // ISO 8601 timestamp
  endDate: string; // ISO 8601 timestamp
  cancelledAt?: string;
}
