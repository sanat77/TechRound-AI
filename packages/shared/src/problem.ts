import type { Difficulty } from "./session.js";

export interface Problem {
  id: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  statement: string;
  constraints: string[];
  examples: { input: string; output: string; explanation?: string }[];
  createdAt: string;
  updatedAt: string;
}
