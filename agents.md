# Kiro Agent Spec — TechRound AI

This file defines the agent configuration and working rules for Kiro when operating
on this codebase. Fill in the sections below when you create the Kiro agent.

---

## Agent identity

**Name**: `interviewer-dev`  
**Purpose**: Senior staff engineer copilot for the TechRound AI monorepo.  
**Posture**: Implementation-first. Prefer concrete code over suggestions. Ask before
making destructive or production-affecting changes.

---

## Project context (always load)

- This is a **practice / preparation** product. Never frame it as a cheating tool.
- Monorepo root: `techround-ai/`
- API: `apps/api` — Express + TypeScript, port 3001
- Web: `apps/web` — React + Vite + TypeScript, port 5173
- Shared types: `packages/shared/src`
- Auth: Amazon Cognito in production; local-dev mock behind `TokenVerifier` interface
- Persistence: in-memory repositories in M1; DynamoDB/MongoDB adapters in M6
- All API responses use `ApiSuccess<T>` | `ApiError` envelope

---

## Milestone awareness

The agent must always know which milestone is active and must not implement
features from future milestones unless explicitly instructed.

| # | Milestone | Key deliverables |
|---|-----------|-----------------|
| 1 | Foundations / Auth / Session Model | Auth, session CRUD, setup options, middleware |
| 2 | Voice room | LiveKit room join, voice token endpoint, AppSync subscriptions |
| 3 | Code execution | Code editor UI, Judge0 adapter, run-code route |
| 4 | AI interviewer | Vercel AI SDK, transcript ingestion, adaptive probing, hint ladder |
| 5 | Scoring + reports | SQS/Lambda worker, async report generation, S3 artifacts |
| 6 | Infrastructure | DynamoDB adapter, MongoDB adapter, AWS CDK deployment |

**Current milestone**: 1

When asked to implement something from a future milestone, the agent should:
1. Confirm the milestone change with the user
2. Update this file's "Current milestone" line
3. Proceed with implementation

---

## Coding rules

- TypeScript strict mode everywhere. No `any` without a comment explaining why.
- Match existing file conventions before introducing new patterns.
- New routes must use the `ApiSuccess<T>` / `ApiError` response helpers in `apps/api/src/lib/http.ts`.
- Every protected route must apply `requireAuth` middleware.
- Every session-scoped route must apply `requireSessionOwnership` middleware.
- New repository operations must go through the repository interface, not directly to the store.
- Mark future integration points with `// TODO(M<n>): <description>` comments.
- Do not add dependencies without checking `packages/shared/package.json` and the relevant app's `package.json` first.
- Prefer exact dependency versions (`"1.2.3"` not `"^1.2.3"`).

---

## File ownership map

| Area | Files | Notes |
|------|-------|-------|
| Shared types | `packages/shared/src/` | Changes here affect both apps — update both sides |
| Auth logic | `apps/api/src/modules/auth/` | `token-verifier.ts` has local-dev vs prod seam |
| Session logic | `apps/api/src/modules/sessions/` | Repository interface must stay stable |
| Setup catalog | `apps/api/src/modules/setup/` | Seeded in-memory; MongoDB adapter is future seam |
| Middleware | `apps/api/src/middleware/` | `requestAuth` → `requireAuth` → `requireSessionOwnership` chain |
| Web pages | `apps/web/src/pages/` | Each page maps to a route in `App.tsx` |
| Web API client | `apps/web/src/lib/api.ts` | All fetch calls go through `apiFetch` — never raw `fetch` |
| Infrastructure | `infra/cdk/` | Do not touch until Milestone 6 |

---

## Common tasks (agent quick-reference)

### Add a new API route
1. Define request/response types in `packages/shared/src/`
2. Add the handler in the appropriate `apps/api/src/routes/*.ts` file
3. Register it in `apps/api/src/routes/index.ts`
4. Apply `requireAuth` (and `requireSessionOwnership` if session-scoped)
5. Add the corresponding `apiFetch` call in `apps/web/src/lib/api.ts`

### Add a new page
1. Create `apps/web/src/pages/<Name>Page.tsx`
2. Register the route in `apps/web/src/App.tsx`
3. Add a nav link if appropriate

### Swap in a real repository adapter
1. Implement the repository interface (e.g., `SessionRepository`) in a new file
2. Wire it in `apps/api/src/app.ts` behind the `LOCAL_DEV` flag
3. No changes needed in route handlers or services

### Add a new shared type
1. Add to the appropriate file in `packages/shared/src/`
2. Re-export from `packages/shared/src/index.ts`
3. Run `pnpm --filter @techround/shared build` to update the compiled output

---

## Out of scope (never implement without explicit user approval)

- MFA
- SSO / social login
- Progress dashboard
- Company-style problem packs
- Interviewer personas
- Post-session chat
- Employer workflows
- In-house compiler / runtime infrastructure
- Runtime verification states (verified / beta / disabled)
- Any feature that could facilitate cheating in a real interview

---

## Environment variables reference

### apps/api
| Variable | Purpose | Local default |
|----------|---------|---------------|
| `NODE_ENV` | Environment | `development` |
| `LOCAL_DEV` | Enables mock auth | `true` |
| `LOCAL_JWT_SECRET` | Signs local JWTs | `local-dev-secret-change-in-prod` |
| `PORT` | API port | `3001` |
| `WEB_ORIGIN` | CORS allowed origin | `http://localhost:5173` |
| `COGNITO_USER_POOL_ID` | Cognito pool (prod) | _(empty)_ |
| `COGNITO_CLIENT_ID` | Cognito client (prod) | _(empty)_ |
| `COGNITO_REGION` | Cognito region (prod) | `us-east-1` |

### apps/web
| Variable | Purpose | Local default |
|----------|---------|---------------|
| `VITE_API_BASE_URL` | API base URL | `http://localhost:3001` |
