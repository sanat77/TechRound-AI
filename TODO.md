# TODO

## P0 — Launch blockers

1. Integrate Stripe payment gateway into `POST /api/v1/subscriptions` for BASIC/PREMIUM tiers (verify payment before creating subscription).
2. Add billing frequency toggle to `/plan` page (monthly↔annual switching with preview and confirmation).

## P1 — Core experience quality

3. Prompt engineer the interview agent (improve instructions, tone, hint ladder, problem presentation).
4. Notify agent of remaining time via room metadata so it can wrap up the interview gracefully.
5. Add 60-second grace period cancel: if session ends within 60s of start, refund credits. Show "Cancel (no charge)" in UI during that window.
6. Add password creation guardrails for Cognito (show requirements on signup form, validate client-side before submit); add "confirm password" functionality too.
7. Perform basic email validation on UI before sending to Cognito.

## P2 — Growth & polish

8. Revamp the UI completely.
9. Add code execution engine (run candidate code against test cases in the editor).
10. Enable auth functionality for Google, etc (SSO).
11. Create a knowledge base agent for TechRound AI.
12. Auto-login after email verification — set up infra (custom auth challenge or token-issuing Lambda) so users don't need to re-enter password post-verification.

## P3 — Engineering quality

13. Add info/debug logs and onboard the application logs to CloudWatch.
14. Refactor `apps/api/src/routes/` into per-version folders (`routes/v1/`, `routes/v2/`) and add versioned `/api/v{n}/health` endpoints.
15. Set up GitHub Actions workflow to deploy CDK (`infra/cdk`) changes automatically, using AWS OIDC federation (no long-lived access keys stored as secrets).

## Bugs

- After signup, the verification-pending page redirects to login instead of auto-logging in (see P2 #19 for long-term fix; acceptable for now).
