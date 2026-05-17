import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, useLocation, Link } from "react-router-dom";
import { AuthLayout } from "../components/layout/index.js";
import { api, ApiRequestError } from "../lib/api.js";
import { setTokens } from "../lib/auth.js";
import { useAuth } from "../lib/AuthContext.js";

export default function VerifyPendingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuth();
  const [params] = useSearchParams();
  const email = params.get("email") ?? "";
  const credentials = location.state as { email?: string; password?: string } | null;
  const [resent, setResent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAutoLogin() {
    if (!credentials?.password) {
      navigate(`/app/login?verified=1&email=${encodeURIComponent(email)}`);
      return;
    }
    const result = await api.auth.login(credentials.email ?? email, credentials.password) as { accessToken: string; refreshToken: string; user: { id: string; email: string; name: string } };
    setTokens(result.accessToken, result.refreshToken);
    setUser({ userId: result.user.id, email: result.user.email, name: result.user.name });
    navigate("/app");
  }

  useEffect(() => {
    if (!email) return;
    const interval = setInterval(async () => {
      try {
        const { verified } = await api.auth.status(email);
        if (verified) {
          clearInterval(interval);
          await handleAutoLogin();
        }
      } catch { /* retry silently */ }
    }, 3000);
    return () => clearInterval(interval);
  }, [email]);

  async function handleResend() {
    setError(null);
    setResent(false);
    try {
      await api.auth.resendVerification(email);
      setResent(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to resend");
    }
  }

  return (
    <AuthLayout>
      <div className="text-center">
        <svg className="mx-auto mb-6" width="48" height="48" fill="none" viewBox="0 0 24 24">
          <rect x="2" y="4" width="20" height="16" rx="2" stroke="#3b82f6" strokeWidth="1.5"/>
          <path d="M2 7l10 6 10-6" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <h1 className="text-2xl font-semibold mb-2">Check your email</h1>
        <p className="text-sm text-gray-400 mb-6 leading-relaxed">
          We sent a verification link to <span className="text-white font-medium">{email}</span>
        </p>
        <p className="text-[13px] text-muted mb-6 leading-relaxed">
          Click the link in the email to verify your account. This page will redirect automatically once verified.
        </p>
        {resent && <p className="text-sm text-success mb-4">Verification email resent.</p>}
        {error && <p className="text-sm text-danger mb-4">{error}</p>}
        <button onClick={handleResend} className="text-[13px] text-accent hover:underline">Resend verification link</button>
        <Link to="/app/login" className="block text-sm text-muted mt-4 hover:text-white">← Back to sign in</Link>
      </div>
    </AuthLayout>
  );
}
