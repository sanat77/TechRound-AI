# TODO — 2-Day Launch Sprint

## Day 1 — Trust, Billing & Interview UX

- [x] Privacy Policy & Terms of Service pages (linked from login, signup, checkout, footer)
- [x] Agent graceful wrap-up when time expires (timeLimit in metadata + wrap-up prompt)
- [x] Prompt-engineer the interview agent: named "Alex", time-aware, hint ladder, natural tone
- [ ] Contact page (needs support email first)
- [ ] Transactional emails: payment receipt, payment failure (signup verify already via Cognito)

## Day 2 — Product Quality & Launch Prep

- [ ] Expand question bank: enough variety for 10+ sessions without repeats
- [ ] End-to-end dogfood: run 3–5 full sessions on current infra, fix what breaks
- [ ] CloudWatch structured logging (info/warn/error) from API + agent
- [ ] Verify email delivery + Stripe flows in current environment
- [ ] Soft launch to small invite list

---

## Pre-Launch Checklist (before going live)

- [ ] Buy domain (techround.ai or alternative)
- [ ] Set up DNS + SSL (point to Render static site + API)
- [ ] Create prod AWS account → Cognito user pool + SES (verify domain)
- [ ] Set up support email (support@techround.ai via SES or Google Workspace)
- [ ] Activate Stripe live mode (swap test keys for live keys)
- [ ] Stripe webhook endpoint (invoice.payment_failed, subscription.deleted → downgrade accounts)
- [ ] Create prod LiveKit Cloud project
- [ ] Create prod MongoDB Atlas cluster
- [ ] Create prod OpenAI API key (separate org/billing)
- [ ] Deploy API as Render Web Service (separate from static site)
- [ ] Deploy Python agent (Render/Railway/EC2 with LiveKit agent framework)
- [ ] Configure all prod env vars in Render (API + Web + Agent)
- [ ] Update CORS (WEB_ORIGIN → prod domain)
- [ ] Rate limiting on auth endpoints (brute-force protection)
- [ ] Add Contact page once email is live
- [ ] Verify Cognito email flows (signup, password reset) with real domain
- [ ] End-to-end payment test on live Stripe
- [ ] Favicon + meta tags (title, description, OG image)

---

## Next (post-launch, this week)

- [ ] Stripe webhook handlers (payment_failed, subscription.deleted → auto-downgrade)
- [ ] Account deletion flow (UI + API endpoint — referenced in Privacy Policy)
- [ ] Session resume (rejoin room if browser closes mid-session)
- [ ] Async feedback report v0: background job → structured report with hire verdict (Strong Hire → Strong No Hire) + strengths/gaps/next steps → email to user
- [ ] Named interviewer persona + turn indicators ("Alex is speaking…" / "You")
- [ ] Post-session feedback UI: 1–5 star + free-text
- [ ] Prod AWS account separation: isolated stack, separate Cognito pool, separate DynamoDB tables, Stripe live keys, env-based config

---

## Deferred (v1.1+)

- [ ] Code execution engine / Judge0 integration
- [ ] Auto-login after email verification
- [ ] SSO / Google login
- [ ] Grace-period session delete from dashboard UI
- [ ] Knowledge base agent
- [ ] Route versioning refactor
- [ ] GitHub Actions OIDC CDK deploy pipeline
- [ ] Expanded agent catalog: system design, behavioral, frontend, ML/data
- [ ] Free tier across all agent types
- [ ] Real user testimonials (collect from early cohort)
- [ ] CI/CD with manual prod approval

---

## ⚠️ Open Decisions

1. **Code execution in or out for v1?** If out, position as "voice interview + code discussion."
2. **Async email report in or out for v1?** If out, ship inline post-session summary; promise deep report in v1.1.
