import { randomUUID } from "crypto";
import type { Session, SessionStatus, UserSessionSummary } from "@techround/shared";
import type { SessionRepository } from "./session.repository.js";
import { BadRequestError, NotFoundError } from "../../lib/errors.js";

export function createSessionService(repo: SessionRepository) {
  return {
    async create(
      userId: string,
      problemId: string,
      languageId: string
    ): Promise<Session> {
      if (!problemId || !languageId) {
        throw new BadRequestError("problemId and languageId are required");
      }
      const now = new Date().toISOString();
      const session: Session = {
        id: randomUUID(),
        userId,
        status: "PENDING",
        phase: "SETUP",
        problemId,
        languageId,
        createdAt: now,
        updatedAt: now,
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

    async start(userId: string, id: string): Promise<Session> {
      const session = await repo.findById(userId, id);
      if (!session) throw new NotFoundError(`Session ${id} not found`);
      if (session.status !== "PENDING") {
        throw new BadRequestError(`Cannot start a session with status ${session.status}`);
      }
      const now = new Date().toISOString();
      // TODO(M2): create LiveKit room here and set liveKitRoomName
      return repo.update(userId, id, { status: "ACTIVE", phase: "INTRO", startedAt: now, updatedAt: now });
    },

    async end(userId: string, id: string): Promise<Session> {
      const session = await repo.findById(userId, id);
      if (!session) throw new NotFoundError(`Session ${id} not found`);
      if (session.status !== "ACTIVE") {
        throw new BadRequestError(`Cannot end a session with status ${session.status}`);
      }
      const now = new Date().toISOString();
      // TODO(M5): enqueue scoring job to SQS here
      return repo.update(userId, id, { status: "ENDED", phase: "DEBRIEF", endedAt: now, updatedAt: now });
    },
  };
}

function toSummary(s: Session): UserSessionSummary {
  return {
    id: s.id,
    status: s.status,
    phase: s.phase,
    problemId: s.problemId,
    languageId: s.languageId,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    ...(s.startedAt !== undefined ? { startedAt: s.startedAt } : {}),
    ...(s.endedAt !== undefined ? { endedAt: s.endedAt } : {}),
  };
}
