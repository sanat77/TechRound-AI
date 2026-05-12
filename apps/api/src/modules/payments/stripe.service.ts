import Stripe from "stripe";
import { env } from "../../lib/env.js";

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

export const stripeService = {
  async createCustomer(userId: string): Promise<string> {
    const customer = await stripe.customers.create({ metadata: { userId } });
    return customer.id;
  },

  async attachPaymentMethod(customerId: string, paymentMethodId: string, nickname?: string): Promise<void> {
    await stripe.paymentMethods.attach(paymentMethodId, { customer: customerId });
    if (nickname) {
      await stripe.paymentMethods.update(paymentMethodId, { metadata: { nickname } });
    }
  },

  async charge(customerId: string, paymentMethodId: string, amountCents: number): Promise<Stripe.PaymentIntent> {
    return stripe.paymentIntents.create({
      customer: customerId,
      payment_method: paymentMethodId,
      amount: amountCents,
      currency: "usd",
      confirm: true,
      off_session: true,
      automatic_payment_methods: { enabled: true, allow_redirects: "never" },
    });
  },

  async chargeWithFallback(customerId: string, defaultPaymentMethodId: string, amountCents: number): Promise<Stripe.PaymentIntent> {
    try {
      return await this.charge(customerId, defaultPaymentMethodId, amountCents);
    } catch (primaryErr) {
      let methods;
      try {
        methods = await stripe.paymentMethods.list({ customer: customerId, type: "card" });
      } catch {
        throw primaryErr;
      }

      const fallbacks = methods.data.filter((m) => m.id !== defaultPaymentMethodId);

      for (const method of fallbacks) {
        try {
          return await this.charge(customerId, method.id, amountCents);
        } catch {
          continue;
        }
      }

      throw primaryErr;
    }
  },

  async listPaymentMethods(customerId: string): Promise<Stripe.PaymentMethod[]> {
    const result = await stripe.paymentMethods.list({ customer: customerId, type: "card" });
    return result.data;
  },

  async detachPaymentMethod(paymentMethodId: string): Promise<void> {
    await stripe.paymentMethods.detach(paymentMethodId);
  },
};
