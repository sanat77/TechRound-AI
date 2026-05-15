import { useEffect, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { api } from "../lib/api.js";
import { PaymentModal } from "./PaymentModal.js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

interface PaymentCard {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  nickname: string | null;
  isDefault: boolean;
}

export function BillingPanel() {
  const [cards, setCards] = useState<PaymentCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  function refreshCards() {
    api.paymentMethods.list()
      .then((data) => setCards(data as PaymentCard[]))
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => { refreshCards(); }, []);

  async function handleAddCard(paymentMethodId: string, nickname: string, setAsDefault: boolean) {
    await api.paymentMethods.add(paymentMethodId, nickname || undefined);
    if (setAsDefault) {
      await api.paymentMethods.setDefault(paymentMethodId);
    }
    setShowAdd(false);
    refreshCards();
  }

  return (
    <Elements stripe={stripePromise}>
      <div>
        <h2 className="text-lg font-semibold mb-2">Payment Methods</h2>
        <p className="text-[13px] text-muted mb-6">Manage your saved cards. The default card is used for subscription renewals.</p>
        {loading ? (
          <p className="text-sm text-gray-400">Loading…</p>
        ) : cards.length === 0 ? (
          <p className="text-sm text-gray-400 mb-4">No payment methods on file.</p>
        ) : (
          <div className="space-y-3 mb-4">
            {cards.map((card) => (
              <div key={card.id} className="flex justify-between items-center p-3 bg-body border border-border rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="px-2 h-6 bg-border rounded flex items-center justify-center text-[10px] text-muted uppercase whitespace-nowrap">{card.brand}</span>
                  <div>
                    <p className="text-[13px] font-medium">
                      {card.nickname ? card.nickname : `•••• ${card.last4}`}
                      {card.isDefault && <span className="text-[10px] bg-success/20 text-success px-1.5 py-0.5 rounded-full ml-2">Default</span>}
                    </p>
                    <p className="text-xs text-muted">
                      {card.nickname && <span>•••• {card.last4} · </span>}
                      Exp {card.expMonth}/{card.expYear}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  {!card.isDefault && (
                    <button onClick={() => api.paymentMethods.setDefault(card.id).then(refreshCards)} className="text-xs text-accent">Set default</button>
                  )}
                  {card.isDefault ? (
                    <span className="text-xs text-zinc-600 cursor-not-allowed" title="Set another card as default first">Remove</span>
                  ) : (
                    <button onClick={() => api.paymentMethods.remove(card.id).then(refreshCards)} className="text-xs text-danger">Remove</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        <button onClick={() => setShowAdd(true)} className="px-4 py-2 bg-accent hover:bg-accent-hover text-white rounded-md text-sm font-medium">+ Add New Card</button>

        <PaymentModal
          open={showAdd}
          mode="card"
          onClose={() => setShowAdd(false)}
          onPaymentMethod={handleAddCard}
        />
      </div>
    </Elements>
  );
}
