import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AccountTier, BillingFrequency, TIER_PRICES } from "@techround/shared";
import { api } from "../lib/api.js";

interface SubData {
  tier: AccountTier;
  billingFrequency: BillingFrequency;
  startDate: string;
  nextBillingDate: string;
}

export function PlanPanel() {
  const [sub, setSub] = useState<SubData | null>(null);
  const [pending, setPending] = useState<SubData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.subscriptions.getActive().then((s) => setSub(s as unknown as SubData)).catch(() => setSub(null)),
      api.subscriptions.getPending().then((s) => setPending(s as unknown as SubData | null)).catch(() => setPending(null)),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-gray-400">Loading…</p>;

  const tier = sub?.tier ?? AccountTier.Free;
  const freq = sub?.billingFrequency ?? BillingFrequency.Monthly;
  const cents = TIER_PRICES[tier][freq];
  const price = cents === 0 ? "Free" : `$${(cents / 100).toFixed(0)}/${freq === BillingFrequency.Annual ? "yr" : "mo"}`;
  const freqLabel = freq === BillingFrequency.Annual ? "Annual" : "Monthly";
  const nextBilling = sub?.nextBillingDate
    ? new Date(sub.nextBillingDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : "—";

  return (
    <div>
      <h2 className="text-lg font-semibold mb-2">Plan & Subscription</h2>
      <p className="text-[13px] text-muted mb-6">Manage your current plan and billing cycle.</p>

      <div className="bg-body border border-border rounded-lg p-5 mb-4 space-y-3">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm font-semibold capitalize">{tier}</p>
            <p className="text-xs text-muted">{freqLabel} billing</p>
          </div>
          <span className="text-[11px] bg-accent/20 text-accent px-2 py-0.5 rounded-full font-medium">Active</span>
        </div>
        <div className="h-px bg-border" />
        <div className="flex justify-between text-[13px]">
          <span className="text-muted">Price</span>
          <span className="font-medium">{price}</span>
        </div>
        {tier !== AccountTier.Free && (
          <div className="flex justify-between text-[13px]">
            <span className="text-muted">Next billing</span>
            <span className="font-medium">{nextBilling}</span>
          </div>
        )}
      </div>

      {pending && (
        <div className="bg-warning/10 border border-warning/30 rounded-lg p-4 mb-4 text-sm">
          <p className="text-warning font-medium mb-1">Upcoming plan change</p>
          <p className="text-gray-300">
            Your plan will switch to <span className="text-white font-medium capitalize">{pending.tier}</span> on{" "}
            {new Date(pending.startDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}.
            {pending.tier === AccountTier.Free
              ? " You will not be charged after that date."
              : ` You'll be billed $${(TIER_PRICES[pending.tier][pending.billingFrequency] / 100).toFixed(0)}/${pending.billingFrequency === BillingFrequency.Annual ? "yr" : "mo"} starting then.`}
          </p>
        </div>
      )}

      <Link to="/app/change-plan" className="text-sm text-accent hover:underline">Change plan or billing cycle →</Link>
    </div>
  );
}
