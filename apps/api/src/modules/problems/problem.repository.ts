import type { Problem } from "@techround/shared";

export interface ProblemRepository {
  findAll(): Promise<Problem[]>;
  findById(id: string): Promise<Problem | undefined>;
  findByDifficulty(difficulty: string): Promise<Problem[]>;
}
