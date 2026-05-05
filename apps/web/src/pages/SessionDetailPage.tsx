import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api, ApiRequestError } from "../lib/api.js";
import type { Session } from "@techround/shared";

export default function SessionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.sessions.get(id).then(setSession).catch(() => setError("Session not found"));
  }, [id]);

  async function handleStart() {
    if (!id) return;
    setLoading(true);
    try { setSession(await api.sessions.start(id)); }
    catch (err) { setError(err instanceof ApiRequestError ? err.message : "Failed to start"); }
    finally { setLoading(false); }
  }

  async function handleEnd() {
    if (!id) return;
    setLoading(true);
    try { setSession(await api.sessions.end(id)); }
    catch (err) { setError(err instanceof ApiRequestError ? err.message : "Failed to end"); }
    finally { setLoading(false); }
  }

  if (error) return (
    <main style={{ padding: 32 }}>
      <p style={{ color: "red" }}>{error}</p>
      <button onClick={() => navigate("/sessions")}>← Back</button>
    </main>
  );
  if (!session) return <p>Loading…</p>;

  return (
    <main style={{ maxWidth: 640, margin: "60px auto", padding: "0 16px" }}>
      <button onClick={() => navigate("/sessions")}
        style={{ background: "none", border: "none", cursor: "pointer", color: "#0070f3", marginBottom: 16 }}>
        ← Sessions
      </button>

      <h2>Practice Session</h2>

      <table style={{ borderCollapse: "collapse", width: "100%", marginBottom: 24 }}>
        <tbody>
          {([
            ["Problem", session.problemId],
            ["Language", session.languageId],
            ["Status", session.status],
            ["Phase", session.phase],
            ["Created", new Date(session.createdAt).toLocaleString()],
            ...(session.startedAt ? [["Started", new Date(session.startedAt).toLocaleString()]] : []),
            ...(session.endedAt   ? [["Ended",   new Date(session.endedAt).toLocaleString()]]   : []),
          ] as [string, string][]).map(([label, value]) => (
            <tr key={label}>
              <td style={{ padding: "6px 12px 6px 0", color: "#666", width: 100 }}>{label}</td>
              <td style={{ padding: "6px 0" }}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div style={{ display: "flex", gap: 8 }}>
        {session.status === "PENDING" && (
          <button onClick={handleStart} disabled={loading}>
            {loading ? "Starting…" : "Start session"}
          </button>
        )}
        {session.status === "ACTIVE" && (
          <>
            {/* TODO(M2): wire to LiveKit room join */}
            <button disabled style={{ opacity: 0.4 }}>Join voice room (M2)</button>
            <button onClick={handleEnd} disabled={loading}
              style={{ background: "#dc2626", color: "white", border: "none", padding: "8px 16px", borderRadius: 4, cursor: "pointer" }}>
              {loading ? "Ending…" : "End session"}
            </button>
          </>
        )}
        {session.status === "ENDED" && (
          /* TODO(M5): wire to report endpoint */
          <button disabled style={{ opacity: 0.4 }}>View debrief report (M5)</button>
        )}
      </div>
    </main>
  );
}
