# TODO — 2-Day Launch Sprint

## Day 1 — Trust, Billing & Interview UX

- [ ] Privacy Policy, Terms & Conditions, Contact pages (real legal copy, linked from checkout)
- [ ] Transactional emails: payment receipt, payment failure (signup verify already via Cognito)
- [ ] Agent graceful wrap-up when time expires (add timeLimit to room metadata + wrap-up prompt)

## Day 2 — Product Quality & Launch Prep

- [ ] Prompt-engineer the interview agent: tone, hint ladder, realism, warmth
- [ ] Expand question bank: enough variety for 10+ sessions without repeats
- [ ] End-to-end dogfood: run 3–5 full sessions on current infra, fix what breaks
- [ ] CloudWatch structured logging (info/warn/error) from API + agent
- [ ] Verify email delivery + Stripe flows in current environment
- [ ] Soft launch to small invite list

---

## Next (post-launch, this week)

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
