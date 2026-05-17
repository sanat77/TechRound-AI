import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthLayout } from "../components/layout/index.js";
import { PasswordInput } from "../components/ui/PasswordInput.js";
import { PasswordChecklist } from "../components/ui/PasswordChecklist.js";
import { usePasswordChecks } from "../hooks/usePasswordChecks.js";
import { api, ApiRequestError } from "../lib/api.js";

export default function SignupPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { checks, allPassed } = usePasswordChecks(password);
  const passwordsMatch = password === confirm && confirm.length > 0;
  const canSubmit = email.length > 0 && name.length > 0 && allPassed && passwordsMatch;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.auth.signup(email, password, name);
      navigate(`/app/verify?email=${encodeURIComponent(email)}`, { state: { email, password } });
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout maxWidth="480px">
      <div className="text-center font-semibold text-2xl mb-8">Intervue <span className="text-accent">AI</span></div>
      <form onSubmit={handleSubmit}>
        <div className="mb-5">
          <label className="block text-sm text-gray-400 mb-1.5">Name</label>
          <input type="text" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} required className="w-full p-3 bg-body border border-border rounded-lg text-white text-sm outline-none focus:border-accent placeholder:text-zinc-600" />
        </div>
        <div className="mb-5">
          <label className="block text-sm text-gray-400 mb-1.5">Email</label>
          <input type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full p-3 bg-body border border-border rounded-lg text-white text-sm outline-none focus:border-accent placeholder:text-zinc-600" />
        </div>
        <div className="mb-5">
          <label className="block text-sm text-gray-400 mb-1.5">Password</label>
          <PasswordInput placeholder="Create a password" value={password} onChange={(v) => { setPassword(v); setTouched(true); }} />
          <PasswordChecklist checks={checks} touched={touched} />
        </div>
        <div className="mb-5">
          <label className="block text-sm text-gray-400 mb-1.5">Confirm Password</label>
          <PasswordInput placeholder="Confirm your password" value={confirm} onChange={setConfirm} />
          {confirm.length > 0 && !passwordsMatch && <p className="text-xs text-danger mt-1.5">Passwords do not match</p>}
        </div>
        {error && <p className="text-sm text-danger mb-4">{error}</p>}
        <button type="submit" disabled={!canSubmit || loading} className="w-full p-3 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-medium mt-2 disabled:opacity-40 disabled:cursor-not-allowed">
          {loading ? "Creating account…" : "Create Account"}
        </button>
      </form>
      <p className="text-center text-sm text-gray-400 mt-6">Already have an account? <Link to="/app/login" className="text-accent">Sign in</Link></p>
      <p className="text-center text-xs text-muted mt-4">By creating an account, you agree to our <a href="/terms" target="_blank" className="text-gray-400 hover:text-white">Terms</a> and <a href="/privacy" target="_blank" className="text-gray-400 hover:text-white">Privacy Policy</a>.</p>
    </AuthLayout>
  );
}
