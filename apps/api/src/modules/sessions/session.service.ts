import { randomUUID } from "crypto";
import type { Session, UserSessionSummary, Difficulty } from "@techround/shared";
import { SessionStatus } from "@techround/shared";
import type { SessionRepository } from "./session.repository.js";
import type { SessionBlobStore } from "./session.blob-store.js";
import { BadRequestError, NotFoundError } from "../../lib/errors.js";
import type { createProblemService } from "../problems/problem.service.js";
import type { createSubscriptionService } from "../subscriptions/subscription.service.js";

type ProblemService = ReturnType<typeof createProblemService>;
type SubscriptionService = ReturnType<typeof createSubscriptionService>;

export function createSessionService(
  repo: SessionRepository,
  blobStore: SessionBlobStore,
  problemService: ProblemService,
  subscriptionService: SubscriptionService,
) {
  return {
    async create(userId: string, difficulty: Difficulty, timeLimit: number, credits: number): Promise<Session> {
      if (!difficulty || !timeLimit || !credits) {
        throw new BadRequestError("difficulty, timeLimit, and credits are required");
      }

      await subscriptionService.checkQuota(userId, credits);

      const problem = await problemService.pickRandom(difficulty);
      const now = new Date().toISOString();
      const session: Session = {
        id: randomUUID(),
        userId,
        status: SessionStatus.Active,
        phase: "INTRO",
        difficulty,
        timeLimit,
        credits,
        problemId: problem.id,
        problemTitle: problem.title,
        createdAt: now,
        updatedAt: now,
        startedAt: now,
      };
      return repo.create(session);
    },

    async list(userId: string, statusFilter?: SessionStatus): Promise<UserSessionSummary[]> {
      const sessions = await repo.findByUserId(userId, statusFilter);
      return sessions.map(toSummary);
    },

    async getById(userId: string, id: string): Promise<Session> {
      const session = await repo.findById(userId, id);
      if (!session) throw new NotFoundError(`Session ${id} not found`);
      return session;
    },

    async end(userId: string, id: string): Promise<Session> {
      const session = await repo.findById(userId, id);
      if (!session) throw new NotFoundError(`Session ${id} not found`);
      if (session.status !== SessionStatus.Active) {
        throw new BadRequestError(`Cannot end a session with status ${session.status}`);
      }
      const now = new Date().toISOString();
      return repo.update(userId, id, { status: SessionStatus.Ended, phase: "DEBRIEF", endedAt: now, updatedAt: now });
    },

    /** Cancel within 60s grace period — no charge. */
    async cancel(userId: string, id: string): Promise<Session> {
      const session = await repo.findById(userId, id);
      if (!session) throw new NotFoundError(`Session ${id} not found`);
      if (session.status !== SessionStatus.Active) {
        throw new BadRequestError(`Cannot cancel a session with status ${session.status}`);
      }
      const elapsedMs = Date.now() - new Date(session.createdAt).getTime();
      if (elapsedMs > 60_000) {
        throw new BadRequestError("Grace period expired — cannot cancel for free after 60 seconds");
      }
      const now = new Date().toISOString();
      return repo.update(userId, id, { status: SessionStatus.Cancelled, endedAt: now, updatedAt: now });
    },

    async update(userId: string, id: string, patch: Partial<Session>): Promise<Session> {
      return repo.update(userId, id, { ...patch, updatedAt: new Date().toISOString() });
    },

    async saveHistory(userId: string, sessionId: string, messages: unknown[]): Promise<string> {
      const key = `${userId}/${sessionId}/${Date.now()}.json`;
      await blobStore.put(key, JSON.stringify({ messages }));
      await repo.update(userId, sessionId, { historyS3Key: key, updatedAt: new Date().toISOString() });
      return key;
    },

    async loadHistory(userId: string, sessionId: string): Promise<unknown[]> {
      const session = await repo.findById(userId, sessionId);
      if (!session?.historyS3Key) return [];
      const data = await blobStore.get(session.historyS3Key);
      if (!data) return [];
      return JSON.parse(data).messages ?? [];
    },
  };
}

function toSummary(s: Session): UserSessionSummary {
  return {
    id: s.id,
    status: s.status,
    phase: s.phase,
    difficulty: s.difficulty,
    timeLimit: s.timeLimit,
    credits: s.credits,
    problemId: s.problemId,
    problemTitle: s.problemTitle,
    ...(s.languageId !== undefined ? { languageId: s.languageId } : {}),
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    ...(s.startedAt !== undefined ? { startedAt: s.startedAt } : {}),
    ...(s.endedAt !== undefined ? { endedAt: s.endedAt } : {}),
  };
}
