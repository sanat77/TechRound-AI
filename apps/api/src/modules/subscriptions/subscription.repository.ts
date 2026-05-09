import type { Subscription } from "@techround/shared";

export interface SubscriptionRepository {
  getActive(userId: string): Promise<Subscription | undefined>;
  create(subscription: Subscription): Promise<void>;
  cancel(userId: string, startDate: string, cancelledAt: string): Promise<void>;
  listAll(userId: string): Promise<Subscription[]>;
}
