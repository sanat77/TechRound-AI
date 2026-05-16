import { Link } from "react-router-dom";
import { AccountTier, BillingFrequency, TIER_PRICES, TIER_PRICES_ORIGINAL } from "@techround/shared";
import { LandingNav } from "../components/layout/LandingNav.js";
import { Footer } from "../components/layout/Footer.js";
import { PlanCard, PLAN_DEFS } from "../components/PricingCards.js";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-body text-white scroll-smooth">
      <LandingNav />

      <main>
        {/* Hero */}
        <section id="top" className="border-b border-border">
          <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 sm:py-32">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-success"></span>
              Voice-based AI interviews, available 24/7
            </div>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl md:text-7xl">Ace Your Next Interview with AI</h1>
            <p className="mx-auto mt-6 max-w-2xl text-base text-muted sm:text-lg">Practice with a realistic AI interviewer that listens, adapts, and gives you honest feedback — just like the real thing.</p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/app/signup" className="w-full rounded-md bg-accent px-6 py-3 text-sm font-medium text-white hover:bg-accent-hover sm:w-auto">Start Practicing Free</Link>
              <a href="#how-it-works" className="w-full rounded-md border border-border bg-transparent px-6 py-3 text-sm font-medium text-white hover:bg-card sm:w-auto">See How It Works</a>
            </div>
          </div>
        </section>

        {/* Social proof */}
        <section className="border-b border-border">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-2 px-4 py-6 text-xs text-muted sm:flex-row sm:gap-6 sm:text-sm sm:px-6">
            <span>100+ mock interviews completed</span><span className="hidden sm:inline">·</span>
            <span>4.8/5 avg rating</span><span className="hidden sm:inline">·</span>
            <span>Used by candidates at FAANG, startups &amp; more</span>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-b border-border">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
            <div className="mb-14 text-center">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">How it works</h2>
              <p className="mt-3 text-muted">Three steps to your next offer.</p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <StepCard step={1} title="Pick your interview type" description="Choose from coding, behavioral, or system design — more types coming soon." icon={<IconClick />} />
              <StepCard step={2} title="Talk through problems" description="Have a real-time, voice-based conversation with your AI interviewer." icon={<IconMic />} />
              <StepCard step={3} title="Get detailed feedback" description="Receive scoring, strengths, and concrete areas to improve after every session." icon={<IconReport />} />
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-b border-border">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
            <div className="mb-14 text-center">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Everything you need to prepare</h2>
              <p className="mt-3 text-muted">Built for serious candidates, not gimmicks.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <FeatureCard title="Voice-based AI interviewer" description="Speak naturally, just like a real interview — no typing into a chat box." icon={<IconMic />} />
              <FeatureCard title="Adaptive follow-ups" description="The AI digs deeper when you're vague and pivots based on your answers." icon={<IconChat />} />
              <FeatureCard title="Built-in code editor" description="Solve problems in a real editor during coding rounds, with syntax highlighting." icon={<IconCode />} />
              <FeatureCard title="Detailed scoring & feedback" description="Get a structured report on communication, problem-solving, and technical depth." icon={<IconClipboard />} />
              <FeatureCard title="Practice anytime" description="No scheduling, no peers needed. Run a mock interview at 2 AM if you want." icon={<IconClock />} />
              <FeatureCard title="Multiple interview types" description="Coding, behavioral, and system design today — product and consulting coming soon." icon={<IconLayers />} />
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-b border-border">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
            <div className="mb-14 text-center">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Simple pricing</h2>
              <p className="mt-3 text-muted">Cancel anytime. No hidden fees. All prices in USD.</p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {PLAN_DEFS.map((plan) => {
                const tier = plan.id.toUpperCase() as AccountTier;
                const price = TIER_PRICES[tier][BillingFrequency.Monthly];
                const original = TIER_PRICES_ORIGINAL[tier][BillingFrequency.Monthly];
                return (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    price={price === 0 ? "$0" : `$${(price / 100).toFixed(0)}`}
                    priceSuffix={price === 0 ? "forever" : "/month"}
                    originalPrice={original > price ? `$${(original / 100).toFixed(0)}` : undefined}
                    cta={plan.id === "free" ? "Start Free" : `Get ${plan.name}`}
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-b border-border">
          <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 sm:py-24">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Frequently asked questions</h2>
            </div>
            <div className="divide-y divide-border rounded-lg border border-border bg-card">
              <FaqItem q="What types of interviews can I practice?" a="Today you can practice coding, behavioral, and system design interviews. Product, consulting, and other types are coming soon." />
              <FaqItem q="Is it actually voice-based, or just text chat?" a="It's fully voice-based. You speak with the AI interviewer in real time — no typing required (except in the code editor for coding rounds)." />
              <FaqItem q="How realistic is the AI interviewer?" a="It listens, asks adaptive follow-ups, pushes back on vague answers, and behaves like a real interviewer. Most candidates say it feels remarkably close to the real thing." />
              <FaqItem q="Can I cancel anytime?" a="Yes. Both Basic and Premium plans can be cancelled anytime — no contracts, no questions asked." />
              <FaqItem q="Is my data private?" a="Yes. Your interview transcripts and recordings are private to you. We never share or sell your data, and you can delete your sessions at any time." />
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-b border-border">
          <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-24">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">Ready to nail your next interview?</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">Start with 2 free mock interviews. No credit card required.</p>
            <div className="mt-8"><Link to="/app/signup" className="inline-block rounded-md bg-accent px-6 py-3 text-sm font-medium text-white hover:bg-accent-hover">Start Free</Link></div>
          </div>
        </section>
      </main>

      <Footer fixed={false} />
    </div>
  );
}

/* --- Sub-components --- */

function StepCard({ step, title, description, icon }: { step: number; title: string; description: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-body text-accent">{icon}</div>
        <span className="text-xs text-muted">Step {step}</span>
      </div>
      <h3 className="text-lg font-medium">{title}</h3>
      <p className="mt-2 text-sm text-muted">{description}</p>
    </div>
  );
}

function FeatureCard({ title, description, icon }: { title: string; description: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-body text-accent">{icon}</div>
      <h3 className="text-base font-medium">{title}</h3>
      <p className="mt-2 text-sm text-muted">{description}</p>
    </div>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group p-5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
        <span>{q}</span>
        <span className="transition-transform group-open:rotate-45">+</span>
      </summary>
      <p className="mt-3 text-sm text-muted">{a}</p>
    </details>
  );
}

/* --- Icons --- */

function IconClick() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 9l5 12 1.8-5.2L21 14z"/><path d="M7.2 2.2l1.4 1.4"/><path d="M2.2 7.2l1.4 1.4"/><path d="M14 2.2l-1.4 1.4"/><path d="M2.2 14l1.4-1.4"/></svg>;
}
function IconMic() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>;
}
function IconReport() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="8" y2="17"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="16" y1="15" x2="16" y2="17"/></svg>;
}
function IconChat() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>;
}
function IconCode() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>;
}
function IconClipboard() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>;
}
function IconClock() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
}
function IconLayers() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>;
}
