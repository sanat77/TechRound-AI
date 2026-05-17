import { Link } from "react-router-dom";
import { Nav } from "./Nav.js";
import { Footer } from "./Footer.js";
import { Logo } from "./Logo.js";

interface AppLayoutProps {
  children: React.ReactNode;
  maxWidth?: string;
  backHref?: string;
  backLabel?: string;
}

export function AppLayout({ children, maxWidth = "800px", backHref, backLabel }: AppLayoutProps) {
  return (
    <div className="h-screen overflow-hidden">
      {backHref ? (
        <nav className="fixed top-0 left-0 right-0 h-16 bg-body/85 backdrop-blur border-b border-border px-6 flex items-center justify-between z-10">
          <Logo href="/app/dashboard" />
          <Link to={backHref} className="text-accent text-sm hover:underline">← {backLabel || "Back"}</Link>
        </nav>
      ) : (
        <Nav />
      )}
      <div className="overflow-y-auto px-6" style={{ marginTop: 64, height: "calc(100vh - 64px)" }}>
        <main className="mx-auto py-6 pb-40 md:pb-24" style={{ maxWidth }}>
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
}
