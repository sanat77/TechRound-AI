import { useState } from "react";
import { PasswordInput } from "./ui/PasswordInput.js";
import { PasswordChecklist } from "./ui/PasswordChecklist.js";
import { usePasswordChecks } from "../hooks/usePasswordChecks.js";
import { api, ApiRequestError } from "../lib/api.js";

export function PasswordPanel() {
  const [current, setCurrent] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const { checks, allPassed } = usePasswordChecks(newPw);
  const passwordsMatch = newPw === confirm && confirm.length > 0;
  const sameAsOld = current.length > 0 && newPw === current;
  const canSubmit = current.length > 0 && allPassed && passwordsMatch && !sameAsOld;

  async function handleSubmit() {
    setError(null);
    setSuccess(false);
    setLoading(true);
    try {
      await api.auth.changePassword(current, newPw);
      setSuccess(true);
      setCurrent("");
      setNewPw("");
      setConfirm("");
      setTouched(false);
    } catch (err: unknown) {
      const message = err instanceof ApiRequestError ? err.message : "Failed to update password";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-2">Change Password</h2>
      <p className="text-[13px] text-muted mb-6">Update your password.</p>
      <div className="space-y-4 max-w-sm">
        <div>
          <label className="block text-xs text-muted mb-1.5">Current password</label>
          <PasswordInput placeholder="Enter current password" value={current} onChange={(v) => { setCurrent(v); setSuccess(false); }} />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1.5">New password</label>
          <PasswordInput placeholder="Enter new password" value={newPw} onChange={(v) => { setNewPw(v); setTouched(true); setSuccess(false); }} />
          <PasswordChecklist checks={checks} touched={touched} />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1.5">Confirm new password</label>
          <PasswordInput placeholder="Confirm new password" value={confirm} onChange={(v) => { setConfirm(v); setSuccess(false); }} />
          {confirm.length > 0 && !passwordsMatch && (
            <p className="text-xs text-danger mt-1.5">Passwords do not match</p>
          )}
        </div>

        {sameAsOld && <p className="text-xs text-danger">New password must be different from current password</p>}
        {error && <p className="text-sm text-danger">{error}</p>}
        {success && <p className="text-sm text-success">Password updated successfully.</p>}

        <button
          onClick={handleSubmit}
          disabled={!canSubmit || loading}
          className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-md text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? "Updating…" : "Update Password"}
        </button>
      </div>
    </div>
  );
}
