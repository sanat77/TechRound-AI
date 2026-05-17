import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";
import { env } from "./env.js";

const sqs = new SQSClient({ region: env.AWS_REGION });

export enum EmailTemplate {
  WELCOME = "welcome",
  ADMIN_NEW_SUBSCRIPTION = "admin-new-subscription",
}

export async function sendEmail(template: EmailTemplate, params: Record<string, any>) {
  await sqs.send(new SendMessageCommand({
    QueueUrl: env.EMAIL_QUEUE_URL,
    MessageBody: JSON.stringify({ template, params }),
  }));
}
