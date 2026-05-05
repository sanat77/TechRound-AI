import type { InterviewSetupOptions } from "@techround/shared";

/**
 * Seeded catalog for local dev.
 * TODO(M6): replace with MongoDB Atlas adapter — query problems collection
 *           and runtimes collection instead of returning static data.
 */
const OPTIONS: InterviewSetupOptions = {
  problems: [
    {
      id: "prob_two_sum",
      title: "Two Sum",
      difficulty: "EASY",
      tags: ["array", "hash-table"],
    },
    {
      id: "prob_valid_parens",
      title: "Valid Parentheses",
      difficulty: "EASY",
      tags: ["stack", "string"],
    },
    {
      id: "prob_lru_cache",
      title: "LRU Cache",
      difficulty: "MEDIUM",
      tags: ["design", "hash-table", "linked-list"],
    },
    {
      id: "prob_merge_intervals",
      title: "Merge Intervals",
      difficulty: "MEDIUM",
      tags: ["array", "sorting"],
    },
    {
      id: "prob_word_ladder",
      title: "Word Ladder",
      difficulty: "HARD",
      tags: ["bfs", "graph", "string"],
    },
  ],
  runtimes: [
    // TODO(M3): add provider field when Judge0 adapter is wired
    { id: "rt_python3", label: "Python 3.12", language: "python", version: "3.12" },
    { id: "rt_js_node20", label: "JavaScript (Node 20)", language: "javascript", version: "20" },
    { id: "rt_typescript5", label: "TypeScript 5", language: "typescript", version: "5" },
    { id: "rt_java21", label: "Java 21", language: "java", version: "21" },
    { id: "rt_cpp17", label: "C++ 17", language: "cpp", version: "17" },
    { id: "rt_go122", label: "Go 1.22", language: "go", version: "1.22" },
  ],
};

export const setupService = {
  async getOptions(): Promise<InterviewSetupOptions> {
    return OPTIONS;
  },
};
