import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext.js";
import { api, ApiRequestError } from "../lib/api.js";

export function AccountPanel() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setLoading(true);
    setError(null);
    try {
      await api.users.deleteMe();
      logout();
      navigate("/app/login");
    } catch (err: unknown) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to delete account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-2 text-danger">Account</h2>
      <p className="text-[13px] text-muted mb-6">Permanently delete your account and all associated data. This action cannot be undone.</p>
      {error && <p className="text-sm text-danger mb-4">{error}</p>}
      {!confirming ? (
        <button onClick={() => setConfirming(true)} className="px-5 py-2.5 border border-danger text-danger rounded-md text-sm font-medium hover:bg-red-950">
          Delete Account
        </button>
      ) : (
        <div className="flex items-center gap-3">
          <button onClick={handleDelete} disabled={loading} className="px-5 py-2.5 bg-danger text-white rounded-md text-sm font-medium disabled:opacity-40">
            {loading ? "Deleting…" : "Yes, delete my account"}
          </button>
          <button onClick={() => setConfirming(false)} className="px-5 py-2.5 border border-border text-gray-300 rounded-md text-sm font-medium hover:bg-border">
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
