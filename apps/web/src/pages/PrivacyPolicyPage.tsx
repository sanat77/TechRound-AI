const sectionStyle = { marginBottom: 28 } as const;
const h2Style = { fontSize: 18, fontWeight: 600, color: "#f1f5f9", margin: "32px 0 12px" } as const;
const h3Style = { fontSize: 15, fontWeight: 600, color: "#e2e8f0", margin: "20px 0 8px" } as const;
const pStyle = { margin: "10px 0", color: "#cbd5e1" } as const;
const ulStyle = { margin: "10px 0", paddingLeft: 24, color: "#cbd5e1" } as const;
const liStyle = { marginBottom: 6 } as const;
const linkStyle = { color: "#94a3b8", textDecoration: "underline" } as const;

export default function PrivacyPolicyPage() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px", lineHeight: 1.75, fontSize: 14, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, color: "#f8fafc", marginBottom: 8 }}>Privacy Policy</h1>
      <p style={{ ...pStyle, fontSize: 13, color: "#64748b" }}><strong>Last Updated:</strong> May 13, 2026</p>

      <p style={pStyle}>Intervue AI ("Intervue AI," "we," "our," or "us") provides a browser-based mock coding interview platform designed for interview practice and preparation. This Privacy Policy explains how we collect, use, disclose, retain, and protect personal information when you use <a href="https://useintervue.app" style={linkStyle}>useintervue.app</a> or any related services.</p>

      <div style={sectionStyle}>
        <h2 style={h2Style}>1. Scope</h2>
        <p style={pStyle}>This Privacy Policy applies to our website, applications, voice-based AI interview sessions, subscriptions, and related support services. By using Intervue AI, you acknowledge the practices described in this Privacy Policy.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>2. Who This Service Is For</h2>
        <p style={pStyle}>Intervue AI is intended for adults age 18 and older who are preparing for software engineering interviews. Our service is not directed to children under 18, and we do not knowingly collect personal information from anyone under 18.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>3. Information We Collect</h2>

        <h3 style={h3Style}>Account Information</h3>
        <ul style={ulStyle}>
          <li style={liStyle}>Email address</li>
          <li style={liStyle}>Full name</li>
          <li style={liStyle}>Hashed password and authentication-related records managed through Amazon Cognito</li>
        </ul>

        <h3 style={h3Style}>Billing and Subscription Information</h3>
        <ul style={ulStyle}>
          <li style={liStyle}>Subscription tier, billing status, renewal dates, and transaction status</li>
          <li style={liStyle}>Stripe customer ID and limited payment method references</li>
          <li style={liStyle}>We <strong>never store your full credit card number</strong> on our systems; payment card processing is handled entirely by Stripe (PCI DSS compliant)</li>
        </ul>

        <h3 style={h3Style}>Session and Product Data</h3>
        <ul style={ulStyle}>
          <li style={liStyle}>Interview transcripts generated from voice-to-text</li>
          <li style={liStyle}>Code written during practice sessions</li>
          <li style={liStyle}>Session metadata such as timestamps, duration, difficulty, and credit usage</li>
          <li style={liStyle}>Session history and account usage records</li>
        </ul>

        <h3 style={h3Style}>Voice and Audio Processing</h3>
        <ul style={ulStyle}>
          <li style={liStyle}>Real-time audio streams needed to power live interview sessions</li>
          <li style={liStyle}>We process audio for speech-to-text and interactive voice features</li>
          <li style={liStyle}>We do <strong>not</strong> permanently store raw audio recordings</li>
        </ul>

        <h3 style={h3Style}>Usage and Technical Information</h3>
        <ul style={ulStyle}>
          <li style={liStyle}>Device, browser, IP address, approximate location, pages visited, and interactions</li>
          <li style={liStyle}>Log data, diagnostics, crash information, and service performance metrics</li>
        </ul>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>4. How We Use Information</h2>
        <p style={pStyle}>We use personal information to provide and operate the service, authenticate users, run AI interview sessions, maintain session history, process subscriptions, send transactional emails, prevent abuse, troubleshoot problems, improve reliability, comply with law, and enforce our Terms of Service.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>5. How Voice and AI Processing Works</h2>
        <p style={pStyle}>During a live session, your audio may be transmitted to third-party providers for speech-to-text, text-to-speech, and AI interviewer functionality. This includes OpenAI (STT, LLM, TTS) and LiveKit (real-time voice/WebRTC infrastructure).</p>
        <p style={pStyle}>We do not permanently store raw audio files. Session content sent through OpenAI APIs is not used to train OpenAI models, consistent with OpenAI's published API data usage policy. We encourage users to review provider policies directly.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>6. Cookies and Local Storage</h2>
        <p style={pStyle}>We use minimal cookies and similar technologies — primarily local storage for authentication state. We do not use third-party advertising cookies.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>7. Legal Bases for Processing (GDPR)</h2>
        <p style={pStyle}>If you are in the EEA, UK, or similar jurisdictions, we process personal data under:</p>
        <ul style={ulStyle}>
          <li style={liStyle}>Performance of a contract (account, sessions, subscription)</li>
          <li style={liStyle}>Legitimate interests (fraud prevention, security, analytics)</li>
          <li style={liStyle}>Compliance with legal obligations</li>
          <li style={liStyle}>Consent, where required by law</li>
        </ul>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>8. How We Share Information</h2>
        <p style={pStyle}>We do not sell your personal information. We share information only as necessary to operate the service. Our processors include:</p>
        <ul style={ulStyle}>
          <li style={liStyle}>Amazon Cognito — authentication</li>
          <li style={liStyle}>Stripe — subscription billing and payment processing</li>
          <li style={liStyle}>OpenAI — speech-to-text, AI interviewer, text-to-speech</li>
          <li style={liStyle}>LiveKit — real-time voice/WebRTC infrastructure</li>
          <li style={liStyle}>AWS (DynamoDB, S3, CloudWatch, SES) — storage, logs, transactional emails</li>
          <li style={liStyle}>MongoDB Atlas — problem bank storage</li>
        </ul>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>9. Data Retention</h2>
        <ul style={ulStyle}>
          <li style={liStyle}>Active account data is retained while your account remains open</li>
          <li style={liStyle}>After account deletion, session data is purged within 90 days</li>
          <li style={liStyle}>Billing records may be retained for legal/tax compliance</li>
          <li style={liStyle}>Raw audio is not retained after live processing</li>
        </ul>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>10. Your Rights and Choices</h2>
        <p style={pStyle}>Depending on your jurisdiction, you may:</p>
        <ul style={ulStyle}>
          <li style={liStyle}>Access, correct, or delete your personal information</li>
          <li style={liStyle}>Request data export or portability</li>
          <li style={liStyle}>Object to or restrict certain processing</li>
          <li style={liStyle}>Withdraw consent where processing is based on consent</li>
          <li style={liStyle}>Manage or cancel your subscription at any time</li>
        </ul>
        <p style={pStyle}>Contact <a href="mailto:admin.techroundai@gmail.com" style={linkStyle}>admin.techroundai@gmail.com</a> to exercise these rights.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>11. California Privacy Rights</h2>
        <p style={pStyle}>California residents have rights under CCPA/CPRA including the right to know, access, delete, and correct personal information. We do not sell personal information or share it for cross-context behavioral advertising.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>12. International Users</h2>
        <p style={pStyle}>Intervue AI is based in the United States. If you access the service from outside the US, your information may be transferred to jurisdictions with different data protection standards.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>13. Security</h2>
        <p style={pStyle}>We use reasonable administrative, technical, and organizational safeguards including access controls, encryption in transit, managed authentication, and restricted production access. No method of transmission or storage is completely secure.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>14. Email Communications</h2>
        <p style={pStyle}>We send transactional emails related to account access, billing, receipts, and service notices in accordance with CAN-SPAM and applicable law.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>15. Changes to This Policy</h2>
        <p style={pStyle}>We may update this Privacy Policy from time to time. Material changes will be posted here with a revised "Last Updated" date.</p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}>16. Contact</h2>
        <p style={pStyle}>Questions or privacy requests: <a href="mailto:admin.techroundai@gmail.com" style={linkStyle}>admin.techroundai@gmail.com</a></p>
      </div>
    </main>
  );
}
