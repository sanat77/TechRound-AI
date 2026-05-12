import type { Subscription, SubscriptionStatus } from "@techround/shared";

export interface SubscriptionRepository {
  getActive(userId: string): Promise<Subscription | undefined>;
  getPending(userId: string): Promise<Subscription | undefined>;
  create(subscription: Subscription): Promise<void>;
  createPending(subscription: Subscription): Promise<void>;
  deletePending(userId: string): Promise<void>;
  cancel(userId: string, startDate: string, cancelledAt: string): Promise<void>;
  listAll(userId: string): Promise<Subscription[]>;
  scanByStatusAndDate(status: SubscriptionStatus, dateField: "startDate" | "nextBillingDate", beforeOrEqual: string): Promise<Subscription[]>;
  deleteAllByUserId(userId: string): Promise<void>;
}
