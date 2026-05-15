import { useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "./Logo.js";

const NAV_LINKS = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export function LandingNav() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-body/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo href="#top" anchor />
        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-muted hover:text-white transition-colors">{l.label}</a>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link to="/app/login" className="text-sm text-muted hover:text-white transition-colors">Login</Link>
          <Link to="/app/signup" className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover transition-colors">Get Started</Link>
        </div>
        <button className="md:hidden text-white" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
      </div>
      {menuOpen && (
        <div className="border-t border-border md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="rounded-md px-2 py-2 text-sm text-muted hover:bg-card hover:text-white">{l.label}</a>
            ))}
            <Link to="/app/login" onClick={() => setMenuOpen(false)} className="rounded-md px-2 py-2 text-sm text-muted hover:bg-card hover:text-white">Login</Link>
            <Link to="/app/signup" onClick={() => setMenuOpen(false)} className="mt-1 rounded-md bg-accent px-3 py-2 text-center text-sm font-medium text-white hover:bg-accent-hover">Get Started</Link>
          </div>
        </div>
      )}
    </header>
  );
}
