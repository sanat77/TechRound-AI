import type { AccountTier, BillingFrequency } from "./tier.js";

export enum SubscriptionStatus {
  Active = "ACTIVE",
  Pending = "PENDING",
  Cancelled = "CANCELLED",
  PastDue = "PAST_DUE",
}

export interface Subscription {
  userId: string;
  email: string;
  tier: AccountTier;
  status: SubscriptionStatus;
  billingFrequency: BillingFrequency;
  startDate: string;
  endDate: string;
  nextBillingDate: string;
  retryCount?: number;
  paymentMethodId?: string;
  cancelledAt?: string;
}
