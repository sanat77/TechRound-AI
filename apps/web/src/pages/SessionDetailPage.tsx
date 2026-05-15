import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { SessionStatus } from "@techround/shared";
import { AppLayout } from "../components/layout/index.js";
import { api, ApiRequestError } from "../lib/api.js";

interface SessionDetail {
  id: string;
  problemId: string;
  difficulty: string;
  timeLimit: number;
  status: string;
  phase: string;
  createdAt: string;
  startedAt?: string;
  endedAt?: string;
}

export default function SessionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<SessionDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.sessions.get(id)
      .then((data) => setSession(data as SessionDetail))
      .catch(() => setError("Session not found"));
  }, [id]);

  async function handleEnd() {
    if (!id) return;
    setLoading(true);
    try {
      const updated = await api.sessions.end(id);
      setSession(updated as SessionDetail);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to end session");
    } finally {
      setLoading(false);
    }
  }

  if (error) {
    return (
      <AppLayout backHref="/app/dashboard" backLabel="Back to dashboard">
        <p className="text-danger">{error}</p>
      </AppLayout>
    );
  }

  if (!session) {
    return (
      <AppLayout backHref="/app/dashboard" backLabel="Back to dashboard">
        <p className="text-gray-400">Loading…</p>
      </AppLayout>
    );
  }

  const rows: [string, string][] = [
    ["Problem", session.problemId],
    ["Difficulty", session.difficulty],
    ["Time Limit", `${session.timeLimit} min`],
    ["Status", session.status],
    ["Phase", session.phase],
    ["Created", new Date(session.createdAt).toLocaleString()],
    ...(session.startedAt ? [["Started", new Date(session.startedAt).toLocaleString()] as [string, string]] : []),
    ...(session.endedAt ? [["Ended", new Date(session.endedAt).toLocaleString()] as [string, string]] : []),
  ];

  return (
    <AppLayout backHref="/app/dashboard" backLabel="Back to dashboard">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-semibold mb-6">Session Details</h1>

        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <table className="w-full text-sm">
            <tbody>
              {rows.map(([label, value]) => (
                <tr key={label} className="border-b border-border last:border-0">
                  <td className="py-2.5 pr-4 text-muted w-28">{label}</td>
                  <td className="py-2.5 text-white capitalize">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex gap-3">
          {session.status === SessionStatus.Active && (
            <>
              <button
                onClick={() => navigate(`/app/sessions/${id}/room`)}
                className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-md text-sm font-medium"
              >
                Join Session
              </button>
              <button
                onClick={handleEnd}
                disabled={loading}
                className="px-5 py-2.5 bg-danger/20 hover:bg-danger/30 text-danger rounded-md text-sm font-medium disabled:opacity-40"
              >
                {loading ? "Ending…" : "End Session"}
              </button>
            </>
          )}
          {session.status === SessionStatus.Ended && (
            <p className="text-sm text-muted">Debrief report coming soon.</p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
