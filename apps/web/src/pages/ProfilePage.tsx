import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "../components/layout/index.js";
import { useAuth } from "../lib/AuthContext.js";
import { api } from "../lib/api.js";

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [originalName, setOriginalName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    api.users.getMe().then((user) => {
      setName(user.name);
      setOriginalName(user.name);
      setEmail(user.email);
    }).finally(() => setLoading(false));
  }, []);

  const hasChanges = name.trim() !== originalName;

  async function handleSave() {
    setSaving(true);
    setSuccess(false);
    const updated = await api.users.updateMe(name.trim());
    setOriginalName(updated.name);
    setName(updated.name);
    if (user) setUser({ ...user, name: updated.name });
    setSuccess(true);
    setSaving(false);
  }

  function handleCancel() {
    setName(originalName);
    navigate("/app/dashboard");
  }

  if (loading) {
    return (
      <AppLayout maxWidth="560px" backHref="/app/dashboard" backLabel="Back">
        <p className="text-gray-400">Loading…</p>
      </AppLayout>
    );
  }

  return (
    <AppLayout maxWidth="560px" backHref="/app/dashboard" backLabel="Back">
      <h1 className="text-2xl font-semibold mb-8">Profile</h1>

      <div className="flex items-center gap-5 mb-8">
        <div className="w-[72px] h-[72px] rounded-full bg-accent flex items-center justify-center text-3xl font-semibold">
          {name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-medium">{name}</p>
          <p className="text-[13px] text-muted">{email}</p>
        </div>
      </div>

      <div className="mb-5">
        <label className="block text-xs text-muted mb-1.5">Full Name</label>
        <input type="text" value={name} onChange={(e) => { setName(e.target.value); setSuccess(false); }} className="w-full p-3 bg-body border border-border rounded-md text-white text-sm outline-none focus:border-accent" />
      </div>

      <div className="mb-5">
        <label className="block text-xs text-muted mb-1.5">Email</label>
        <input type="email" value={email} disabled className="w-full p-3 bg-body border border-border rounded-md text-gray-500 text-sm outline-none cursor-not-allowed" />
      </div>

      {success && <p className="text-sm text-success mb-4">Profile updated.</p>}

      <div className="flex gap-3 mt-6">
        <button onClick={handleSave} disabled={!hasChanges || saving} className="px-6 py-3 bg-accent hover:bg-accent-hover text-white rounded-md text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed">
          {saving ? "Saving…" : "Save Changes"}
        </button>
        <button onClick={handleCancel} className="px-6 py-3 border border-border text-gray-300 rounded-md text-sm font-medium hover:bg-border">
          Cancel
        </button>
      </div>
    </AppLayout>
  );
}
