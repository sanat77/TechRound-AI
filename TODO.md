# TODO

## Frontend

1. Add 60-second grace period cancel: show "Cancel (no charge)" in UI during that window.
2. Auto-login after email verification — set up infra (custom auth challenge or token-issuing Lambda) so users don't need to re-enter password post-verification.
3. Enable auth functionality for Google, etc (SSO).
4. Grace period session delete: allow users to delete a session from the dashboard if it's within the 60-second grace window (credits not deducted, session removable).
5. Privacy Policy, Terms & Conditions, and Contact pages (static content with real legal copy and support email).
6. Feedback/reporting UI: let users submit feedback on a completed session (rating, free-text comments) — wire to backend engine.
7. Language parity: internally we use "credits" but users see "minutes" — audit all user-facing strings to ensure consistent "minutes" language (no mention of credits).

## Backend

1. Add 60-second grace period cancel: if session ends within 60s of start, refund credits.
2. Send transactional emails to users (payment receipts, signup confirmation, plan changes, payment failures).
3. Add code execution engine (run candidate code against test cases in the editor).
4. Create a knowledge base agent for TechRound AI.
5. Add info/debug logs and onboard the application logs to CloudWatch.
6. Refactor `apps/api/src/routes/` into per-version folders (`routes/v1/`, `routes/v2/`) and add versioned `/api/v{n}/health` endpoints.
7. Set up GitHub Actions workflow to deploy CDK (`infra/cdk`) changes automatically, using AWS OIDC federation (no long-lived access keys stored as secrets).
8. Expand question bank: add more problems per difficulty level (easy/medium/hard), refine existing ones for clarity and quality.
9. Feedback reporting engine: API to accept session feedback (rating, comments), store it, and surface aggregated insights.
10. Grace period session delete: `DELETE /sessions/:id` that only succeeds if session is within 60s of creation and refunds credits.

## Infrastructure

1. Set up prod environment with clear dev/prod segregation (separate AWS accounts or isolated stacks, separate Cognito pools, separate DynamoDB tables, env-based config).
2. CI/CD pipeline deploys to dev by default, prod requires manual approval or tagged release.

## Agent

1. Prompt engineer the interview agent (improve instructions, tone, hint ladder, problem presentation).
2. Notify agent of remaining time via room metadata so it can wrap up the interview gracefully.
