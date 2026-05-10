# TODO

## P0 — Launch blockers

1. ~~Persist full conversation history (voice turns + code updates) to S3, referenced by session ID in DynamoDB. On rejoin, load history into agent's chat context to resume where left off.~~ ✅
2. ~~Change code context from replace-in-place to versioned user messages — each code update appends a user message showing the current code so the agent has full edit history.~~ ✅
3. ~~Persist editor state (code, language) to session record on disconnect. Restore on rejoin so the editor picks up where it was left off.~~ ✅
4. ~~Pause timer when user leaves the room (track `elapsedSeconds` in DynamoDB). Resume from saved elapsed time on rejoin. Timer only stops permanently when it hits 0 or user ends session early.~~ ✅
5. Integrate Stripe payment gateway into `POST /api/v1/subscriptions` for BASIC/PREMIUM tiers (verify payment before creating subscription).
6. Add profile page where users can view current tier and request upgrade/downgrade.
7. Upgrades take effect immediately (cancel current sub, create new one with fresh billing period). Pro-rata credit for unused time when going from BASIC→PREMIUM.
8. Downgrades take effect at next billing period start (schedule a `pendingTier` field on the subscription, apply on renewal).
9. Add monthly credit renewal logic: credits reset on billing period anniversary. Non-free tiers require payment to renew.

## P1 — Core experience quality

10. Prompt engineer the interview agent (improve instructions, tone, hint ladder, problem presentation).
11. Notify agent of remaining time via room metadata so it can wrap up the interview gracefully.
12. Add 60-second grace period cancel: if session ends within 60s of start, refund credits. Show "Cancel (no charge)" in UI during that window.
13. Add password creation guardrails for Cognito (show requirements on signup form, validate client-side before submit); add "confirm password" functionality too.
14. Perform basic email validation on UI before sending to Cognito.

## P2 — Growth & polish

15. Revamp the UI completely.
16. Add code execution engine (run candidate code against test cases in the editor).
17. Enable auth functionality for Google, etc (SSO).
18. Create a knowledge base agent for TechRound AI.
19. Auto-login after email verification — set up infra (custom auth challenge or token-issuing Lambda) so users don't need to re-enter password post-verification.

## P3 — Engineering quality

20. Add info/debug logs and onboard the application logs to CloudWatch.
21. Refactor `apps/api/src/routes/` into per-version folders (`routes/v1/`, `routes/v2/`) and add versioned `/api/v{n}/health` endpoints.
22. Set up GitHub Actions workflow to deploy CDK (`infra/cdk`) changes automatically, using AWS OIDC federation (no long-lived access keys stored as secrets).

## Bugs

- After signup, the verification-pending page redirects to login instead of auto-logging in (see P2 #19 for long-term fix; acceptable for now).
