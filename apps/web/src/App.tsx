import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/AuthContext.js";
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
import RootGate from "./pages/RootGate.js";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/verify" element={<VerifyPendingPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />

          {/* Protected */}
          <Route path="/" element={<RequireAuth><RootGate /></RequireAuth>} />
          <Route path="/select-plan" element={<RequireAuth><SelectPlanPage /></RequireAuth>} />
          <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
          <Route path="/settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />
          <Route path="/change-plan" element={<RequireAuth><ChangePlanPage /></RequireAuth>} />
          <Route path="/setup" element={<RequireAuth><SetupPage /></RequireAuth>} />
          <Route path="/sessions/:id/room" element={<RequireAuth><InterviewRoomPage /></RequireAuth>} />
          <Route path="/sessions/:id" element={<RequireAuth><SessionDetailPage /></RequireAuth>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
