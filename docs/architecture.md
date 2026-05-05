# Architecture

## Full P0 architecture

```
Browser (React + Vite)
  │
  ├── Auth: Amazon Cognito User Pools (RS256 JWT)
  ├── Realtime app state: AWS AppSync Events        [M2]
  └── Voice: LiveKit WebRTC                         [M2]
       │
       ▼
Express API (Node + TypeScript) — Render
  │
  ├── Hot storage: DynamoDB (sessions)              [M6]
  ├── Documents: MongoDB Atlas (problems, reports)  [M6]
  ├── Artifacts: S3                                 [M5]
  ├── Async jobs: SQS → Lambda (scoring)            [M5]
  ├── Runtime execution: Judge0 adapter             [M3]
  └── AI model: Vercel AI SDK Core                  [M4]
```

## Milestone 1 (current)

- In-memory repositories (no external DB)
- Local JWT auth (no Cognito)
- Session CRUD + ownership enforcement
- Seeded setup options catalog

## Auth seam

| Mode | Token signing | Verification |
|------|--------------|--------------|
| Local dev | HS256, `LOCAL_JWT_SECRET` | `LocalTokenVerifier` |
| Production | RS256, Cognito | `CognitoTokenVerifier` (TODO M6) |

## Repository seam

All persistence goes through repository interfaces in `modules/*/`.
Swap the in-memory adapter for DynamoDB/MongoDB without touching route handlers.
