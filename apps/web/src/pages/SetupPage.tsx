import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiRequestError } from "../lib/api.js";
import type { InterviewSetupOptions } from "@techround/shared";

export default function SetupPage() {
  const navigate = useNavigate();
  const [options, setOptions] = useState<InterviewSetupOptions | null>(null);
  const [problemId, setProblemId] = useState("");
  const [languageId, setLanguageId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.setup.options().then(setOptions).catch(() => setError("Failed to load options"));
  }, []);

  async function handleStart(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await api.sessions.create(problemId, languageId);
      navigate(`/sessions/${session.id}`);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to create session");
    } finally {
      setLoading(false);
    }
  }

  if (!options) return <p>Loading options…</p>;

  return (
    <main style={{ maxWidth: 480, margin: "60px auto", padding: "0 16px" }}>
      <h2>Configure your practice session</h2>
      <form onSubmit={handleStart} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <label>
          Problem
          <select value={problemId} onChange={(e) => setProblemId(e.target.value)} required>
            <option value="">Select a problem…</option>
            {options.problems.map((p) => (
              <option key={p.id} value={p.id}>[{p.difficulty}] {p.title}</option>
            ))}
          </select>
        </label>

        <label>
          Language
          <select value={languageId} onChange={(e) => setLanguageId(e.target.value)} required>
            <option value="">Select a language…</option>
            {options.runtimes.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
        </label>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit" disabled={loading || !problemId || !languageId}>
          {loading ? "Creating…" : "Start practice session"}
        </button>
        <button type="button" onClick={() => navigate("/sessions")}
          style={{ background: "none", border: "none", cursor: "pointer", color: "#0070f3" }}>
          ← Back to sessions
        </button>
      </form>
    </main>
  );
}
