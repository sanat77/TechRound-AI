import { useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

const cardElementOptions = {
  style: {
    base: {
      color: "#ffffff",
      fontFamily: "Inter, sans-serif",
      fontSize: "14px",
      "::placeholder": { color: "#52525b" },
      iconColor: "#a1a1aa",
    },
    invalid: { color: "#f87171", iconColor: "#f87171" },
  },
};

interface PaymentModalProps {
  open: boolean;
  tierLabel?: string;
  frequencyLabel?: string;
  amountLabel?: string;
  mode?: "payment" | "card";
  onClose: () => void;
  onPaymentMethod: (paymentMethodId: string, nickname: string, setAsDefault: boolean) => Promise<void>;
}

export function PaymentModal({ open, tierLabel, frequencyLabel, amountLabel, mode = "payment", onClose, onPaymentMethod }: PaymentModalProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [nickname, setNickname] = useState("");
  const [setAsDefault, setSetAsDefault] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setError(null);
    setLoading(true);
    const card = elements.getElement(CardElement);
    if (!card) { setLoading(false); return; }

    const { error: stripeError, paymentMethod } = await stripe.createPaymentMethod({ type: "card", card });
    if (stripeError || !paymentMethod) {
      setError(stripeError?.message ?? "Card error");
      setLoading(false);
      return;
    }

    try {
      await onPaymentMethod(paymentMethod.id, nickname, setAsDefault);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-card border border-border rounded-xl w-full max-w-[480px] p-10" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-6">{mode === "card" ? "Add Card" : "Complete Payment"}</h2>

        {mode === "payment" && (
          <><div className="space-y-2 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Plan</span>
              <span className="font-medium">{tierLabel}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted">Frequency</span>
              <span className="font-medium">{frequencyLabel}</span>
            </div>
            <div className="flex justify-between text-base pt-1">
              <span className="text-muted text-sm">Amount</span>
              <span className="font-semibold">{amountLabel}</span>
            </div>
          </div>

          <div className="h-px bg-border mb-6" /></>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-xs text-muted mb-1.5">Card details</label>
            <div className="p-3 bg-body border border-border rounded-md">
              <CardElement options={cardElementOptions} />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-xs text-muted mb-1.5">Card nickname (optional)</label>
            <input
              type="text"
              placeholder="e.g. Personal Visa"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full p-3 bg-body border border-border rounded-md text-white text-sm outline-none focus:border-accent placeholder:text-zinc-600"
            />
          </div>

          <label className="flex items-center gap-2 mb-6 cursor-pointer">
            <input
              type="checkbox"
              checked={setAsDefault}
              onChange={(e) => setSetAsDefault(e.target.checked)}
              className="w-4 h-4 accent-accent"
            />
            <span className="text-sm text-gray-300">Set as default payment method</span>
          </label>

          {error && <p className="text-sm text-danger mb-4">{error}</p>}

          <button
            type="submit"
            disabled={!stripe || loading}
            className="w-full p-3 bg-accent hover:bg-accent-hover text-white rounded-md text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed mb-4"
          >
            {loading ? "Processing…" : mode === "card" ? "Add Card" : `Pay ${amountLabel}`}
          </button>

          <button type="button" onClick={onClose} className="block w-full text-center text-sm text-muted hover:text-white">
            Cancel
          </button>
        </form>

        <div className="flex flex-col items-center gap-1 mt-6">
          <div className="flex items-center gap-1.5 text-xs text-zinc-600">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>
            Secured by Stripe
          </div>
          <p className="text-[11px] text-zinc-600 text-center">We never store your card details — payments are processed entirely by Stripe.</p>
          <p className="text-[11px] text-zinc-600 text-center mt-1">By paying, you agree to our <a href="/terms" target="_blank" className="text-zinc-500 hover:text-white">Terms</a> and <a href="/privacy" target="_blank" className="text-zinc-500 hover:text-white">Privacy Policy</a>.</p>
        </div>
      </div>
    </div>
  );
}
