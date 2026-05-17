interface AdminNewSignupParams {
  name: string;
  email: string;
  userId: string;
  tier: string;
  billingFrequency?: string;
  nextBillingDate?: string;
}

export function adminNewSubscriptionEmail({ name, email, userId, tier, billingFrequency, nextBillingDate }: AdminNewSignupParams) {
  const planLabel = tier === "PREMIUM" ? "Premium" : tier === "BASIC" ? "Basic" : "Free";
  const freqLabel = billingFrequency === "ANNUAL" ? "Annual" : "Monthly";
  const isPaid = tier !== "FREE";

  return {
    subject: `New signup: ${name} (${planLabel})`,
    html: `
      <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 32px;">
        <h2 style="margin-bottom: 16px;">New Subscription</h2>
        <table style="color: #444; font-size: 14px; line-height: 2;">
          <tr><td style="padding-right: 16px; font-weight: bold;">Name</td><td>${name}</td></tr>
          <tr><td style="padding-right: 16px; font-weight: bold;">Email</td><td>${email}</td></tr>
          <tr><td style="padding-right: 16px; font-weight: bold;">User ID</td><td>${userId}</td></tr>
          <tr><td style="padding-right: 16px; font-weight: bold;">Tier</td><td>${planLabel}</td></tr>
          ${isPaid ? `<tr><td style="padding-right: 16px; font-weight: bold;">Billing</td><td>${freqLabel}</td></tr>` : ""}
          ${isPaid && nextBillingDate ? `<tr><td style="padding-right: 16px; font-weight: bold;">Next Billing</td><td>${nextBillingDate}</td></tr>` : ""}
          <tr><td style="padding-right: 16px; font-weight: bold;">Signed Up</td><td>${new Date().toISOString()}</td></tr>
        </table>
      </div>
    `,
  };
}
