import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import type { SQSEvent } from "aws-lambda";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.SUBSCRIPTIONS_TABLE_NAME!;
const MAX_RETRIES = 3;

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
    const paymentSucceeded = true;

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
