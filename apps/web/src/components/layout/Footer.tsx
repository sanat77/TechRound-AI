import { Logo } from "./Logo.js";

interface FooterProps {
  fixed?: boolean;
}

export function Footer({ fixed = true }: FooterProps) {
  return (
    <footer className={`border-t border-border bg-body/85 backdrop-blur z-10 ${fixed ? "fixed bottom-0 left-0 right-0" : ""}`}>
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-4 text-[13px] text-muted sm:flex-row">
        {fixed ? <Logo href="/app/dashboard" /> : <Logo href="#top" anchor />}
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <a href="/privacy" target="_blank" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="/terms" target="_blank" className="hover:text-white transition-colors">Terms</a>
          <a href="mailto:admin.techroundai@gmail.com" className="hover:text-white transition-colors">Contact</a>
        </div>
        <span>© 2026 Intervue AI</span>
      </div>
    </footer>
  );
}
