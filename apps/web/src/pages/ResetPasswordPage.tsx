import { useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AuthLayout } from "../components/layout/index.js";
import { PasswordInput } from "../components/ui/PasswordInput.js";
import { PasswordChecklist } from "../components/ui/PasswordChecklist.js";
import { usePasswordChecks } from "../hooks/usePasswordChecks.js";
import { api, ApiRequestError } from "../lib/api.js";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get("email") ?? "";

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const { checks, allPassed } = usePasswordChecks(password);
  const passwordsMatch = password === confirm && confirm.length > 0;
  const codeComplete = code.every((d) => d.length === 1);
  const canSubmit = codeComplete && allPassed && passwordsMatch;

  function handleCodeChange(i: number, val: string) {
    if (val.length > 1) return;
    const next = [...code];
    next[i] = val;
    setCode(next);
    if (val && i < 5) inputs.current[i + 1]?.focus();
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !code[i] && i > 0) inputs.current[i - 1]?.focus();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.auth.confirmResetPassword(email, code.join(""), password);
      navigate("/app/login?reset=1");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold mb-2">Set new password</h1>
      <p className="text-sm text-gray-400 mb-8">Enter the code sent to your email and choose a new password.</p>

      <form onSubmit={handleSubmit}>
        <label className="block text-sm text-gray-400 mb-2 font-medium">Verification code</label>
        <div className="flex gap-2 mb-6">
          {code.map((digit, i) => (
            <input key={i} ref={(el) => { inputs.current[i] = el; }} type="text" inputMode="numeric" maxLength={1} value={digit} onChange={(e) => handleCodeChange(i, e.target.value)} onKeyDown={(e) => handleKeyDown(i, e)} className="w-full h-12 bg-body border border-border rounded-lg text-white text-xl text-center outline-none focus:border-accent" />
          ))}
        </div>

        <div className="mb-6">
          <label className="block text-sm text-gray-400 mb-1.5">New password</label>
          <PasswordInput placeholder="Enter new password" value={password} onChange={setPassword} />
          <PasswordChecklist checks={checks} touched={password.length > 0} />
        </div>

        <div className="mb-6">
          <label className="block text-sm text-gray-400 mb-1.5">Confirm password</label>
          <PasswordInput placeholder="Confirm new password" value={confirm} onChange={setConfirm} />
          {confirm.length > 0 && !passwordsMatch && <p className="text-xs text-danger mt-1.5">Passwords do not match</p>}
        </div>

        {error && <p className="text-sm text-danger mb-4">{error}</p>}

        <button type="submit" disabled={!canSubmit || loading} className="w-full p-3 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed">
          {loading ? "Resetting…" : "Reset Password"}
        </button>
      </form>
    </AuthLayout>
  );
}
