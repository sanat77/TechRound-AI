import type { PasswordChecks } from "../../hooks/usePasswordChecks.js";

interface Props {
  checks: PasswordChecks;
  touched: boolean;
}

const LABELS: Record<keyof PasswordChecks, string> = {
  len: "8+ characters",
  upper: "Uppercase (A-Z)",
  lower: "Lowercase (a-z)",
  num: "Number (0-9)",
  special: "Special (!@#$)",
};

function checkColor(passed: boolean, touched: boolean): string {
  if (!touched) return "text-zinc-600";
  return passed ? "text-success" : "text-danger";
}

export function PasswordChecklist({ checks, touched }: Props) {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-1 mt-2 text-xs whitespace-nowrap">
      {(Object.keys(LABELS) as (keyof PasswordChecks)[]).map((key) => (
        <li key={key} className={checkColor(checks[key], touched)}>
          ○ {LABELS[key]}
        </li>
      ))}
    </ul>
  );
}
