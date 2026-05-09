/** Lifecycle state of a practice session */
export type SessionStatus = "PENDING" | "ACTIVE" | "ENDED";

/**
 * Current phase within a session.
 * M1 only uses SETUP. Later phases (INTRO, PROBLEM, DEBRIEF) are wired in M4.
 */
export type SessionPhase = "SETUP" | "INTRO" | "PROBLEM" | "DEBRIEF";

export type Difficulty = "EASY" | "MEDIUM" | "HARD";

/** Full session record — stored in repository */
export interface Session {
  id: string;
  userId: string;
  status: SessionStatus;
  phase: SessionPhase;
  difficulty: Difficulty;
  timeLimit: number; // minutes
  credits: number; // 1 credit = 15 minutes
  problemId: string;
  languageId?: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601 — updated on every state transition
  startedAt?: string;
  endedAt?: string;
  liveKitRoomName?: string;
  // TODO(M4): transcriptKey — S3 key for session transcript
  transcriptKey?: string;
  // TODO(M5): reportId — async debrief report reference
  reportId?: string;
}

/** Lightweight summary used in list responses */
export interface UserSessionSummary {
  id: string;
  status: SessionStatus;
  phase: SessionPhase;
  difficulty: Difficulty;
  timeLimit: number;
  credits: number;
  problemId: string;
  languageId?: string;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  endedAt?: string;
}

/** Caller identity attached to every authenticated request */
export interface AuthContext {
  userId: string;
  email: string;
}
