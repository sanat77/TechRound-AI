import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { SessionStatus, type Difficulty } from "@techround/shared";
import { AppLayout } from "../components/layout/index.js";
import { api } from "../lib/api.js";

interface Session {
  id: string;
  difficulty: Difficulty;
  timeLimit: number;
  problemId: string;
  problemTitle: string;
  status: string;
  createdAt: string;
}

const DIFFICULTY_STYLE: Record<Difficulty, string> = {
  EASY: "bg-green-900/40 text-green-400",
  MEDIUM: "bg-yellow-900/40 text-yellow-400",
  HARD: "bg-red-900/40 text-red-400",
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.sessions.list()
      .then((data) => setSessions(data as Session[]))
      .finally(() => setLoading(false));
  }, []);

  function handleNewInterview() {
    navigate("/app/setup");
  }

  return (
    <AppLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-2xl font-semibold">Your Interviews</h1>
        <button onClick={handleNewInterview} className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-md text-sm font-medium">
          Start New Interview
        </button>
      </div>

      {loading && <p className="text-gray-400">Loading…</p>}

      {!loading && sessions.length === 0 && (
        <p className="text-gray-400">
          No sessions yet.{" "}
          <button onClick={handleNewInterview} className="text-accent hover:underline">Start one now →</button>
        </p>
      )}

      <div className="space-y-3">
        {sessions.map((s) => (
          <div
            key={s.id}
            onClick={() => navigate(s.status === SessionStatus.Active ? `/app/sessions/${s.id}/room` : `/app/sessions/${s.id}`)}
            className="bg-card border border-border rounded-lg px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 cursor-pointer hover:border-accent/50 transition-colors"
          >
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 flex-1 min-w-0">
              <span className="text-[13px] text-muted whitespace-nowrap">{new Date(s.createdAt).toLocaleDateString()}</span>
              <span className="text-sm font-medium truncate">{s.problemTitle || s.problemId}</span>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${DIFFICULTY_STYLE[s.difficulty]}`}>{s.difficulty.charAt(0) + s.difficulty.slice(1).toLowerCase()}</span>
              <span className="text-[13px] text-gray-500 whitespace-nowrap">{s.timeLimit} min</span>
            </div>
            <span className="text-xs text-gray-400 capitalize">{s.status}</span>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
