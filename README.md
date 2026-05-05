# TechRound AI

A browser-based mock coding interview platform for **practice and preparation**.

## Monorepo structure

```
techround-ai/
├── apps/api          Express API (Node + TypeScript)
├── apps/web          React + Vite frontend
├── packages/shared   Shared TypeScript types and API contracts
├── packages/config   Shared config constants (stub)
├── infra/cdk         AWS CDK infrastructure (Milestone 6)
└── docs/             Architecture and decision docs
```

## Prerequisites

- Node.js >= 20
- pnpm >= 9

```bash
npm install -g pnpm
```

## Local development

```bash
# 1. Install all dependencies from monorepo root
pnpm install

# 2. Copy env files
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

# 3. Run both apps in parallel
pnpm dev
```

API → http://localhost:3001  
Web → http://localhost:5173

## Auth modes

| Mode | How it works |
|------|-------------|
| Local dev (`LOCAL_DEV=true`) | API signs JWTs with `LOCAL_JWT_SECRET`. No Cognito required. |
| Production | Web authenticates directly with Amazon Cognito. API validates RS256 JWTs via Cognito JWKS. |

## Milestone status

| # | Description | Status |
|---|-------------|--------|
| 1 | Foundations / Auth / Session Model | ✅ In progress |
| 2 | LiveKit voice room | 🔜 Deferred |
| 3 | Code editor + Judge0 execution | 🔜 Deferred |
| 4 | AI interviewer + transcript | 🔜 Deferred |
| 5 | Scoring worker + async report | 🔜 Deferred |
| 6 | DynamoDB / MongoDB / CDK deploy | 🔜 Deferred |

## Key conventions

- All API responses use `ApiSuccess<T>` / `ApiError` envelope (see `packages/shared`)
- Protected routes require `Authorization: Bearer <token>`
- Session-scoped routes enforce ownership — 403 if caller is not the session owner
- In-memory repositories are used locally; drop in DynamoDB/MongoDB adapters without touching route handlers
