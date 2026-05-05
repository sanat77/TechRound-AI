import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api, ApiRequestError } from "../lib/api.js";

export default function VerifyPendingPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get("email") ?? "";

  const [resent, setResent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Poll verification status every 3 seconds
  useEffect(() => {
    if (!email) return;
    const interval = setInterval(async () => {
      try {
        const { verified } = await api.auth.status(email);
        if (verified) {
          clearInterval(interval);
          navigate(`/login?verified=1&email=${encodeURIComponent(email)}`);
        }
      } catch {
        // Silently retry
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [email, navigate]);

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
    <main style={{ maxWidth: 420, margin: "80px auto", padding: "0 16px", textAlign: "center" }}>
      <h2>Check your email</h2>
      <p style={{ color: "#444", lineHeight: 1.6 }}>
        We sent a verification link to <strong>{email}</strong>.<br />
        Click the link in the email to activate your account.
      </p>
      <p style={{ color: "#888", fontSize: 13 }}>
        This page will automatically redirect once your email is verified.
      </p>

      {resent && <p style={{ color: "green" }}>Verification email resent.</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 24 }}>
        <button onClick={handleResend}>Resend verification email</button>
        <button onClick={() => navigate("/login")}
          style={{ background: "none", border: "none", cursor: "pointer", color: "#0070f3" }}>
          ← Back to sign in
        </button>
      </div>
    </main>
  );
}
