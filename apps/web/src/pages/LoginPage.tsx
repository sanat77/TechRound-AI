import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { AuthResult } from "@techround/shared";
import { api, ApiRequestError } from "../lib/api.js";
import { setTokens } from "../lib/auth.js";
import { useAuth } from "../lib/AuthContext.js";

type Mode = "login" | "signup";

export default function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result =
        mode === "signup"
          ? await api.auth.signup(email, password, name)
          : await api.auth.login(email, password);

      if ("status" in result && result.status === "VERIFICATION_PENDING") {
        navigate(`/verify-pending?email=${encodeURIComponent(email)}`);
        return;
      }
      const { accessToken, refreshToken, user } = result as AuthResult;
      setTokens(accessToken, refreshToken);
      setUser({ userId: user.id, email: user.email });
      navigate("/dashboard");
    } catch (err) {
      if (err instanceof ApiRequestError && err.message === "Email not verified") {
        navigate(`/verify-pending?email=${encodeURIComponent(email)}`);
        return;
      }
      setError(err instanceof ApiRequestError ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 400, margin: "80px auto", padding: "0 16px" }}>
      <h1>TechRound AI</h1>
      <p style={{ color: "#666" }}>Practice. Prepare. Improve.</p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <h2>{mode === "login" ? "Sign in" : "Create account"}</h2>

        {mode === "signup" && (
          <input
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "…" : mode === "login" ? "Sign in" : "Sign up"}
        </button>

        <button
          type="button"
          onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(null); }}
          style={{ background: "none", border: "none", cursor: "pointer", color: "#0070f3" }}
        >
          {mode === "login" ? "No account? Sign up" : "Have an account? Sign in"}
        </button>

        {mode === "login" && (
          <button
            type="button"
            onClick={() => navigate("/forgot-password")}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#888", fontSize: 13 }}
          >
            Forgot password?
          </button>
        )}
      </form>
    </main>
  );
}
