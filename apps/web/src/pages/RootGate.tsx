import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext.js";
import { api } from "../lib/api.js";

/**
 * Post-login gate. Decides where to send the user based on subscription state.
 * - No auth → /login
 * - Auth + active subscription → /dashboard
 * - Auth + no subscription → /select-plan
 */
export default function RootGate() {
  const { user } = useAuth();
  const [destination, setDestination] = useState<string | null>(null);

  useEffect(() => {
    if (!user) { setDestination("/app/login"); return; }
    api.subscriptions.getActive()
      .then(() => setDestination("/app/dashboard"))
      .catch(() => setDestination("/app/select-plan"));
  }, [user]);

  if (!destination) return <div className="min-h-screen flex items-center justify-center text-muted text-sm">Loading…</div>;
  return <Navigate to={destination} replace />;
}
