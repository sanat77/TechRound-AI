import type { InterviewSetupOptions } from "@techround/shared";
import { mongoProblemRepository } from "../problems/problem.repository.mongo.js";

const RUNTIMES = [
  { id: "rt_python3", label: "Python 3.12", language: "python", version: "3.12" },
  { id: "rt_js_node20", label: "JavaScript (Node 20)", language: "javascript", version: "20" },
  { id: "rt_typescript5", label: "TypeScript 5", language: "typescript", version: "5" },
  { id: "rt_java21", label: "Java 21", language: "java", version: "21" },
  { id: "rt_cpp17", label: "C++ 17", language: "cpp", version: "17" },
  { id: "rt_go122", label: "Go 1.22", language: "go", version: "1.22" },
];

export const setupService = {
  async getOptions(): Promise<InterviewSetupOptions> {
    const problems = await mongoProblemRepository.findAll();
    return {
      problems: problems.map(({ id, title, difficulty, tags }) => ({
        id,
        title,
        difficulty,
        tags,
      })),
      runtimes: RUNTIMES,
    };
  },
};
