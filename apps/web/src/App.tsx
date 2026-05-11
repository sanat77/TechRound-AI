import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage.js";
import VerifyPendingPage from "./pages/VerifyPendingPage.js";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.js";
import ResetPasswordPage from "./pages/ResetPasswordPage.js";
import SelectTierPage from "./pages/SelectTierPage.js";
import PlanPage from "./pages/PlanPage.js";
import SetupPage from "./pages/SetupPage.js";
import SessionListPage from "./pages/SessionListPage.js";
import SessionDetailPage from "./pages/SessionDetailPage.js";
import InterviewRoomPage from "./pages/InterviewRoomPage.js";
import { AuthProvider, useAuth } from "./lib/AuthContext.js";
import { useEffect, useState } from "react";
import { api } from "./lib/api.js";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireSubscription({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [status, setStatus] = useState<"loading" | "active" | "none">("loading");

  useEffect(() => {
    if (!user) return;
    api.subscriptions.getActive()
      .then(() => setStatus("active"))
      .catch(() => setStatus("none"));
  }, [user]);

  if (status === "loading") return <p style={{ textAlign: "center", marginTop: 60 }}>Loading…</p>;
  if (status === "none") return <Navigate to="/select-tier" replace />;
  return <>{children}</>;
}

function RequireNoSubscription({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [status, setStatus] = useState<"loading" | "active" | "none">("loading");

  useEffect(() => {
    if (!user) return;
    api.subscriptions.getActive()
      .then(() => setStatus("active"))
      .catch(() => setStatus("none"));
  }, [user]);

  if (status === "loading") return <p style={{ textAlign: "center", marginTop: 60 }}>Loading…</p>;
  if (status === "active") return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/verify-pending" element={<VerifyPendingPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/select-tier"
            element={
              <RequireAuth>
                <RequireNoSubscription>
                  <SelectTierPage />
                </RequireNoSubscription>
              </RequireAuth>
            }
          />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <RequireSubscription>
                  <SessionListPage />
                </RequireSubscription>
              </RequireAuth>
            }
          />
          <Route
            path="/plan"
            element={
              <RequireAuth>
                <RequireSubscription>
                  <PlanPage />
                </RequireSubscription>
              </RequireAuth>
            }
          />
          <Route
            path="/setup"
            element={
              <RequireAuth>
                <RequireSubscription>
                  <SetupPage />
                </RequireSubscription>
              </RequireAuth>
            }
          />
          <Route
            path="/sessions/:id"
            element={
              <RequireAuth>
                <RequireSubscription>
                  <SessionDetailPage />
                </RequireSubscription>
              </RequireAuth>
            }
          />
          <Route
            path="/sessions/:id/room"
            element={
              <RequireAuth>
                <RequireSubscription>
                  <InterviewRoomPage />
                </RequireSubscription>
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
