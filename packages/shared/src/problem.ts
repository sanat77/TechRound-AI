export interface Problem {
  id: string;
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  tags: string[];
  statement: string;
  constraints: string[];
  examples: { input: string; output: string; explanation?: string }[];
  createdAt: string;
  updatedAt: string;
}
