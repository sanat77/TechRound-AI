import { Footer } from "./Footer.js";

interface AuthLayoutProps {
  children: React.ReactNode;
  maxWidth?: string;
}

export function AuthLayout({ children, maxWidth = "420px" }: AuthLayoutProps) {
  return (
    <>
      <div className="min-h-screen flex items-center justify-center p-6 pt-24 pb-24">
        <div className="bg-card border border-border rounded-xl p-10 w-full" style={{ maxWidth }}>
          {children}
        </div>
      </div>
      <Footer />
    </>
  );
}
