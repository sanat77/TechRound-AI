import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./lib/AuthContext.js";
import { api } from "./lib/api.js";
import LandingPage from "./pages/LandingPage.js";
import LoginPage from "./pages/LoginPage.js";
import SignupPage from "./pages/SignupPage.js";
import VerifyPendingPage from "./pages/VerifyPendingPage.js";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.js";
import ResetPasswordPage from "./pages/ResetPasswordPage.js";
import SelectPlanPage from "./pages/SelectPlanPage.js";
import DashboardPage from "./pages/DashboardPage.js";
import ProfilePage from "./pages/ProfilePage.js";
import SettingsPage from "./pages/SettingsPage.js";
import ChangePlanPage from "./pages/ChangePlanPage.js";
import SetupPage from "./pages/SetupPage.js";
import InterviewRoomPage from "./pages/InterviewRoomPage.js";
import SessionDetailPage from "./pages/SessionDetailPage.js";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage.js";
import TermsPage from "./pages/TermsPage.js";
import BlogPage from "./pages/BlogPage.js";
import RootGate from "./pages/RootGate.js";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/app/login" replace />;
  return <>{children}</>;
}

function RequireSubscription({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<"loading" | "active" | "none">("loading");
  useEffect(() => {
    api.subscriptions.getActive().then(() => setStatus("active")).catch(() => setStatus("none"));
  }, []);
  if (status === "loading") return null;
  if (status === "none") return <Navigate to="/app/select-plan" replace />;
  return <>{children}</>;
}

function RequireNoSubscription({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<"loading" | "active" | "none">("loading");
  useEffect(() => {
    api.subscriptions.getActive().then(() => setStatus("active")).catch(() => setStatus("none"));
  }, []);
  if (status === "loading") return null;
  if (status === "active") return <Navigate to="/app/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/blog" element={<BlogPage />} />

          {/* Auth */}
          <Route path="/app/login" element={<LoginPage />} />
          <Route path="/app/signup" element={<SignupPage />} />
          <Route path="/app/verify" element={<VerifyPendingPage />} />
          <Route path="/app/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/app/reset-password" element={<ResetPasswordPage />} />

          {/* Protected */}
          <Route path="/app" element={<RequireAuth><RootGate /></RequireAuth>} />
          <Route path="/app/select-plan" element={<RequireAuth><RequireNoSubscription><SelectPlanPage /></RequireNoSubscription></RequireAuth>} />
          <Route path="/app/dashboard" element={<RequireAuth><RequireSubscription><DashboardPage /></RequireSubscription></RequireAuth>} />
          <Route path="/app/profile" element={<RequireAuth><RequireSubscription><ProfilePage /></RequireSubscription></RequireAuth>} />
          <Route path="/app/settings" element={<RequireAuth><RequireSubscription><SettingsPage /></RequireSubscription></RequireAuth>} />
          <Route path="/app/change-plan" element={<RequireAuth><RequireSubscription><ChangePlanPage /></RequireSubscription></RequireAuth>} />
          <Route path="/app/setup" element={<RequireAuth><RequireSubscription><SetupPage /></RequireSubscription></RequireAuth>} />
          <Route path="/app/sessions/:id/room" element={<RequireAuth><RequireSubscription><InterviewRoomPage /></RequireSubscription></RequireAuth>} />
          <Route path="/app/sessions/:id" element={<RequireAuth><RequireSubscription><SessionDetailPage /></RequireSubscription></RequireAuth>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
