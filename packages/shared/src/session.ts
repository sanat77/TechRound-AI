/** Lifecycle state of a practice session */
export enum SessionStatus {
  Pending = "PENDING",
  Active = "ACTIVE",
  Ended = "ENDED",
  Cancelled = "CANCELLED",
}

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
  problemTitle: string;
  languageId?: string;
  code?: string;
  elapsedSeconds?: number; // time spent in room, paused on leave
  historyS3Key?: string; // S3 key for latest conversation history snapshot
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  startedAt?: string;
  endedAt?: string;
  liveKitRoomName?: string;
  transcriptKey?: string;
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
  problemTitle: string;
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
