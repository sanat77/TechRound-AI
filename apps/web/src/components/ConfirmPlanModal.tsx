import { BillingFrequency } from "@techround/shared";

interface ConfirmPlanModalProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  planLabel: string;
  frequency: BillingFrequency;
  immediate: boolean;
  amountDueCents: number;
  creditCents: number;
  newPriceCents: number;
  effectiveDate: string;
}

export function ConfirmPlanModal({ open, onConfirm, onCancel, planLabel, frequency, immediate, amountDueCents, creditCents, newPriceCents, effectiveDate }: ConfirmPlanModalProps) {
  if (!open) return null;

  const freqLabel = frequency === BillingFrequency.Monthly ? "mo" : "yr";
  const dateStr = new Date(effectiveDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={onCancel}>
      <div className="bg-card border border-border rounded-lg p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">Confirm Plan Change</h3>

        {immediate ? (
          <div className="space-y-3 text-sm text-gray-300">
            <p>You're upgrading to <span className="text-white font-medium">{planLabel}</span> ({frequency === BillingFrequency.Monthly ? "Monthly" : "Annual"}).</p>
            <p>We'll charge <span className="text-white font-bold">${(amountDueCents / 100).toFixed(2)}</span> to your payment method today{creditCents > 0 ? ` (after a $${(creditCents / 100).toFixed(2)} credit for unused time)` : ""}.</p>
            <p>Your current plan will be cancelled immediately and the new plan starts now.</p>
          </div>
        ) : (
          <div className="space-y-3 text-sm text-gray-300">
            <p>You're switching to <span className="text-white font-medium">{planLabel}</span> ({frequency === BillingFrequency.Monthly ? "Monthly" : "Annual"}).</p>
            <p>Your current plan stays active until <span className="text-white font-medium">{dateStr}</span>. You won't be charged again on your current plan.</p>
            {newPriceCents > 0 ? (
              <p>Starting {dateStr}, you'll be billed <span className="text-white font-bold">${(newPriceCents / 100).toFixed(0)}/{freqLabel}</span>.</p>
            ) : (
              <p>You will not be charged going forward.</p>
            )}
          </div>
        )}

        <div className="flex gap-3 mt-6">
          <button onClick={onConfirm} className="flex-1 px-4 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-md text-sm font-medium">
            {immediate ? `Pay $${(amountDueCents / 100).toFixed(2)} & Switch` : "Confirm"}
          </button>
          <button onClick={onCancel} className="flex-1 px-4 py-2.5 border border-border text-gray-300 rounded-md text-sm font-medium hover:bg-border">
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
