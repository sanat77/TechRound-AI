import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { AccountTier, BillingFrequency, TIER_PRICES, TIER_RANK } from "@techround/shared";
import type { Subscription } from "@techround/shared";
import { api, ApiRequestError } from "../lib/api.js";
import PaymentForm from "../components/PaymentForm.js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const TIERS = [
  { value: AccountTier.Free, label: "Free", description: "2 credits/month (up to 30 min)" },
  { value: AccountTier.Basic, label: "Basic", description: "40 credits/month (up to 10 hrs)" },
  { value: AccountTier.Premium, label: "Premium", description: "Unlimited interviews" },
];

function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function formatPrice(tier: AccountTier, frequency: BillingFrequency): string {
  const cents = TIER_PRICES[tier][frequency];
  if (cents === 0) return "Free";
  return `${formatCents(cents)}/${frequency === BillingFrequency.Monthly ? "mo" : "yr"}`;
}

export default function PlanPage() {
  const navigate = useNavigate();
  const [active, setActive] = useState<Subscription | null>(null);
  const [pending, setPending] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    tier?: AccountTier;
    frequency?: BillingFrequency;
    action: "upgrade" | "downgrade" | "frequency_up" | "frequency_down";
    amountDueCents?: number;
    creditCents?: number;
    effectiveDate?: string;
  } | null>(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  useEffect(() => {
    Promise.all([
      api.subscriptions.getActive(),
      api.subscriptions.getPending(),
    ]).then(([activeSub, pendingSub]) => {
      setActive(activeSub);
      setPending(pendingSub);
    }).catch(() => setError("Failed to load subscription"))
      .finally(() => setLoading(false));
  }, []);

  async function handleTierSelect(tier: AccountTier) {
    if (!active) return;
    setError(null);
    setConfirmation(null);

    const isUpgrade = TIER_RANK[tier] > TIER_RANK[active.tier];

    if (isUpgrade) {
      setActionLoading(true);
      try {
        const preview = await api.subscriptions.previewTierChange(tier);
        setConfirmation({ tier, action: "upgrade", amountDueCents: preview.amountDueCents, creditCents: preview.creditCents });
      } catch (err) {
        setError(err instanceof ApiRequestError ? err.message : "Failed to get preview");
      } finally {
        setActionLoading(false);
      }
    } else {
      // Downgrade — compute effective date client-side from active.endDate
      const effectiveDate = nextDay(active.endDate);
      setConfirmation({ tier, action: "downgrade", effectiveDate });
    }
  }

  async function handleConfirm() {
    if (!confirmation) return;
    setActionLoading(true);
    setError(null);
    try {
      if (confirmation.tier) {
        const res = await api.subscriptions.changeTier(confirmation.tier);
        if (res.action === "downgrade_scheduled") {
          const pendingSub = await api.subscriptions.getPending();
          setPending(pendingSub);
        } else {
          setActive(res.subscription);
          setPending(null);
        }
      } else if (confirmation.frequency) {
        const res = await api.subscriptions.changeFrequency(confirmation.frequency);
        if (res.action === "frequency_change_scheduled") {
          const pendingSub = await api.subscriptions.getPending();
          setPending(pendingSub);
        } else {
          setActive(res.subscription);
          setPending(null);
        }
      }
      setConfirmation(null);
      setShowPaymentForm(false);
    } catch (err) {
      const msg = err instanceof ApiRequestError ? err.message : "Failed to change plan";
      if (msg === "Your card was declined." || msg === "No payment method on file") {
        setShowPaymentForm(true);
        setError(msg);
      } else {
        setError(msg);
      }
    } finally {
      setActionLoading(false);
    }
  }

  async function handlePaymentAndConfirm(paymentMethodId: string) {
    // Add the card first, then retry the change
    setActionLoading(true);
    setError(null);
    try {
      await api.paymentMethods.add(paymentMethodId);
      await api.paymentMethods.setDefault(paymentMethodId);
      await handleConfirm();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Payment failed");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleFrequencyChange(newFrequency: BillingFrequency) {
    if (!active || active.billingFrequency === newFrequency) return;
    setError(null);
    setConfirmation(null);
    setShowPaymentForm(false);

    const newPrice = TIER_PRICES[active.tier][newFrequency];
    const oldPrice = TIER_PRICES[active.tier][active.billingFrequency];

    if (newPrice > oldPrice) {
      setActionLoading(true);
      try {
        const preview = await api.subscriptions.previewFrequencyChange(newFrequency);
        setConfirmation({ frequency: newFrequency, action: "frequency_up", amountDueCents: preview.amountDueCents, creditCents: preview.creditCents });
      } catch (err) {
        setError(err instanceof ApiRequestError ? err.message : "Failed to get preview");
      } finally {
        setActionLoading(false);
      }
    } else {
      const effectiveDate = nextDay(active.endDate);
      setConfirmation({ frequency: newFrequency, action: "frequency_down", effectiveDate });
    }
  }

  async function handleCancelPending() {
    setError(null);
    setActionLoading(true);
    try {
      await api.subscriptions.cancelPending();
      setPending(null);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to cancel");
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) return <p style={{ textAlign: "center", marginTop: 60 }}>Loading…</p>;

  const currentTier = active?.tier ?? AccountTier.Free;
  const frequency = active?.billingFrequency ?? BillingFrequency.Monthly;

  return (
    <main style={{ maxWidth: 600, margin: "60px auto", padding: "0 16px" }}>
      <button onClick={() => navigate("/dashboard")} style={{ marginBottom: 16 }}>← Dashboard</button>

      <h2>Manage Plan</h2>

      {/* Current plan info */}
      <section style={{ marginBottom: 24, padding: 16, border: "1px solid #ddd", borderRadius: 8 }}>
        <p><strong>Current plan:</strong> {active?.tier} ({frequency.toLowerCase()})</p>
        <p><strong>Price:</strong> {formatPrice(currentTier, frequency)}</p>
        {active && active.tier !== AccountTier.Free && (
          <p><strong>Current period ends:</strong> {active.endDate}</p>
        )}
      </section>

      {/* Billing frequency toggle */}
      {active && active.tier !== AccountTier.Free && (
        <section style={{ marginBottom: 24, padding: 16, border: "1px solid #ddd", borderRadius: 8 }}>
          <p style={{ marginBottom: 8 }}><strong>Billing frequency</strong></p>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => handleFrequencyChange(BillingFrequency.Monthly)}
              disabled={actionLoading || frequency === BillingFrequency.Monthly}
              style={{ fontWeight: frequency === BillingFrequency.Monthly ? 700 : 400 }}
            >
              Monthly
            </button>
            <button
              onClick={() => handleFrequencyChange(BillingFrequency.Annual)}
              disabled={actionLoading || frequency === BillingFrequency.Annual}
              style={{ fontWeight: frequency === BillingFrequency.Annual ? 700 : 400 }}
            >
              Annual (save ~17%)
            </button>
          </div>
        </section>
      )}

      {/* Pending downgrade banner */}
      {pending && (
        <section style={{ marginBottom: 24, padding: 16, border: "1px solid #f0ad4e", borderRadius: 8, background: "#fef9e7" }}>
          <p>
            <strong>Scheduled:</strong> Downgrade to <strong>{pending.tier}</strong> on {pending.startDate}
          </p>
          <p style={{ fontSize: 13, color: "#666" }}>
            New price: {formatPrice(pending.tier, pending.billingFrequency)}
          </p>
          <button onClick={handleCancelPending} disabled={actionLoading}>
            Cancel scheduled downgrade
          </button>
        </section>
      )}

      {/* Confirmation dialog */}
      {confirmation && (
        <section style={{ marginBottom: 24, padding: 16, border: "1px solid #0070f3", borderRadius: 8, background: "#f0f7ff" }}>
          {(confirmation.action === "upgrade" || confirmation.action === "frequency_up") ? (
            <>
              <p><strong>{confirmation.tier ? `Upgrade to ${confirmation.tier}` : `Switch to ${confirmation.frequency}`}</strong></p>
              <p>Prorated credit for unused time: {formatCents(confirmation.creditCents ?? 0)}</p>
              <p>Amount due now: <strong>{formatCents(confirmation.amountDueCents ?? 0)}</strong></p>
            </>
          ) : (
            <>
              <p><strong>{confirmation.tier ? `Downgrade to ${confirmation.tier}` : `Switch to ${confirmation.frequency}`}</strong></p>
              <p>Your current plan stays active until <strong>{active?.endDate}</strong>.</p>
              <p>Change takes effect: {confirmation.effectiveDate}</p>
            </>
          )}

          {showPaymentForm ? (
            <Elements stripe={stripePromise}>
              <PaymentForm onPaymentMethod={handlePaymentAndConfirm} loading={actionLoading} buttonLabel="Add card & confirm" />
            </Elements>
          ) : (
            <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
              <button onClick={handleConfirm} disabled={actionLoading}>
                {actionLoading ? "Processing…" : "Confirm"}
              </button>
              <button onClick={() => { setConfirmation(null); setShowPaymentForm(false); }} disabled={actionLoading}>
                Cancel
              </button>
            </div>
          )}
        </section>
      )}

      {error && <p style={{ color: "red", marginBottom: 16 }}>{error}</p>}

      {/* Tier cards */}
      <h3>Choose a plan</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {TIERS.map((t) => {
          const isCurrent = t.value === currentTier;
          const isUpgrade = TIER_RANK[t.value] > TIER_RANK[currentTier];
          const isDowngrade = TIER_RANK[t.value] < TIER_RANK[currentTier];

          return (
            <div
              key={t.value}
              style={{
                border: isCurrent ? "2px solid #0070f3" : "1px solid #ddd",
                borderRadius: 8,
                padding: 16,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: isCurrent ? 0.7 : 1,
              }}
            >
              <div>
                <strong>{t.label}</strong>
                <span style={{ color: "#666", marginLeft: 8, fontSize: 13 }}>{t.description}</span>
                <br />
                <span style={{ fontSize: 13 }}>{formatPrice(t.value, frequency)}</span>
              </div>
              <div>
                {isCurrent && <span style={{ color: "#0070f3", fontWeight: 600 }}>Current</span>}
                {isUpgrade && (
                  <button onClick={() => handleTierSelect(t.value)} disabled={actionLoading}>
                    Upgrade
                  </button>
                )}
                {isDowngrade && (
                  <button onClick={() => handleTierSelect(t.value)} disabled={actionLoading}>
                    Downgrade
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Rules */}
      <div style={{ marginTop: 24, fontSize: 13, color: "#666" }}>
        <p><strong>How changes work:</strong></p>
        <ul>
          <li>Upgrades take effect immediately. You receive a prorated credit for unused days on your current plan.</li>
          <li>Downgrades take effect at the end of your current billing period.</li>
          <li>You can cancel a scheduled downgrade at any time before it takes effect.</li>
        </ul>
      </div>
    </main>
  );
}

function nextDay(dateStr: string): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0]!;
}
