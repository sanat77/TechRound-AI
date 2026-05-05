export interface ProblemSummary {
  id: string;
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  tags: string[];
}

export interface RuntimeCatalogEntry {
  id: string;
  label: string;
  language: string;
  version: string;
  // TODO(M3): provider — populated when Judge0 adapter is wired
  provider?: string;
}

export interface InterviewSetupOptions {
  problems: ProblemSummary[];
  runtimes: RuntimeCatalogEntry[];
}
