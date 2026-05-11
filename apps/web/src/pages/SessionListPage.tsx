import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import { getRefreshToken } from "../lib/auth.js";
import { useAuth } from "../lib/AuthContext.js";
import type { UserSessionSummary } from "@techround/shared";

export default function SessionListPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [sessions, setSessions] = useState<UserSessionSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.sessions.list().then(setSessions).finally(() => setLoading(false));
  }, []);

  async function handleLogout() {
    const rt = getRefreshToken();
    if (rt) await api.auth.logout(rt).catch(() => {});
    logout();
    navigate("/login");
  }

  return (
    <main style={{ maxWidth: 640, margin: "60px auto", padding: "0 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Your practice sessions</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => navigate("/setup")}>+ New session</button>
          <button onClick={() => navigate("/plan")} style={{ background: "none", border: "1px solid #0070f3", cursor: "pointer", color: "#0070f3" }}>
            Manage Plan
          </button>
          <button onClick={handleLogout} style={{ background: "none", border: "1px solid #ccc", cursor: "pointer" }}>
            Sign out
          </button>
        </div>
      </div>

      {loading && <p>Loading…</p>}

      {!loading && sessions.length === 0 && (
        <p>No sessions yet.{" "}
          <button onClick={() => navigate("/setup")}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#0070f3" }}>
            Start one now →
          </button>
        </p>
      )}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {sessions.map((s) => (
          <li key={s.id} onClick={() => navigate(`/sessions/${s.id}`)}
            style={{ border: "1px solid #eee", borderRadius: 8, padding: 16, marginBottom: 12, cursor: "pointer" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{s.difficulty} · {s.timeLimit}min</strong>
              <span style={{ fontSize: 12, color: "#888" }}>{s.status}</span>
            </div>
            <div style={{ fontSize: 13, color: "#666", marginTop: 4 }}>
              {s.problemId} · {new Date(s.createdAt).toLocaleString()}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
