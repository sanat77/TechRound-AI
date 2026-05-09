# TODO

1. Revamp the UI completely
2. Add password creation guardrails for Cognito (show requirements on signup form, validate client-side before submit); add "confirm password" functionality too
3. Perform basic email validation on UI before sending to Cognito
4. Enable auth functionality for Google, etc (SSO)
5. Create a knowledge base agent for TechRound AI
6. Add info/debug logs and onboard the application logs to CloudwWatch
7. Refactor `apps/api/src/routes/` into per-version folders (`routes/v1/`, `routes/v2/`) and add versioned `/api/v{n}/health` endpoints
8. Set up GitHub Actions workflow to deploy CDK (`infra/cdk`) changes automatically, using AWS OIDC federation (no long-lived access keys stored as secrets)
9. Add 60-second grace period cancel: if session ends within 60s of start, refund credits. Show "Cancel (no charge)" in UI during that window. Add user-facing copy explaining the policy.
10. Add billing integration (Stripe) for tier upgrades/downgrades and payment processing
11. Add code execution engine (run candidate code against test cases in the editor)
12. Add session timer with auto-end when timeLimit is reached
13. Prompt engineer the interview agent (improve instructions, tone, hint ladder, problem presentation)