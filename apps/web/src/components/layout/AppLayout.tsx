import { Link } from "react-router-dom";
import { Nav } from "./Nav.js";
import { Footer } from "./Footer.js";

interface AppLayoutProps {
  children: React.ReactNode;
  maxWidth?: string;
  backHref?: string;
  backLabel?: string;
}

export function AppLayout({ children, maxWidth = "800px", backHref, backLabel }: AppLayoutProps) {
  return (
    <div className="min-h-screen">
      {backHref ? (
        <nav className="fixed top-0 left-0 right-0 h-[60px] bg-card border-b border-border px-6 flex items-center justify-between z-10">
          <Link to="/dashboard" className="font-semibold text-lg hover:text-accent">TechRound AI</Link>
          <Link to={backHref} className="text-accent text-sm hover:underline">← {backLabel || "Back"}</Link>
        </nav>
      ) : (
        <Nav />
      )}
      <main className="mx-auto px-6 pt-[108px] pb-16" style={{ maxWidth }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
