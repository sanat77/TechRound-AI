import { useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

interface PaymentFormProps {
  onPaymentMethod: (paymentMethodId: string) => void;
  loading: boolean;
  buttonLabel?: string;
}

export default function PaymentForm({ onPaymentMethod, loading, buttonLabel = "Pay" }: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setError(null);
    const card = elements.getElement(CardElement);
    if (!card) return;

    const { error: stripeError, paymentMethod } = await stripe.createPaymentMethod({
      type: "card",
      card,
    });

    if (stripeError) {
      setError(stripeError.message ?? "Card error");
      return;
    }

    onPaymentMethod(paymentMethod.id);
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
      <div style={{ border: "1px solid #ddd", borderRadius: 6, padding: 12 }}>
        <CardElement options={{ style: { base: { fontSize: "16px" } } }} />
      </div>
      {error && <p style={{ color: "red", marginTop: 8 }}>{error}</p>}
      <button type="submit" disabled={loading || !stripe} style={{ marginTop: 12, width: "100%" }}>
        {loading ? "Processing…" : buttonLabel}
      </button>
    </form>
  );
}
