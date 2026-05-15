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

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-body/85 backdrop-blur border-b border-border px-6 flex items-center justify-between z-10">
        <Logo href="/app/dashboard" />
        <Link to="/app/dashboard" className="text-accent text-sm hover:underline">← Back</Link>
      </nav>

      {/* Layout: sidebar + content */}
      <div className="flex min-h-[calc(100vh-64px)] mt-16">
        {/* Sidebar — fixed */}
        <aside className="fixed top-16 left-0 bottom-0 w-[220px] bg-card border-r border-border py-6 overflow-y-auto">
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

        {/* Content — scrollable */}
        <div className="ml-[220px] flex-1 p-12 pb-24 max-w-[600px] overflow-y-auto">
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
