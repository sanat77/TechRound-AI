import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { api, ApiRequestError } from "../lib/api.js";
import { AccountTier, BillingFrequency } from "@techround/shared";
import PaymentForm from "../components/PaymentForm.js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const TIERS = [
  { value: AccountTier.Free, label: "Free", description: "2 credits/month (up to 30 min)", monthly: "$0", annual: "$0" },
  { value: AccountTier.Basic, label: "Basic", description: "40 credits/month (up to 10 hrs)", monthly: "$9/mo", annual: "$90/yr" },
  { value: AccountTier.Premium, label: "Premium", description: "Unlimited interviews", monthly: "$29/mo", annual: "$290/yr" },
] as const;

export default function SelectTierPage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<AccountTier | "">("");
  const [frequency, setFrequency] = useState<BillingFrequency>(BillingFrequency.Monthly);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPaid = selected === AccountTier.Basic || selected === AccountTier.Premium;

  async function handleFreeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selected !== AccountTier.Free) return;
    setError(null);
    setLoading(true);
    try {
      await api.subscriptions.create(selected, frequency);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to create subscription");
    } finally {
      setLoading(false);
    }
  }

  async function handlePayment(paymentMethodId: string) {
    if (!selected || !isPaid) return;
    setError(null);
    setLoading(true);
    try {
      await api.subscriptions.create(selected, frequency, paymentMethodId);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 560, margin: "60px auto", padding: "0 16px" }}>
      <h2>Choose your plan</h2>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button
          type="button"
          onClick={() => setFrequency(BillingFrequency.Monthly)}
          style={{ fontWeight: frequency === BillingFrequency.Monthly ? 700 : 400, textDecoration: frequency === BillingFrequency.Monthly ? "underline" : "none" }}
        >
          Monthly
        </button>
        <button
          type="button"
          onClick={() => setFrequency(BillingFrequency.Annual)}
          style={{ fontWeight: frequency === BillingFrequency.Annual ? 700 : 400, textDecoration: frequency === BillingFrequency.Annual ? "underline" : "none" }}
        >
          Annual
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {TIERS.map((t) => (
          <label
            key={t.value}
            style={{
              border: selected === t.value ? "2px solid #0070f3" : "1px solid #ddd",
              borderRadius: 8,
              padding: 16,
              cursor: "pointer",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <input
                type="radio"
                name="tier"
                value={t.value}
                checked={selected === t.value}
                onChange={() => setSelected(t.value)}
                style={{ marginRight: 8 }}
              />
              <strong>{t.label}</strong>
              <span style={{ color: "#666", marginLeft: 8, fontSize: 13 }}>{t.description}</span>
            </div>
            <span style={{ fontWeight: 600 }}>{frequency === BillingFrequency.Monthly ? t.monthly : t.annual}</span>
          </label>
        ))}
      </div>

      {error && <p style={{ color: "red", marginTop: 12 }}>{error}</p>}

      {selected === AccountTier.Free && (
        <form onSubmit={handleFreeSubmit}>
          <button type="submit" disabled={loading} style={{ marginTop: 16, width: "100%" }}>
            {loading ? "Setting up…" : "Continue with Free"}
          </button>
        </form>
      )}

      {isPaid && (
        <Elements stripe={stripePromise}>
          <PaymentForm
            onPaymentMethod={handlePayment}
            loading={loading}
            buttonLabel={`Subscribe — ${frequency === BillingFrequency.Monthly
              ? TIERS.find((t) => t.value === selected)?.monthly
              : TIERS.find((t) => t.value === selected)?.annual}`}
          />
        </Elements>
      )}
    </main>
  );
}
