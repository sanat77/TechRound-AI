import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { AccountTier, BillingFrequency, TIER_PRICES } from "@techround/shared";
import { AppLayout } from "../components/layout/index.js";
import { PaymentModal } from "../components/PaymentModal.js";
import { ConfirmPlanModal } from "../components/ConfirmPlanModal.js";
import { api, ApiRequestError } from "../lib/api.js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const PLANS = [
  { tier: AccountTier.Free, label: "Free", credits: "2 credits/month (30 min)", features: ["AI mock interviews", "Basic feedback"] },
  { tier: AccountTier.Basic, label: "Basic", credits: "40 credits/month (10 hrs)", features: ["System design interviews", "Detailed scoring", "Interview history"] },
  { tier: AccountTier.Premium, label: "Premium", credits: "Unlimited credits", features: ["All Basic features", "Priority AI", "Custom topics", "Exportable reports"] },
];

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
      navigate("/settings");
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
      <AppLayout maxWidth="900px" backHref="/settings" backLabel="Back to Settings">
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
    <AppLayout maxWidth="900px" backHref="/settings" backLabel="Back to Settings">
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

      <div className="grid grid-cols-3 gap-5 mb-8">
        {PLANS.map((plan) => {
          const isCurrent = plan.tier === currentTier && !freqChanged;
          const isSelected = (plan.tier === selected && selected !== currentTier) || (plan.tier === currentTier && freqChanged && selected === null);
          return (
            <div key={plan.tier} onClick={() => setSelected(plan.tier === currentTier ? null : plan.tier)} className={`relative bg-card border rounded-lg p-5 transition-colors ${isSelected ? "border-accent cursor-pointer" : "border-border cursor-pointer hover:border-accent"}`}>
              {isCurrent && <span className="absolute top-2.5 right-3 text-[10px] bg-border text-muted px-2 py-0.5 rounded-full">Current</span>}
              {isSelected && <span className="absolute top-2.5 right-3 text-[10px] bg-accent/20 text-accent px-2 py-0.5 rounded-full">Selected</span>}
              <p className="text-[13px] text-muted font-medium mb-1">{plan.label}</p>
              <p className="text-2xl font-bold mb-1">{formatPrice(plan.tier)}<span className="text-sm text-muted font-normal">{periodLabel}</span></p>
              <p className="text-xs text-accent mb-3">{plan.credits}</p>
              <ul className="space-y-1">
                {plan.features.map((f) => (<li key={f} className="text-xs text-gray-400 pl-4 relative before:content-['✓'] before:absolute before:left-0 before:text-accent before:text-[11px]">{f}</li>))}
              </ul>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-muted text-center mb-6">1 credit = 15 minutes of interview time · All prices in USD</p>

      {hasChange && preview && (
        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <h3 className="text-sm font-semibold mb-4">Billing Preview</h3>
          <div className="flex justify-between text-[13px] py-1.5">
            <span className="text-muted">New plan</span>
            <span className="font-medium">{PLANS.find((p) => p.tier === targetTier)?.label} — ${(preview.newPriceCents / 100).toFixed(0)}{periodLabel}</span>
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
        <Link to="/settings" className="px-6 py-3 border border-border text-gray-300 rounded-md text-sm font-medium hover:bg-border inline-block">Cancel</Link>
      </div>

      {preview && (
        <ConfirmPlanModal
          open={showConfirm}
          onConfirm={handleConfirm}
          onCancel={() => setShowConfirm(false)}
          planLabel={PLANS.find((p) => p.tier === targetTier)?.label ?? ""}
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
