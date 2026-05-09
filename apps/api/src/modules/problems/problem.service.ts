import type { Difficulty, Problem } from "@techround/shared";
import type { ProblemRepository } from "./problem.repository.js";
import { NotFoundError } from "../../lib/errors.js";

export function createProblemService(repo: ProblemRepository) {
  return {
    async getById(id: string): Promise<Problem> {
      const problem = await repo.findById(id);
      if (!problem) throw new NotFoundError(`Problem ${id} not found`);
      return problem;
    },

    async listByDifficulty(difficulty: Difficulty): Promise<Problem[]> {
      return repo.findByDifficulty(difficulty);
    },

    async pickRandom(difficulty: Difficulty): Promise<Problem> {
      const problems = await repo.findByDifficulty(difficulty);
      if (problems.length === 0) {
        throw new NotFoundError(`No problems available for difficulty: ${difficulty}`);
      }
      return problems[Math.floor(Math.random() * problems.length)]!;
    },
  };
}
