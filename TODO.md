# TODO — 2-Day Launch Sprint

## Day 1 — Trust, Billing & Interview UX

- [ ] Contact page (needs support email first)
- [ ] Transactional emails: payment receipt, payment failure (signup verify already via Cognito)
- [ ] Prompt-engineer the interview agent (refine further)

## Day 2 — Product Quality & Launch Prep

- [ ] Expand question bank: enough variety for 10+ sessions without repeats
- [ ] End-to-end dogfood: run 3–5 full sessions on current infra, fix what breaks
- [ ] CloudWatch structured logging (info/warn/error) from API + agent
- [ ] Verify email delivery + Stripe flows in current environment
- [ ] Soft launch to small invite list

---

## Pre-Launch Checklist (before going live)

- [ ] Buy domain (useintervue.app) + DNS/SSL → Render
- [ ] Point prod API to domain, set in env vars + CORS
- [ ] Activate Stripe live mode — get prod pk + sk, update prod API/web env vars
- [ ] Set up support email (admin.techroundai@gmail.com via SES or Google Workspace)
- [ ] Stripe webhook endpoint (invoice.payment_failed, subscription.deleted → downgrade accounts)
- [ ] Rate limiting on auth endpoints (brute-force protection)
- [ ] Add Contact page once email is live
- [ ] Verify Cognito email flows (signup, password reset) with real domain
- [ ] End-to-end payment test on live Stripe
- [ ] Favicon + meta tags (title, description, OG image)
- [ ] Logo for tab (favicon) and landing page
- [ ] GitHub Actions: CDK deploy to prod (on push to `production`), dev/beta nice-to-have

---

## Next (post-launch, this week)

- [ ] Stripe webhook handlers (payment_failed, subscription.deleted → auto-downgrade)
- [ ] Account deletion flow (UI + API endpoint — referenced in Privacy Policy)
- [ ] Session resume (rejoin room if browser closes mid-session)
- [ ] Async feedback report v0: background job → structured report with hire verdict (Strong Hire → Strong No Hire) + strengths/gaps/next steps → email to user
- [ ] Named interviewer persona + turn indicators ("Alex is speaking…" / "You")
- [ ] Post-session feedback UI: 1–5 star + free-text

---

## Bugs

- [ ] Payment methods: "MASTERCARD" text overflows container
- [ ] Footer "Contact" link should open email app (mailto:admin.techroundai@gmail.com)
- [ ] Strikethrough pricing on plan cards (e.g. ~~$25~~ $14) + "Limited Time Offer" badge
- [ ] Landing page at "/" + move all app routes under /app prefix (/app/login, /app/signup, /app/dashboard, etc.)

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
- [ ] Region-specific payments (reduce Stripe conversion + international card fees)

---

## ⚠️ Open Decisions

1. **Code execution in or out for v1?** If out, position as "voice interview + code discussion."
2. **Async email report in or out for v1?** If out, ship inline post-session summary; promise deep report in v1.1.
