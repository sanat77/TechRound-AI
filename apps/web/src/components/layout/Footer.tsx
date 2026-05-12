export function Footer() {
  return (
    <footer className="fixed bottom-0 left-0 right-0 border-t border-border px-6 py-3 bg-card z-10">
      <div className="max-w-[900px] mx-auto flex justify-between items-center">
        <span className="text-[13px] text-muted">© 2026 TechRound AI</span>
        <div className="flex gap-4">
          <a href="/privacy" className="text-[13px] text-muted hover:text-white transition-colors">Privacy Policy</a>
          <a href="/terms" className="text-[13px] text-muted hover:text-white transition-colors">Terms</a>
          <a href="/contact" className="text-[13px] text-muted hover:text-white transition-colors">Contact</a>
        </div>
      </div>
    </footer>
  );
}
