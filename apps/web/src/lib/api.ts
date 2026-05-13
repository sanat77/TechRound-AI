import type { ApiResponse } from "@techround/shared";
import { getAccessToken, clearTokens } from "./auth.js";

const env = import.meta.env;
const BASE_URL = env["VITE_API_BASE_URL"] ?? "http://localhost:3001";

let _onUnauthorized: (() => void) | null = null;
export function setOnUnauthorized(cb: () => void) { _onUnauthorized = cb; }

export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

/**
 * Central fetch wrapper. All API calls must go through here.
 * Attaches Bearer token automatically when present.
 */
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401 && !path.startsWith("/api/v1/auth/")) {
    clearTokens();
    if (_onUnauthorized) _onUnauthorized();
    throw new ApiRequestError(401, "UNAUTHORIZED", "Session expired");
  }

  const body = (await res.json()) as ApiResponse<T>;

  if (!body.ok) {
    throw new ApiRequestError(res.status, body.error.code, body.error.message);
  }

  return body.data;
}

// ─── Typed API helpers ────────────────────────────────────────────────────────

import type {
  AuthResult,
  SignupPendingResult,
  VerifyResult,
  Session,
  UserSessionSummary,
  SessionStatus,
  Subscription,
  Problem,
} from "@techround/shared";

export const api = {
  auth: {
    signup: (email: string, password: string, name: string) =>
      apiFetch<AuthResult | SignupPendingResult>("/api/v1/auth/signup", {
        method: "POST",
        body: JSON.stringify({ email, password, name }),
      }),
    verify: (email: string, code: string) =>
      apiFetch<AuthResult | VerifyResult>("/api/v1/auth/verify", {
        method: "POST",
        body: JSON.stringify({ email, code }),
      }),
    resendVerification: (email: string) =>
      apiFetch<{ message: string }>("/api/v1/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email }),
      }),
    status: (email: string) =>
      apiFetch<{ verified: boolean }>(`/api/v1/auth/status?email=${encodeURIComponent(email)}`),
    forgotPassword: (email: string) =>
      apiFetch<{ message: string }>("/api/v1/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      }),
    confirmResetPassword: (email: string, code: string, newPassword: string) =>
      apiFetch<{ message: string }>("/api/v1/auth/confirm-reset-password", {
        method: "POST",
        body: JSON.stringify({ email, code, newPassword }),
      }),
    login: (email: string, password: string) =>
      apiFetch<AuthResult>("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    refresh: (refreshToken: string) =>
      apiFetch<{ accessToken: string }>("/api/v1/auth/refresh", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
      }),
    logout: (refreshToken: string) =>
      apiFetch<{ message: string }>("/api/v1/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
      }),
    changePassword: (currentPassword: string, newPassword: string) =>
      apiFetch<{ message: string }>("/api/v1/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword }),
      }),
  },

  sessions: {
    create: (difficulty: string, timeLimit: number, credits: number) =>
      apiFetch<Session>("/api/v1/sessions", {
        method: "POST",
        body: JSON.stringify({ difficulty, timeLimit, credits }),
      }),
    list: (status?: SessionStatus) =>
      apiFetch<UserSessionSummary[]>(
        `/api/v1/sessions${status ? `?status=${status}` : ""}`
      ),
    get: (id: string) => apiFetch<Session>(`/api/v1/sessions/${id}`),
    end: (id: string) =>
      apiFetch<Session>(`/api/v1/sessions/${id}/end`, { method: "POST" }),
    cancel: (id: string) =>
      apiFetch<Session>(`/api/v1/sessions/${id}/cancel`, { method: "POST" }),
    saveState: (id: string, state: { code?: string; languageId?: string; elapsedSeconds?: number }) =>
      apiFetch<Session>(`/api/v1/sessions/${id}/state`, {
        method: "PATCH",
        body: JSON.stringify(state),
      }),
  },

  voice: {
    token: (sessionId: string, agent?: string) =>
      apiFetch<{ token: string; url: string; roomName: string }>(
        `/api/v1/sessions/${sessionId}/voice/token`,
        { method: "POST", body: JSON.stringify({ agent }) }
      ),
  },

  problems: {
    get: (id: string) => apiFetch<Problem>(`/api/v1/problems/${id}`),
  },

  subscriptions: {
    getActive: () =>
      apiFetch<Subscription>("/api/v1/subscriptions/active"),
    getPending: () =>
      apiFetch<Subscription | null>("/api/v1/subscriptions/pending"),
    cancelPending: () =>
      apiFetch<null>("/api/v1/subscriptions/pending", { method: "DELETE" }),
    create: (tier: string, billingFrequency: string, paymentMethodId?: string) =>
      apiFetch<Subscription>("/api/v1/subscriptions", {
        method: "POST",
        body: JSON.stringify({ tier, billingFrequency, paymentMethodId }),
      }),
    previewChange: (tier: string, billingFrequency: string) =>
      apiFetch<{ immediate: boolean; amountDueCents: number; creditCents: number; newPriceCents: number; effectiveDate: string }>(
        "/api/v1/subscriptions/preview-change",
        { method: "POST", body: JSON.stringify({ tier, billingFrequency }) },
      ),
    changePlan: (tier: string, billingFrequency: string) =>
      apiFetch<{ action: string; amountDueCents: number; creditCents: number; effectiveDate: string; subscription: Subscription }>(
        "/api/v1/subscriptions/change-plan",
        { method: "POST", body: JSON.stringify({ tier, billingFrequency }) },
      ),
  },
  paymentMethods: {
    list: () =>
      apiFetch<{ id: string; brand: string; last4: string; expMonth: number; expYear: number; nickname: string | null; isDefault: boolean }[]>(
        "/api/v1/payment-methods",
      ),
    add: (paymentMethodId: string, nickname?: string) =>
      apiFetch<{ id: string }>("/api/v1/payment-methods", {
        method: "POST",
        body: JSON.stringify({ paymentMethodId, nickname }),
      }),
    setDefault: (paymentMethodId: string) =>
      apiFetch<{ paymentMethodId: string }>("/api/v1/payment-methods/default", {
        method: "PUT",
        body: JSON.stringify({ paymentMethodId }),
      }),
    remove: (id: string) =>
      apiFetch<null>(`/api/v1/payment-methods/${id}`, { method: "DELETE" }),
  },
  users: {
    getMe: () =>
      apiFetch<{ email: string; name: string }>("/api/v1/users/me"),
    updateMe: (name: string) =>
      apiFetch<{ email: string; name: string }>("/api/v1/users/me", {
        method: "PATCH",
        body: JSON.stringify({ name }),
      }),
    deleteMe: () =>
      apiFetch<{ message: string }>("/api/v1/users/me", { method: "DELETE" }),
  },
};
