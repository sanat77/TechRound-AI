# TODO

1. Revamp the UI completely
2. Add password creation guardrails for Cognito (show requirements on signup form, validate client-side before submit); add "confirm password" functionality too
3. Perform basic email validation on UI before sending to Cognito
4. Enable auth functionality for Google, etc (SSO)
5. Create a knowledge base agent for TechRound AI
6. Add info/debug logs and onboard the application logs to CloudWatch
7. Refactor `apps/api/src/routes/` into per-version folders (`routes/v1/`, `routes/v2/`) and add versioned `/api/v{n}/health` endpoints
8. Set up GitHub Actions workflow to deploy CDK (`infra/cdk`) changes automatically, using AWS OIDC federation (no long-lived access keys stored as secrets)
9. Add 60-second grace period cancel: if session ends within 60s of start, refund credits. Show "Cancel (no charge)" in UI during that window. Add user-facing copy explaining the policy.
10. Add billing integration (Stripe) for tier upgrades/downgrades and payment processing
11. Add code execution engine (run candidate code against test cases in the editor)
12. Prompt engineer the interview agent (improve instructions, tone, hint ladder, problem presentation)
13. Add monthly credit renewal logic: credits reset on billing period anniversary. Non-free tiers require payment to renew.
14. Add profile page where users can view current tier and request upgrade/downgrade
15. Upgrades take effect immediately (cancel current sub, create new one with fresh billing period). Pro-rata credit for unused time on current tier when going from BASIC→PREMIUM.
16. Downgrades take effect at next billing period start (schedule a `pendingTier` field on the subscription, apply on renewal)
17. Integrate Stripe payment gateway into `POST /api/v1/subscriptions` for BASIC/PREMIUM tiers (verify payment before creating subscription)
18. Notify agent of remaining time via room metadata so it can wrap up the interview gracefully
19. Persist session state (code, language, elapsed time) to DB on disconnect/leave. When rejoining an active session, restore code and resume timer from where it was left off.

## Bugs

- After signup, the verification-pending page should auto-login and redirect to `/select-tier` once email is verified (currently redirects to login page instead).
