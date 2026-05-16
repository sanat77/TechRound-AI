import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "../components/layout/index.js";
import { Dropdown } from "../components/ui/Dropdown.js";
import { api, ApiRequestError } from "../lib/api.js";

const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"] as const;

const TIME_LIMITS = [
  { minutes: 15, credits: 1, label: "15 min (1 credit)" },
  { minutes: 30, credits: 2, label: "30 min (2 credits)" },
  { minutes: 45, credits: 3, label: "45 min (3 credits)" },
  { minutes: 60, credits: 4, label: "60 min (4 credits)" },
] as const;

export default function SetupPage() {
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState("");
  const [selectedIndex, setSelectedIndex] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const canSubmit = difficulty !== "" && selectedIndex !== "";

  async function handleStart(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const option = TIME_LIMITS[Number(selectedIndex)]!;
      const session = await api.sessions.create(difficulty, option.minutes, option.credits);
      navigate(`/app/sessions/${session.id}/room`);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to create session");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout backHref="/app/dashboard" backLabel="Back to dashboard">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-semibold mb-2">Start a Practice Session</h1>
        <p className="text-sm text-muted mb-8">Configure your mock interview settings below.</p>

        <form onSubmit={handleStart} className="space-y-6">
          <Dropdown
            label="Interview Type"
            placeholder="Select type…"
            value="coding"
            options={[{ value: "coding", label: "Coding" }]}
            onChange={() => {}}
          />

          <Dropdown
            label="Difficulty"
            placeholder="Select difficulty…"
            value={difficulty}
            options={DIFFICULTIES.map((d) => ({ value: d, label: d.charAt(0) + d.slice(1).toLowerCase() }))}
            onChange={setDifficulty}
          />

          <Dropdown
            label="Duration"
            placeholder="Select duration…"
            value={selectedIndex}
            options={TIME_LIMITS.map((t, i) => ({ value: String(i), label: t.label }))}
            onChange={setSelectedIndex}
          />
          <p className="text-xs text-muted">1 credit = 15 minutes of interview time</p>

          {error && <p className="text-sm text-danger">{error}</p>}

          <button
            type="submit"
            disabled={!canSubmit || loading}
            className="w-full p-3 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? "Starting…" : "Start Session"}
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
