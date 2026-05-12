# TODO

## Frontend

1. Revamp the UI completely.
2. Add password creation guardrails for Cognito (show requirements on signup form, validate client-side before submit); add "confirm password" functionality too.
3. Perform basic email validation on UI before sending to Cognito.
4. Add 60-second grace period cancel: show "Cancel (no charge)" in UI during that window.
5. Auto-login after email verification — set up infra (custom auth challenge or token-issuing Lambda) so users don't need to re-enter password post-verification.
6. Enable auth functionality for Google, etc (SSO).

## Backend

1. Add 60-second grace period cancel: if session ends within 60s of start, refund credits.
2. Send transactional emails to users (payment receipts, signup confirmation, plan changes, payment failures).
3. Add code execution engine (run candidate code against test cases in the editor).
4. Create a knowledge base agent for TechRound AI.
5. Add info/debug logs and onboard the application logs to CloudWatch.
6. Refactor `apps/api/src/routes/` into per-version folders (`routes/v1/`, `routes/v2/`) and add versioned `/api/v{n}/health` endpoints.
7. Set up GitHub Actions workflow to deploy CDK (`infra/cdk`) changes automatically, using AWS OIDC federation (no long-lived access keys stored as secrets).

## Agent

1. Prompt engineer the interview agent (improve instructions, tone, hint ladder, problem presentation).
2. Notify agent of remaining time via room metadata so it can wrap up the interview gracefully.
