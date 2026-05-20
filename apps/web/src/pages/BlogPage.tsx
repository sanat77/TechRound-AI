import { LandingNav } from "../components/layout/LandingNav.js";
import { Footer } from "../components/layout/Footer.js";

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-body text-white">
      <LandingNav />
      <main className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Blog</h1>
        <p className="mt-3 text-muted">Tips, guides, and insights on technical interview preparation.</p>
        <p className="mt-12 text-muted">Coming soon.</p>
      </main>
      <Footer fixed={false} />
    </div>
  );
}
