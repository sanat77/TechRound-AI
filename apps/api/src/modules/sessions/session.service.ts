import { randomUUID } from "crypto";
import type { Session, SessionStatus, UserSessionSummary, Difficulty } from "@techround/shared";
import type { SessionRepository } from "./session.repository.js";
import { BadRequestError, NotFoundError } from "../../lib/errors.js";
import { mongoProblemRepository } from "../problems/problem.repository.mongo.js";

export function createSessionService(repo: SessionRepository) {
  return {
    async create(
      userId: string,
      difficulty: Difficulty,
      timeLimit: number,
    ): Promise<Session> {
      if (!difficulty || !timeLimit) {
        throw new BadRequestError("difficulty and timeLimit are required");
      }

      // Pick a random problem matching the difficulty
      const problems = await mongoProblemRepository.findByDifficulty(difficulty);
      if (problems.length === 0) {
        throw new BadRequestError(`No problems available for difficulty: ${difficulty}`);
      }
      const problem = problems[Math.floor(Math.random() * problems.length)]!;

      const now = new Date().toISOString();
      const session: Session = {
        id: randomUUID(),
        userId,
        status: "ACTIVE",
        phase: "INTRO",
        difficulty,
        timeLimit,
        problemId: problem.id,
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
      if (session.status !== "ACTIVE") {
        throw new BadRequestError(`Cannot end a session with status ${session.status}`);
      }
      const now = new Date().toISOString();
      return repo.update(userId, id, { status: "ENDED", phase: "DEBRIEF", endedAt: now, updatedAt: now });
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
    problemId: s.problemId,
    ...(s.languageId !== undefined ? { languageId: s.languageId } : {}),
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    ...(s.startedAt !== undefined ? { startedAt: s.startedAt } : {}),
    ...(s.endedAt !== undefined ? { endedAt: s.endedAt } : {}),
  };
}
