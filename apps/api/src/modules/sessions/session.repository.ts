import type { Session } from "@techround/shared";
import { SessionStatus } from "@techround/shared";

/**
 * SessionRepository interface.
 * PK: userId  SK: id
 */
export interface SessionRepository {
  create(session: Session): Promise<Session>;
  findById(userId: string, id: string): Promise<Session | undefined>;
  findByUserId(userId: string, statusFilter?: SessionStatus): Promise<Session[]>;
  update(userId: string, id: string, patch: Partial<Session>): Promise<Session>;
  deleteByUserId(userId: string): Promise<void>;
}
