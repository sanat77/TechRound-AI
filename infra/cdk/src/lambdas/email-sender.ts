/**
 * Email sender (SQS consumer).
 * Receives { template, params } messages from the queue, resolves the
 * template into subject/html, and sends via Gmail SMTP using nodemailer.
 */
import { SecretsManagerClient, GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";
import * as nodemailer from "nodemailer";
import type { SQSEvent } from "aws-lambda";
import { EmailTemplate, welcomeEmail, adminNewSubscriptionEmail } from "./email-templates/index.js";

const sm = new SecretsManagerClient({});
const SECRET_NAME = process.env.SMTP_SECRET_NAME!;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL!;

interface SmtpCreds { user: string; pass: string }
let creds: SmtpCreds | null = null;

async function getSmtpCreds(): Promise<SmtpCreds> {
  if (creds) return creds;
  const result = await sm.send(new GetSecretValueCommand({ SecretId: SECRET_NAME }));
  creds = JSON.parse(result.SecretString!) as SmtpCreds;
  return creds;
}

async function sendEmail(to: string, subject: string, html: string) {
  const { user, pass } = await getSmtpCreds();
  const transport = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });
  await transport.sendMail({ from: `"Intervue AI" <${user}>`, to, subject, html });
}

const TEMPLATE_MAP: Record<EmailTemplate, (params: Record<string, any>) => { to: string; subject: string; html: string }> = {
  [EmailTemplate.WELCOME]: (params) => {
    const { subject, html } = welcomeEmail(params as any);
    return { to: params.email, subject, html };
  },
  [EmailTemplate.ADMIN_NEW_SUBSCRIPTION]: (params) => {
    const { subject, html } = adminNewSubscriptionEmail(params as any);
    return { to: ADMIN_EMAIL, subject, html };
  },
};

export async function handler(event: SQSEvent) {
  for (const record of event.Records) {
    try {
      const { template, params } = JSON.parse(record.body) as { template: EmailTemplate; params: Record<string, any> };
      const resolver = TEMPLATE_MAP[template];
      if (!resolver) throw new Error(`Unknown email template: ${template}`);
      const { to, subject, html } = resolver(params);
      await sendEmail(to, subject, html);
    } catch (err) {
      console.error(`Failed to process email record ${record.messageId}:`, err);
      throw err;
    }
  }
}
