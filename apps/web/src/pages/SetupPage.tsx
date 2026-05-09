import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiRequestError } from "../lib/api.js";

const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"] as const;
const TIME_LIMITS = [
  { value: 15, label: "15 min" },
  { value: 30, label: "30 min" },
  { value: 45, label: "45 min" },
  { value: 60, label: "1 hour" },
] as const;

export default function SetupPage() {
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState("");
  const [timeLimit, setTimeLimit] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleStart(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await api.sessions.create(difficulty, Number(timeLimit));
      navigate(`/sessions/${session.id}/room`);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to create session");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 480, margin: "60px auto", padding: "0 16px" }}>
      <h2>Start a practice session</h2>
      <form onSubmit={handleStart} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <label>
          Difficulty
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} required>
            <option value="">Select difficulty…</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>{d.charAt(0) + d.slice(1).toLowerCase()}</option>
            ))}
          </select>
        </label>

        <label>
          Time Limit
          <select value={timeLimit} onChange={(e) => setTimeLimit(e.target.value)} required>
            <option value="">Select time limit…</option>
            {TIME_LIMITS.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </label>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit" disabled={loading || !difficulty || !timeLimit}>
          {loading ? "Starting…" : "Start session"}
        </button>
        <button type="button" onClick={() => navigate("/dashboard")}
          style={{ background: "none", border: "none", cursor: "pointer", color: "#0070f3" }}>
          ← Back to dashboard
        </button>
      </form>
    </main>
  );
}
