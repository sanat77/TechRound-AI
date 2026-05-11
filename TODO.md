# TODO

## P0 — Launch blockers

1. Integrate Stripe payment gateway into `POST /api/v1/subscriptions` for BASIC/PREMIUM tiers (verify payment before creating subscription).
2. Add billing frequency toggle to `/plan` page (monthly↔annual switching with preview and confirmation).
3. Add monthly credit renewal logic: credits reset on billing period anniversary. Non-free tiers require payment to renew.

## P1 — Core experience quality

4. Prompt engineer the interview agent (improve instructions, tone, hint ladder, problem presentation).
5. Notify agent of remaining time via room metadata so it can wrap up the interview gracefully.
6. Add 60-second grace period cancel: if session ends within 60s of start, refund credits. Show "Cancel (no charge)" in UI during that window.
7. Add password creation guardrails for Cognito (show requirements on signup form, validate client-side before submit); add "confirm password" functionality too.
8. Perform basic email validation on UI before sending to Cognito.

## P2 — Growth & polish

9. Revamp the UI completely.
10. Add code execution engine (run candidate code against test cases in the editor).
11. Enable auth functionality for Google, etc (SSO).
12. Create a knowledge base agent for TechRound AI.
13. Auto-login after email verification — set up infra (custom auth challenge or token-issuing Lambda) so users don't need to re-enter password post-verification.

## P3 — Engineering quality

14. Add info/debug logs and onboard the application logs to CloudWatch.
15. Refactor `apps/api/src/routes/` into per-version folders (`routes/v1/`, `routes/v2/`) and add versioned `/api/v{n}/health` endpoints.
16. Set up GitHub Actions workflow to deploy CDK (`infra/cdk`) changes automatically, using AWS OIDC federation (no long-lived access keys stored as secrets).

## Bugs

- After signup, the verification-pending page redirects to login instead of auto-logging in (see P2 #19 for long-term fix; acceptable for now).
