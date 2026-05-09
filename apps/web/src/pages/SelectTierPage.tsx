import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiRequestError } from "../lib/api.js";

const TIERS = [
  { value: "FREE", label: "Free", description: "2 credits/month (up to 30 min)", price: "$0" },
  { value: "BASIC", label: "Basic", description: "40 credits/month (up to 10 hrs)", price: "$9/mo" },
  { value: "PREMIUM", label: "Premium", description: "Unlimited interviews", price: "$29/mo" },
] as const;

export default function SelectTierPage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSelect(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setError(null);
    setLoading(true);
    try {
      // TODO: for BASIC/PREMIUM, redirect to payment gateway before creating subscription
      await api.subscriptions.create(selected);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to create subscription");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 560, margin: "60px auto", padding: "0 16px" }}>
      <h2>Choose your plan</h2>
      <form onSubmit={handleSelect} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {TIERS.map((t) => (
          <label
            key={t.value}
            style={{
              border: selected === t.value ? "2px solid #0070f3" : "1px solid #ddd",
              borderRadius: 8,
              padding: 16,
              cursor: "pointer",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <input
                type="radio"
                name="tier"
                value={t.value}
                checked={selected === t.value}
                onChange={() => setSelected(t.value)}
                style={{ marginRight: 8 }}
              />
              <strong>{t.label}</strong>
              <span style={{ color: "#666", marginLeft: 8, fontSize: 13 }}>{t.description}</span>
            </div>
            <span style={{ fontWeight: 600 }}>{t.price}</span>
          </label>
        ))}

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit" disabled={loading || !selected} style={{ marginTop: 8 }}>
          {loading ? "Setting up…" : "Continue"}
        </button>
      </form>
    </main>
  );
}
