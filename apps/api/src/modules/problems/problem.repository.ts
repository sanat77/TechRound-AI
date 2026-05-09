import type { Difficulty, Problem } from "@techround/shared";

export interface ProblemRepository {
  findAll(): Promise<Problem[]>;
  findById(id: string): Promise<Problem | undefined>;
  findByDifficulty(difficulty: Difficulty): Promise<Problem[]>;
}
