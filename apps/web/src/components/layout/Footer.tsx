import { Logo } from "./Logo.js";

interface FooterProps {
  fixed?: boolean;
}

export function Footer({ fixed = true }: FooterProps) {
  return (
    <footer className={`border-t border-border bg-body/85 backdrop-blur z-10 ${fixed ? "fixed bottom-0 left-0 right-0" : ""}`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4 text-[13px] text-muted">
        <span className="hidden md:block">{fixed ? <Logo href="/app/dashboard" /> : <Logo href="#top" anchor />}</span>
        <div className="flex items-center gap-x-5">
          <a href="/privacy" target="_blank" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="/terms" target="_blank" className="hover:text-white transition-colors">Terms</a>
          <a href="mailto:admin.techroundai@gmail.com" className="hover:text-white transition-colors">Contact</a>
        </div>
        <span>© 2026 Intervue AI</span>
      </div>
    </footer>
  );
}
