import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { AccountTier, BillingFrequency, TIER_PRICES, TIER_PRICES_ORIGINAL } from "@techround/shared";
import { Footer } from "../components/layout/Footer.js";
import { Logo } from "../components/layout/Logo.js";
import { PaymentModal } from "../components/PaymentModal.js";
import { api, ApiRequestError } from "../lib/api.js";
import { PlanCard, PLAN_DEFS } from "../components/PricingCards.js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const TIER_MAP = { free: AccountTier.Free, basic: AccountTier.Basic, premium: AccountTier.Premium } as const;

/** Compute the maximum annual savings across paid tiers ($). */
function computeMaxAnnualSavings(): number {
  const paid = [AccountTier.Basic, AccountTier.Premium];
  const savings = paid.map((tier) => {
    const monthlyYearly = TIER_PRICES[tier][BillingFrequency.Monthly] * 12;
    const annual = TIER_PRICES[tier][BillingFrequency.Annual];
    return (monthlyYearly - annual) / 100;
  });
  return Math.max(...savings);
}

function formatPrice(cents: number, frequency: BillingFrequency): string {
  if (cents === 0) return "Free";
  return `$${(cents / 100).toFixed(0)}/${frequency === BillingFrequency.Monthly ? "mo" : "yr"}`;
}

export default function SelectPlanPage() {
  const navigate = useNavigate();
  const [frequency, setFrequency] = useState<BillingFrequency>(BillingFrequency.Monthly);
  const [selected, setSelected] = useState<AccountTier>(AccountTier.Basic); // default to popular
  const [showPayment, setShowPayment] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const maxSavings = computeMaxAnnualSavings();
  const selectedPrice = TIER_PRICES[selected][frequency];

  async function handleConfirm() {
    setError(null);
    if (selected === AccountTier.Free) {
      setLoading(true);
      try {
        await api.subscriptions.create(selected, frequency);
        navigate("/app/dashboard");
      } catch (err) {
        setError(err instanceof ApiRequestError ? err.message : "Failed to create subscription");
      } finally {
        setLoading(false);
      }
    } else {
      setShowPayment(true);
    }
  }

  async function handlePayment(paymentMethodId: string, nickname: string, _setAsDefault: boolean) {
    await api.paymentMethods.add(paymentMethodId, nickname || undefined);
    await api.subscriptions.create(selected, frequency, paymentMethodId);
    navigate("/app/dashboard");
  }

  return (
    <Elements stripe={stripePromise}>
      <div className="min-h-screen pb-24">
        <nav className="fixed top-0 left-0 right-0 h-16 bg-body/85 backdrop-blur border-b border-border px-6 flex items-center z-10">
          <Logo href="/app/dashboard" />
        </nav>

        <main className="max-w-6xl mx-auto px-6 pt-24 text-center">
          <h1 className="text-3xl font-bold mb-8">Choose your plan</h1>

          {/* Frequency toggle */}
          <div className="inline-flex items-center gap-3 mb-12 text-sm">
            <span className={frequency === BillingFrequency.Monthly ? "text-white" : "text-muted"}>Monthly</span>
            <button
              onClick={() => setFrequency(frequency === BillingFrequency.Monthly ? BillingFrequency.Annual : BillingFrequency.Monthly)}
              className="relative w-10 h-5 bg-border rounded-full"
            >
              <span
                className={`absolute top-[3px] left-[3px] w-[14px] h-[14px] bg-accent rounded-full transition-transform duration-200 ${
                  frequency === BillingFrequency.Annual ? "translate-x-[20px]" : "translate-x-0"
                }`}
              />
            </button>
            <span className={frequency === BillingFrequency.Annual ? "text-white" : "text-muted"}>Annual</span>
            <span className="text-xs bg-success/20 text-success px-2 py-0.5 rounded-full font-medium ml-1">
              Save up to ${maxSavings.toFixed(0)}/yr
            </span>
          </div>

          {error && <p className="text-sm text-danger mb-6">{error}</p>}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-6xl mx-auto">
            {PLAN_DEFS.map((plan) => {
              const tier = TIER_MAP[plan.id as keyof typeof TIER_MAP];
              const price = TIER_PRICES[tier][frequency];
              const original = TIER_PRICES_ORIGINAL[tier][frequency];
              const isSelected = tier === selected;
              return (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  price={price === 0 ? "Free" : `$${(price / 100).toFixed(0)}`}
                  priceSuffix={price === 0 ? "forever" : `/${frequency === BillingFrequency.Monthly ? "mo" : "yr"}`}
                  originalPrice={original > price ? `$${(original / 100).toFixed(0)}` : undefined}
                  selected={isSelected}
                  onSelect={() => setSelected(tier)}
                />
              );
            })}
          </div>

          <p className="text-xs text-muted text-center mt-4">1 credit = 15 minutes of interview time · All prices in USD</p>

          <div className="mt-10 flex justify-end max-w-6xl mx-auto">
            <button
              onClick={handleConfirm}
              disabled={loading}
              className="px-10 py-3 bg-accent hover:bg-accent-hover text-white rounded-md text-sm font-semibold disabled:opacity-50"
            >
              {loading ? "Processing…" : selected === AccountTier.Free ? "Confirm & Continue" : "Continue to Payment"}
            </button>
          </div>
        </main>

        <Footer />

        <PaymentModal
          open={showPayment}
          tierLabel={PLAN_DEFS.find((p) => TIER_MAP[p.id as keyof typeof TIER_MAP] === selected)?.name ?? ""}
          frequencyLabel={frequency === BillingFrequency.Monthly ? "Monthly" : "Annual"}
          amountLabel={formatPrice(selectedPrice, frequency)}
          onClose={() => setShowPayment(false)}
          onPaymentMethod={handlePayment}
        />
      </div>
    </Elements>
  );
}
