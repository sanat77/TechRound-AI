import { useMemo } from "react";

export interface PasswordChecks {
  len: boolean;
  upper: boolean;
  lower: boolean;
  num: boolean;
  special: boolean;
}

export function usePasswordChecks(password: string): {
  checks: PasswordChecks;
  allPassed: boolean;
} {
  const checks = useMemo<PasswordChecks>(() => ({
    len: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    num: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  }), [password]);

  const allPassed = Object.values(checks).every(Boolean);
  return { checks, allPassed };
}
