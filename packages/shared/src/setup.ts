import type { Problem } from "./problem.js";

export type ProblemSummary = Pick<Problem, "id" | "title" | "difficulty" | "tags">;

export interface RuntimeCatalogEntry {
  id: string;
  label: string;
  language: string;
  version: string;
  provider?: string;
}

export interface InterviewSetupOptions {
  problems: ProblemSummary[];
  runtimes: RuntimeCatalogEntry[];
}
