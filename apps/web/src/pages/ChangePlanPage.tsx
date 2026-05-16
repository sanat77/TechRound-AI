import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { AccountTier, BillingFrequency, TIER_PRICES, TIER_PRICES_ORIGINAL } from "@techround/shared";
import { AppLayout } from "../components/layout/index.js";
import { PaymentModal } from "../components/PaymentModal.js";
import { ConfirmPlanModal } from "../components/ConfirmPlanModal.js";
import { PlanCard, PLAN_DEFS } from "../components/PricingCards.js";
import { api, ApiRequestError } from "../lib/api.js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const TIER_MAP = { free: AccountTier.Free, basic: AccountTier.Basic, premium: AccountTier.Premium } as const;

interface Preview {
  immediate: boolean;
  amountDueCents: number;
  creditCents: number;
  newPriceCents: number;
  effectiveDate: string;
}

export default function ChangePlanPage() {
  const navigate = useNavigate();
  const [currentTier, setCurrentTier] = useState<AccountTier | null>(null);
  const [currentFreq, setCurrentFreq] = useState<BillingFrequency>(BillingFrequency.Monthly);
  const [frequency, setFrequency] = useState<BillingFrequency>(BillingFrequency.Monthly);
  const [selected, setSelected] = useState<AccountTier | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    api.subscriptions.getActive().then((sub) => {
      const s = sub as unknown as { tier: AccountTier; billingFrequency: BillingFrequency };
      setCurrentTier(s.tier);
      setCurrentFreq(s.billingFrequency);
      setFrequency(s.billingFrequency);
    }).finally(() => setLoading(false));
  }, []);

  const targetTier = selected ?? currentTier;
  const hasChange = targetTier !== currentTier || frequency !== currentFreq;

  // Fetch preview from backend whenever selection changes
  useEffect(() => {
    if (!currentTier || !targetTier || !hasChange) { setPreview(null); return; }
    api.subscriptions.previewChange(targetTier, frequency)
      .then(setPreview)
      .catch(() => setPreview(null));
  }, [targetTier, frequency, currentTier, currentFreq, hasChange]);

  async function handleConfirm() {
    if (!hasChange || !targetTier) return;
    setShowConfirm(false);
    setConfirming(true);
    setError(null);
    try {
      await api.subscriptions.changePlan(targetTier, frequency);
      navigate("/app/settings");
    } catch (err: unknown) {
      const msg = err instanceof ApiRequestError ? err.message : "Failed to change plan";
      if (msg.toLowerCase().includes("no payment method")) {
        setShowPayment(true);
      } else {
        setError(msg);
      }
    } finally {
      setConfirming(false);
    }
  }

  async function handlePaymentAdded(paymentMethodId: string, nickname: string, setAsDefault: boolean) {
    await api.paymentMethods.add(paymentMethodId, nickname || undefined);
    if (setAsDefault) await api.paymentMethods.setDefault(paymentMethodId);
    setShowPayment(false);
    handleConfirm();
  }

  if (loading) {
    return (
      <AppLayout maxWidth="1152px" backHref="/app/settings" backLabel="Back to Settings">
        <p className="text-gray-400">Loading…</p>
      </AppLayout>
    );
  }

  function formatPrice(tier: AccountTier) {
    const cents = TIER_PRICES[tier][frequency];
    if (cents === 0) return "$0";
    return `$${(cents / 100).toFixed(0)}`;
  }

  const periodLabel = frequency === BillingFrequency.Monthly ? "/mo" : "/yr";
  const freqChanged = frequency !== currentFreq;

  return (
    <AppLayout maxWidth="1152px" backHref="/app/settings" backLabel="Back to Settings">
      <h1 className="text-2xl font-semibold mb-2">Change Plan</h1>
      <p className="text-sm text-muted mb-6">Select a new plan or billing cycle.</p>

      {/* Frequency toggle */}
      <div className="inline-flex items-center gap-3 mb-8 text-sm">
        <span className={frequency === BillingFrequency.Monthly ? "text-white" : "text-muted"}>Monthly</span>
        <button
          onClick={() => setFrequency(frequency === BillingFrequency.Monthly ? BillingFrequency.Annual : BillingFrequency.Monthly)}
          className="relative w-10 h-5 bg-border rounded-full"
        >
          <span className={`absolute top-[3px] left-[3px] w-[14px] h-[14px] bg-accent rounded-full transition-transform duration-200 ${frequency === BillingFrequency.Annual ? "translate-x-[20px]" : "translate-x-0"}`} />
        </button>
        <span className={frequency === BillingFrequency.Annual ? "text-white" : "text-muted"}>Annual</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {PLAN_DEFS.map((plan) => {
          const tier = TIER_MAP[plan.id as keyof typeof TIER_MAP];
          const price = TIER_PRICES[tier][frequency];
          const original = TIER_PRICES_ORIGINAL[tier][frequency];
          const isCurrent = tier === currentTier && !freqChanged;
          const isSelected = (tier === selected && selected !== currentTier) || (tier === currentTier && freqChanged && selected === null);
          const hasSelection = selected !== null && selected !== currentTier;
          return (
            <PlanCard
              key={plan.id}
              plan={plan}
              price={formatPrice(tier)}
              priceSuffix={price === 0 ? "forever" : periodLabel}
              originalPrice={original > price ? `$${(original / 100).toFixed(0)}` : undefined}
              selected={isSelected}
              current={isCurrent && !hasSelection}
              onSelect={() => setSelected(tier === currentTier ? null : tier)}
            />
          );
        })}
      </div>

      <p className="text-xs text-muted text-center mb-6">1 credit = 15 minutes of interview time · All prices in USD</p>

      {hasChange && preview && (
        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <h3 className="text-sm font-semibold mb-4">Billing Preview</h3>
          <div className="flex justify-between text-[13px] py-1.5">
            <span className="text-muted">New plan</span>
            <span className="font-medium">{PLAN_DEFS.find((p) => TIER_MAP[p.id as keyof typeof TIER_MAP] === targetTier)?.name} — ${(preview.newPriceCents / 100).toFixed(0)}{periodLabel}</span>
          </div>
          {preview.creditCents > 0 && (
            <div className="flex justify-between text-[13px] py-1.5">
              <span className="text-muted">Credit for unused time</span>
              <span className="text-success font-medium">−${(preview.creditCents / 100).toFixed(2)}</span>
            </div>
          )}
          <div className="h-px bg-border my-3" />
          {preview.immediate ? (
            <div className="flex justify-between text-sm py-1">
              <span className="font-semibold">Due today</span>
              <span className="font-bold">${(preview.amountDueCents / 100).toFixed(2)}</span>
            </div>
          ) : (
            <>
              <div className="flex justify-between text-sm py-1">
                <span className="font-semibold">Due today</span>
                <span className="font-bold">$0.00</span>
              </div>
              <p className="text-xs text-warning mt-3">
                Your new plan will begin on {new Date(preview.effectiveDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}. You'll continue to enjoy your current plan's features until then — no interruption.
              </p>
            </>
          )}
        </div>
      )}

      {error && <p className="text-sm text-danger mb-4">{error}</p>}

      <div className="flex gap-3">
        <button onClick={() => setShowConfirm(true)} disabled={!hasChange || confirming || !preview} className="px-6 py-3 bg-accent hover:bg-accent-hover text-white rounded-md text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed">
          {confirming ? "Processing…" : preview?.immediate ? "Confirm & Pay" : "Confirm Change"}
        </button>
        <Link to="/app/settings" className="px-6 py-3 border border-border text-gray-300 rounded-md text-sm font-medium hover:bg-border inline-block">Cancel</Link>
      </div>

      {preview && (
        <ConfirmPlanModal
          open={showConfirm}
          onConfirm={handleConfirm}
          onCancel={() => setShowConfirm(false)}
          planLabel={PLAN_DEFS.find((p) => TIER_MAP[p.id as keyof typeof TIER_MAP] === targetTier)?.name ?? ""}
          frequency={frequency}
          immediate={preview.immediate}
          amountDueCents={preview.amountDueCents}
          creditCents={preview.creditCents}
          newPriceCents={preview.newPriceCents}
          effectiveDate={preview.effectiveDate}
        />
      )}

      <Elements stripe={stripePromise}>
        <PaymentModal
          open={showPayment}
          mode="card"
          onClose={() => setShowPayment(false)}
          onPaymentMethod={handlePaymentAdded}
        />
      </Elements>
    </AppLayout>
  );
}
