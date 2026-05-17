import { useState } from "react";
import { Link } from "react-router-dom";
import { Footer } from "../components/layout/Footer.js";
import { Logo } from "../components/layout/Logo.js";
import { PlanPanel } from "../components/PlanPanel.js";
import { PasswordPanel } from "../components/PasswordPanel.js";
import { BillingPanel } from "../components/BillingPanel.js";
import { AccountPanel } from "../components/AccountPanel.js";

type Tab = "plan" | "password" | "billing" | "account";

const tabs: { id: Tab; label: string }[] = [
  { id: "plan", label: "Plan & Subscription" },
  { id: "password", label: "Change Password" },
  { id: "billing", label: "Payment Methods" },
  { id: "account", label: "Account" },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("plan");
  const [menuOpen, setMenuOpen] = useState(false);

  function selectTab(tab: Tab) {
    setActiveTab(tab);
    setMenuOpen(false);
  }

  return (
    <div className="h-screen overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-body/85 backdrop-blur border-b border-border px-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-white p-1">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          <Logo href="/app/dashboard" />
        </div>
        <Link to="/app/dashboard" className="text-accent text-sm hover:underline">← Back</Link>
      </nav>

      {/* Mobile overlay sidebar */}
      {menuOpen && (
        <div className="fixed inset-0 z-20 md:hidden" onClick={() => setMenuOpen(false)}>
          <div className="absolute inset-0 bg-black/60" />
          <aside className="absolute top-0 left-0 bottom-0 w-[260px] bg-card border-r border-border pt-20 py-6" onClick={(e) => e.stopPropagation()}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => selectTab(tab.id)}
                className={`block w-full text-left px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "text-white bg-border border-l-[3px] border-l-accent"
                    : "text-gray-500 hover:text-white hover:bg-border"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </aside>
        </div>
      )}

      {/* Layout: sidebar + content */}
      <div className="flex min-h-[calc(100vh-64px)] mt-16">
        {/* Desktop sidebar */}
        <aside className="hidden md:block fixed top-16 left-0 bottom-0 w-[220px] bg-card border-r border-border py-6 overflow-y-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`block w-full text-left px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "text-white bg-border border-l-[3px] border-l-accent"
                  : "text-gray-500 hover:text-white hover:bg-border"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </aside>

        {/* Content */}
        <div className="md:ml-[220px] flex-1 p-6 md:p-12 pb-32 max-w-[600px] overflow-y-auto">
          {activeTab === "plan" && <PlanPanel />}
          {activeTab === "password" && <PasswordPanel />}
          {activeTab === "billing" && <BillingPanel />}
          {activeTab === "account" && <AccountPanel />}
        </div>
      </div>

      <Footer />
    </div>
  );
}
