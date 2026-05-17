interface WelcomeEmailParams {
  name: string;
  tier: string;
  billingFrequency?: string;
  nextBillingDate?: string;
}

export function welcomeEmail({ name, tier, billingFrequency, nextBillingDate }: WelcomeEmailParams) {
  const isPaid = tier !== "FREE";
  const planLabel = tier === "PREMIUM" ? "Premium" : tier === "BASIC" ? "Basic" : "Free";
  const freqLabel = billingFrequency === "ANNUAL" ? "annual" : "monthly";

  const billingLine = isPaid && nextBillingDate
    ? `<p style="color: #444; line-height: 1.6;">Your <strong>${planLabel}</strong> plan (${freqLabel}) is active. Next billing date: <strong>${nextBillingDate}</strong>.</p>`
    : `<p style="color: #444; line-height: 1.6;">Your free plan includes 2 mock interviews. No credit card required.</p>`;

  return {
    subject: "Welcome to Intervue AI",
    html: `
      <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 32px;">
        <h2 style="margin-bottom: 16px;">Welcome to Intervue AI, ${name}!</h2>
        <p style="color: #444; line-height: 1.6;">You're all set to start practicing. Our AI interviewer is available 24/7 — pick a difficulty, start a session, and get real feedback on your performance.</p>
        ${billingLine}
        <a href="https://useintervue.app/app/dashboard" style="display: inline-block; margin-top: 16px; padding: 12px 24px; background: #3b82f6; color: #fff; text-decoration: none; border-radius: 6px; font-weight: 500;">Start Practicing</a>
        <p style="color: #444; line-height: 1.6; margin-top: 24px;">If you have any questions or run into issues, reach out to us at <a href="mailto:admin.techroundai@gmail.com" style="color: #3b82f6;">admin.techroundai@gmail.com</a>. We respond within 24 hours.</p>
        <p style="color: #999; font-size: 13px; margin-top: 32px;">— The Intervue AI Team</p>
      </div>
    `,
  };
}
