import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { AccountTier, BillingFrequency, TIER_PRICES } from "@techround/shared";
import { Footer } from "../components/layout/Footer.js";
import { PaymentModal } from "../components/PaymentModal.js";
import { api, ApiRequestError } from "../lib/api.js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

interface PlanDef {
  tier: AccountTier;
  label: string;
  credits: string;
  creditsDetail: string;
  features: string[];
  popular?: boolean;
}

const PLANS: PlanDef[] = [
  { tier: AccountTier.Free, label: "Free", credits: "2 credits/month (30 min)", creditsDetail: "Up to 30 min each", features: ["AI-powered mock interviews", "Coding & behavioral types", "Basic feedback report"] },
  { tier: AccountTier.Basic, label: "Basic", credits: "40 credits/month (10 hrs)", creditsDetail: "Up to 45 min each", features: ["Everything in Free", "System design interviews", "Detailed scoring", "Interview history"], popular: true },
  { tier: AccountTier.Premium, label: "Premium", credits: "Unlimited credits", creditsDetail: "Up to 60 min each", features: ["Everything in Basic", "Priority AI response", "Custom topic selection", "Exportable reports"] },
];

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
        navigate("/dashboard");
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
    navigate("/dashboard");
  }

  return (
    <Elements stripe={stripePromise}>
      <div className="min-h-screen pb-16">
        <nav className="fixed top-0 left-0 right-0 h-[60px] bg-card border-b border-border px-6 flex items-center z-10">
          <Link to="/dashboard" className="font-semibold text-lg hover:text-accent">Intervue AI</Link>
        </nav>

        <main className="max-w-[1000px] mx-auto px-6 pt-[108px] text-center">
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-[900px] mx-auto">
            {PLANS.map((plan) => {
              const price = TIER_PRICES[plan.tier][frequency];
              const isSelected = plan.tier === selected;
              return (
                <div
                  key={plan.tier}
                  className={`relative bg-card border rounded-xl p-8 flex flex-col transition-colors ${
                    isSelected ? "border-accent" : "border-border"
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-white text-xs font-semibold px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  )}
                  <p className="text-base font-semibold text-muted mb-2">{plan.label}</p>
                  <p className="text-3xl font-bold mb-1">
                    {price === 0 ? "Free" : `$${(price / 100).toFixed(0)}`}
                    {price > 0 && (
                      <span className="text-sm text-muted font-normal">
                        /{frequency === BillingFrequency.Monthly ? "mo" : "yr"}
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-accent font-medium mb-0.5">{plan.credits}</p>
                  <p className="text-xs text-muted mb-6">{plan.creditsDetail}</p>
                  <ul className="flex-1 mb-6 space-y-1.5">
                    {plan.features.map((f) => (
                      <li key={f} className="text-sm text-gray-300 pl-5 relative before:content-['✓'] before:absolute before:left-0 before:text-accent">
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => setSelected(plan.tier)}
                    className={`w-full p-3 rounded-md text-sm font-medium transition-colors ${
                      isSelected
                        ? "bg-accent text-white cursor-default"
                        : "border border-border text-white hover:bg-border"
                    }`}
                  >
                    {isSelected ? "Selected" : "Select"}
                  </button>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-muted text-center mt-4">1 credit = 15 minutes of interview time · All prices in USD</p>

          <div className="mt-10 flex justify-end max-w-[900px] mx-auto">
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
          tierLabel={PLANS.find((p) => p.tier === selected)?.label ?? ""}
          frequencyLabel={frequency === BillingFrequency.Monthly ? "Monthly" : "Annual"}
          amountLabel={formatPrice(selectedPrice, frequency)}
          onClose={() => setShowPayment(false)}
          onPaymentMethod={handlePayment}
        />
      </div>
    </Elements>
  );
}
