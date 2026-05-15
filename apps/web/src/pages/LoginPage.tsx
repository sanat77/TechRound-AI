import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthLayout } from "../components/layout/index.js";
import { PasswordInput } from "../components/ui/PasswordInput.js";
import { api, ApiRequestError } from "../lib/api.js";
import { setTokens } from "../lib/auth.js";
import { useAuth } from "../lib/AuthContext.js";

export default function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await api.auth.login(email, password) as { accessToken: string; refreshToken: string; user: { id: string; email: string; name: string } };
      setTokens(result.accessToken, result.refreshToken);
      setUser({ userId: result.user.id, email: result.user.email, name: result.user.name });
      navigate("/app");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="text-center font-semibold text-2xl mb-8">Intervue <span className="text-accent">AI</span></div>
      <form onSubmit={handleSubmit}>
        <label className="block text-sm text-gray-400 mb-1.5">Email</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full p-3 bg-body border border-border rounded-lg text-white text-sm mb-5 outline-none focus:border-accent placeholder:text-zinc-600"
        />
        <label className="block text-sm text-gray-400 mb-1.5">Password</label>
        <div className="mb-5">
          <PasswordInput value={password} onChange={setPassword} />
        </div>
        {error && <p className="text-sm text-danger mb-4">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full p-3 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-medium mb-5 disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Sign In"}
        </button>
      </form>
      <div className="text-center text-[13px] text-gray-400 space-y-3">
        <Link to="/app/forgot-password" className="block text-accent">Forgot password?</Link>
        <span>Don't have an account? <Link to="/app/signup" className="text-accent">Sign up</Link></span>
        <p className="text-xs text-muted">By signing in, you agree to our <a href="/terms" target="_blank" className="text-gray-400 hover:text-white">Terms</a> and <a href="/privacy" target="_blank" className="text-gray-400 hover:text-white">Privacy Policy</a>.</p>
      </div>
    </AuthLayout>
  );
}
