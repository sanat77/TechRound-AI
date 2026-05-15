import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthLayout } from "../components/layout/index.js";
import { api, ApiRequestError } from "../lib/api.js";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.auth.forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <AuthLayout>
        <h1 className="text-2xl font-semibold mb-2">Check your email</h1>
        <p className="text-sm text-gray-400 mb-6">If an account exists for <strong className="text-white">{email}</strong>, we sent a reset code.</p>
        <button onClick={() => navigate(`/app/reset-password?email=${encodeURIComponent(email)}`)} className="w-full p-3 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-medium">Enter reset code</button>
        <Link to="/app/login" className="block text-center text-sm text-muted mt-5 hover:text-white">← Back to sign in</Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold mb-2">Reset your password</h1>
      <p className="text-sm text-gray-400 mb-8">Enter your email and we'll send a reset code</p>
      <form onSubmit={handleSubmit}>
        <label className="block text-sm text-gray-400 mb-1.5">Email</label>
        <input type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full p-3 bg-body border border-border rounded-lg text-white text-sm outline-none focus:border-accent placeholder:text-zinc-600" />
        {error && <p className="text-sm text-danger mt-3">{error}</p>}
        <button type="submit" disabled={loading} className="w-full p-3 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-medium mt-6 disabled:opacity-50">
          {loading ? "Sending…" : "Send Reset Code"}
        </button>
      </form>
      <Link to="/app/login" className="block text-center text-sm text-muted mt-5 hover:text-white">← Back to sign in</Link>
    </AuthLayout>
  );
}
