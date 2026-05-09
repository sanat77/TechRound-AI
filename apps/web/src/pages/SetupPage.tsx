import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiRequestError } from "../lib/api.js";

const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"] as const;

const TIME_LIMITS = [
  { minutes: 15, credits: 1, label: "15 min (1 credit)" },
  { minutes: 30, credits: 2, label: "30 min (2 credits)" },
  { minutes: 45, credits: 3, label: "45 min (3 credits)" },
  { minutes: 60, credits: 4, label: "60 min (4 credits)" },
] as const;

// TODO: fetch user's tier from API and filter TIME_LIMITS by maxSessionCredits
// For now, all options are shown; the API will reject if over quota.

export default function SetupPage() {
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState("");
  const [selectedIndex, setSelectedIndex] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleStart(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const option = TIME_LIMITS[Number(selectedIndex)]!;
      const session = await api.sessions.create(difficulty, option.minutes, option.credits);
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
          Duration
          <select value={selectedIndex} onChange={(e) => setSelectedIndex(e.target.value)} required>
            <option value="">Select duration…</option>
            {TIME_LIMITS.map((t, i) => (
              <option key={t.minutes} value={i}>{t.label}</option>
            ))}
          </select>
        </label>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit" disabled={loading || !difficulty || selectedIndex === ""}>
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
