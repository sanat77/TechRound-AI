import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AccountTier, BillingFrequency, TIER_PRICES } from "@techround/shared";
import { api } from "../lib/api.js";

interface SubData {
  tier: AccountTier;
  billingFrequency: BillingFrequency;
  nextBillingDate: string;
}

export function PlanPanel() {
  const [sub, setSub] = useState<SubData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.subscriptions.getActive()
      .then((s) => setSub(s as unknown as SubData))
      .catch(() => setSub(null))
      .finally(() => setLoading(false));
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

      <Link to="/change-plan" className="text-sm text-accent hover:underline">Change plan or billing cycle →</Link>
    </div>
  );
}
