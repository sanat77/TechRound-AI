/**
 * Billing processor (SQS consumer).
 * Charges the user for their subscription renewal via the API. On success,
 * advances billing dates by one period. On failure, marks the subscription
 * PAST_DUE and retries up to 3 times before cancelling and falling back to FREE.
 */
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { SecretsManagerClient, GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";
import type { SQSEvent } from "aws-lambda";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const sm = new SecretsManagerClient({});
const TABLE = process.env.SUBSCRIPTIONS_TABLE_NAME!;
const API_BASE_URL = process.env.API_BASE_URL!;
const COGNITO_TOKEN_URL = process.env.COGNITO_TOKEN_URL!;
const SECRET_NAME = process.env.LAMBDA_CREDENTIALS_SECRET_NAME!;
const MAX_RETRIES = 3;

interface Credentials { clientId: string; clientSecret: string }
let credentials: Credentials | null = null;
let token: { value: string; expiresAt: number } | null = null;

async function getCredentials(): Promise<Credentials> {
  if (credentials) return credentials;
  const result = await sm.send(new GetSecretValueCommand({ SecretId: SECRET_NAME }));
  credentials = JSON.parse(result.SecretString!) as Credentials;
  return credentials;
}

async function getToken(): Promise<string> {
  if (token && Date.now() < token.expiresAt) return token.value;
  const { clientId, clientSecret } = await getCredentials();
  const response = await fetch(COGNITO_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
  });
  if (!response.ok) throw new Error(`Token request failed: ${response.status}`);
  const data = await response.json() as { access_token: string; expires_in: number };
  token = { value: data.access_token, expiresAt: Date.now() + (data.expires_in - 60) * 1000 };
  return token.value;
}

async function chargeViaApi(userId: string): Promise<boolean> {
  const accessToken = await getToken();
  const response = await fetch(`${API_BASE_URL}/api/v1/subscriptions/renew`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "x-user-id": userId,
    },
  });
  return response.ok;
}

function pk(userId: string) { return `Pk#${userId}`; }

function computeNextDates(startDate: string, frequency: string): { startDate: string; endDate: string; nextBillingDate: string } {
  const start = new Date(startDate);
  const end = new Date(start);
  const next = new Date(start);

  switch (frequency) {
    case "MONTHLY":
      end.setMonth(end.getMonth() + 1);
      end.setDate(end.getDate() - 1);
      next.setMonth(next.getMonth() + 1);
      break;
    case "ANNUAL":
      end.setFullYear(end.getFullYear() + 1);
      end.setDate(end.getDate() - 1);
      next.setFullYear(next.getFullYear() + 1);
      break;
  }

  return {
    startDate: start.toISOString().split("T")[0]!,
    endDate: end.toISOString().split("T")[0]!,
    nextBillingDate: next.toISOString().split("T")[0]!,
  };
}

export async function handler(event: SQSEvent) {
  for (const record of event.Records) {
    const { userId } = JSON.parse(record.body) as { userId: string };

    const result = await ddb.send(new GetCommand({
      TableName: TABLE, Key: { pk: pk(userId), sk: "ACTIVE" },
    }));
    const sub = result.Item;
    if (!sub) continue;

    // TODO: Stripe — charge sub.paymentMethodId for TIER_PRICES[sub.tier][sub.billingFrequency]
    const paymentSucceeded = await chargeViaApi(userId);

    if (paymentSucceeded) {
      // Renew: advance dates by one period
      const newDates = computeNextDates(sub.nextBillingDate, sub.billingFrequency);
      await ddb.send(new UpdateCommand({
        TableName: TABLE,
        Key: { pk: pk(userId), sk: "ACTIVE" },
        UpdateExpression: "SET startDate = :s, endDate = :e, nextBillingDate = :n, retryCount = :zero, #st = :active",
        ExpressionAttributeNames: { "#st": "status" },
        ExpressionAttributeValues: {
          ":s": newDates.startDate,
          ":e": newDates.endDate,
          ":n": newDates.nextBillingDate,
          ":zero": 0,
          ":active": "ACTIVE",
        },
      }));
    } else {
      const retryCount = (sub.retryCount ?? 0) + 1;

      if (retryCount >= MAX_RETRIES) {
        // Cancel and fall back to FREE
        await ddb.send(new DeleteCommand({
          TableName: TABLE, Key: { pk: pk(userId), sk: "ACTIVE" },
        }));
        await ddb.send(new PutCommand({
          TableName: TABLE,
          Item: {
            ...sub,
            sk: `CANCELLED#${sub.startDate}`,
            status: "CANCELLED",
            cancelledAt: new Date().toISOString().split("T")[0]!,
          },
        }));
        // Create FREE subscription
        const today = new Date().toISOString().split("T")[0]!;
        await ddb.send(new PutCommand({
          TableName: TABLE,
          Item: {
            pk: pk(userId), sk: "ACTIVE",
            userId, email: sub.email, tier: "FREE",
            status: "ACTIVE", billingFrequency: "MONTHLY",
            startDate: today, endDate: "9999-12-31", nextBillingDate: "9999-12-31",
          },
        }));
      } else {
        // Mark PAST_DUE, increment retry
        await ddb.send(new UpdateCommand({
          TableName: TABLE,
          Key: { pk: pk(userId), sk: "ACTIVE" },
          UpdateExpression: "SET #st = :pastDue, retryCount = :rc",
          ExpressionAttributeNames: { "#st": "status" },
          ExpressionAttributeValues: { ":pastDue": "PAST_DUE", ":rc": retryCount },
        }));
      }
    }
  }
}
