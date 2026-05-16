import { Link } from "react-router-dom";

export interface PlanDef {
  id: string;
  name: string;
  description: string;
  credits: string;
  creditsDetail: string;
  features: string[];
  popular?: boolean;
}

export const PLAN_DEFS: PlanDef[] = [
  {
    id: "free",
    name: "Free",
    description: "Try it out, no credit card required.",
    credits: "2 credits/month (30 min)",
    creditsDetail: "Up to 30 min each",
    features: ["AI-powered mock interviews", "Coding & behavioral types", "Basic feedback report"],
  },
  {
    id: "basic",
    name: "Basic",
    description: "For active job seekers preparing now.",
    credits: "40 credits/month (10 hrs)",
    creditsDetail: "Up to 45 min each",
    features: ["Everything in Free", "System design interviews", "Detailed scoring", "Interview history"],
    popular: true,
  },
  {
    id: "premium",
    name: "Premium",
    description: "Unlimited practice for serious prep.",
    credits: "Unlimited credits",
    creditsDetail: "Up to 60 min each",
    features: ["Everything in Basic", "Priority AI response", "Custom topic selection", "Exportable reports"],
  },
];

interface PlanCardProps {
  plan: PlanDef;
  price: string;
  priceSuffix: string;
  originalPrice?: string | undefined;
  selected?: boolean;
  current?: boolean;
  cta?: string;
  onSelect?: () => void;
}

export function PlanCard({ plan, price, priceSuffix, originalPrice, selected, current, cta, onSelect }: PlanCardProps) {
  const isLanding = !onSelect;

  const badge = current
    ? <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-xs font-medium text-white">Current</span>
    : (plan.popular && isLanding)
      ? <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-xs font-medium text-white">Most Popular</span>
      : null;

  const borderClass = selected || current || (plan.popular && isLanding) ? "border-accent" : "border-border";

  const button = onSelect ? (
    <button
      onClick={onSelect}
      className={`mt-8 w-full rounded-md px-4 py-2.5 text-sm font-medium ${
        selected ? "bg-accent text-white cursor-default" : "border border-border text-white hover:bg-border"
      }`}
    >
      {selected ? "Selected" : "Select"}
    </button>
  ) : (
    <Link
      to="/app/signup"
      className={`mt-8 block rounded-md px-4 py-2.5 text-center text-sm font-medium ${
        plan.popular ? "bg-accent text-white hover:bg-accent-hover" : "border border-border bg-transparent hover:bg-body"
      }`}
    >
      {cta ?? "Get Started"}
    </Link>
  );

  return (
    <div
      onClick={onSelect}
      className={`relative flex flex-col rounded-lg border ${borderClass} bg-card p-6 ${onSelect ? "cursor-pointer hover:border-accent transition-colors" : ""}`}
    >
      {badge}
      <h3 className="text-lg font-medium">{plan.name}</h3>
      <p className="mt-1 text-sm text-muted">{plan.description}</p>
      <div className="mt-6 flex items-baseline gap-1">
        {originalPrice && <span className="text-lg text-muted line-through mr-1">{originalPrice}</span>}
        <span className="text-4xl font-semibold">{price}</span>
        <span className="text-sm text-muted">{priceSuffix}</span>
        {originalPrice && <span className="ml-2 text-xs bg-success/20 text-success px-2 py-0.5 rounded-full font-medium">Limited Time</span>}
      </div>
      <p className="text-sm text-accent font-medium mt-4">{plan.credits}</p>
      <p className="text-xs text-muted mb-2">{plan.creditsDetail}</p>
      <ul className="mt-4 flex-1 space-y-3 text-sm">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2"><span className="text-success">✓</span>{f}</li>
        ))}
      </ul>
      {button}
    </div>
  );
}
