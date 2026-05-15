const sectionStyle = { marginBottom: 28 } as const;
const h2Style = { fontSize: 18, fontWeight: 600, color: "#f1f5f9", margin: "32px 0 12px" } as const;
const pStyle = { margin: "10px 0", color: "#cbd5e1" } as const;
const ulStyle = { margin: "10px 0", paddingLeft: 24, color: "#cbd5e1" } as const;
const liStyle = { marginBottom: 6 } as const;
const linkStyle = { color: "#94a3b8", textDecoration: "underline" } as const;
const capsStyle = { ...pStyle, textTransform: "uppercase" as const, fontSize: 12, letterSpacing: 0.3 };

export default function TermsPage() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px", lineHeight: 1.75, fontSize: 14, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, color: "#f8fafc", marginBottom: 8 }}>Terms of Service</h1>
      <p style={{ ...pStyle, fontSize: 13, color: "#64748b" }}><strong>Last Updated:</strong> May 13, 2026</p>

      <p style={pStyle}>These Terms of Service ("Terms") govern your access to and use of Intervue AI, a browser-based mock coding interview platform available at <a href="https://useintervue.app" style={linkStyle}>useintervue.app</a>. By creating an account, purchasing a subscription, or using the service, you agree to these Terms.</p>

      <div style={sectionStyle}>
        <h2 style={h2Style}>1. Service Overview</h2>
        <p style={pStyle}>Intervue AI provides voice-based AI mock coding interviews for practice and interview preparation. During sessions, an AI interviewer asks coding questions, responds to your spoken answers, and observes code you write in real time.</p>
        <p style={{ ...pStyle, fontWeight: 600, color: "#f1f5f9" }}>Intervue AI is a preparation tool only. It is not intended to facilitate cheating, deception, or unauthorized assistance in real interviews, assessments, exams, or employment processes.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>2. Eligibility</h2>
        <p style={pStyle}>You must be at least 18 years old and legally able to enter into a binding contract. By using Intervue AI, you represent that you meet these requirements.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>3. Accounts</h2>
        <p style={pStyle}>You are responsible for maintaining the confidentiality of your credentials and for all activity under your account. We may suspend or terminate accounts that are fraudulent, abusive, or in violation of these Terms.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>4. Acceptable Use</h2>
        <p style={pStyle}>You agree to use Intervue AI only for lawful interview practice. You may not:</p>
        <ul style={ulStyle}>
          <li style={liStyle}>Use the platform to assist with live or actual interviews in a dishonest way</li>
          <li style={liStyle}>Record, scrape, redistribute, or commercially exploit AI interviewer responses or platform content</li>
          <li style={liStyle}>Reverse engineer, decompile, or probe the source code, prompts, or security controls</li>
          <li style={liStyle}>Interfere with platform operation, rate limits, security, or availability</li>
          <li style={liStyle}>Upload malicious code or attempt unauthorized access</li>
          <li style={liStyle}>Use the platform in violation of any law or third-party rights</li>
        </ul>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>5. Credits and Sessions</h2>
        <p style={{ ...pStyle, fontWeight: 600, color: "#f1f5f9" }}>1 credit = 15 minutes of session time.</p>
        <p style={pStyle}>Credits are included with your plan and subject to plan-specific limits and renewal timing. If you cancel a session within 60 seconds of start, no credit deduction applies. After the grace period, used credits are non-refundable except where required by law.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>6. Subscription Billing</h2>
        <p style={pStyle}>Paid tiers: Basic ($24/month) and Premium ($45/month), with monthly or annual billing. All prices are in USD. Subscriptions auto-renew unless cancelled before the billing cycle ends.</p>
        <p style={pStyle}>Payment processing is handled by Stripe. We do not store your full credit card number.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>7. Refunds</h2>
        <p style={pStyle}>Except for the 60-second grace period, fees and used credits are non-refundable unless required by law. You may cancel your subscription at any time; cancellation takes effect at the end of the current billing period.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>8. Intellectual Property</h2>
        <p style={pStyle}>The service, including software, branding, question formats, and prompts, is owned by Intervue AI or its licensors. We grant you a limited, non-exclusive, revocable right to use the service for personal interview preparation.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>9. User Content</h2>
        <p style={pStyle}>You retain rights in your code, responses, and session inputs. You grant us a limited license to host, process, and display your content as necessary to operate the service.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>10. Third-Party Services</h2>
        <p style={pStyle}>Intervue AI relies on third-party providers (Amazon Cognito, Stripe, OpenAI, LiveKit, AWS, MongoDB Atlas). We are not responsible for third-party outages but will use reasonable efforts to maintain reliability.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>11. No Success Guarantee</h2>
        <p style={pStyle}>We do not guarantee interview success, job offers, or any particular outcome. The service is for practice only and should not be relied upon as professional advice.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>12. Service Availability</h2>
        <p style={pStyle}>We may modify, suspend, or discontinue any part of the service at any time, including features, plans, and pricing.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>13. Termination</h2>
        <p style={pStyle}>We may suspend or terminate your access if you violate these Terms, create legal risk, or harm the platform. You may stop using the service and request account deletion at any time.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>14. Disclaimers</h2>
        <p style={capsStyle}>The service is provided "as is" and "as available." We disclaim all warranties, whether express, implied, or statutory, including warranties of merchantability, fitness for a particular purpose, and non-infringement.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>15. Limitation of Liability</h2>
        <p style={capsStyle}>To the maximum extent permitted by law, Intervue AI will not be liable for any indirect, incidental, special, consequential, or punitive damages. Our total liability will not exceed the greater of: (a) the amount you paid us in the 12 months before the claim, or (b) $100 USD.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>16. Indemnification</h2>
        <p style={pStyle}>You agree to indemnify Intervue AI from claims arising out of your misuse of the service, your content, or your violation of these Terms or any law.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>17. Dispute Resolution</h2>
        <p style={pStyle}>Contact us at <a href="mailto:admin.techroundai@gmail.com" style={linkStyle}>admin.techroundai@gmail.com</a> to resolve disputes informally first. Except for small claims, disputes will be resolved by binding individual arbitration. You waive any right to a jury trial or class action to the extent permitted by law.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>18. Governing Law</h2>
        <p style={pStyle}>These Terms are governed by the laws of the State of Delaware and applicable United States law, without regard to conflict of law principles.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>19. Changes to These Terms</h2>
        <p style={pStyle}>We may update these Terms from time to time. Material changes will be posted with a revised "Last Updated" date. Continued use constitutes acceptance.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>20. Contact</h2>
        <p style={pStyle}>Questions: <a href="mailto:admin.techroundai@gmail.com" style={linkStyle}>admin.techroundai@gmail.com</a></p>
      </div>
    </main>
  );
}
