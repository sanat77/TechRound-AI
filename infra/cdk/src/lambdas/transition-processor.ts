/**
 * Subscription transition processor (SQS consumer).
 * Promotes a PENDING subscription to ACTIVE and archives the previous ACTIVE
 * subscription as CANCELLED. Handles plan downgrades/changes that take effect
 * at the end of a billing period.
 */
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import type { SQSEvent } from "aws-lambda";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.SUBSCRIPTIONS_TABLE_NAME!;

function pk(userId: string) { return `Pk#${userId}`; }

export async function handler(event: SQSEvent) {
  for (const record of event.Records) {
    const { userId } = JSON.parse(record.body) as { userId: string };

    const pending = await ddb.send(new GetCommand({
      TableName: TABLE, Key: { pk: pk(userId), sk: "PENDING" },
    }));
    if (!pending.Item) continue;

    const active = await ddb.send(new GetCommand({
      TableName: TABLE, Key: { pk: pk(userId), sk: "ACTIVE" },
    }));

    // Cancel current active
    if (active.Item) {
      await ddb.send(new DeleteCommand({
        TableName: TABLE, Key: { pk: pk(userId), sk: "ACTIVE" },
      }));
      await ddb.send(new PutCommand({
        TableName: TABLE,
        Item: {
          ...active.Item,
          sk: `CANCELLED#${active.Item.startDate}`,
          status: "CANCELLED",
          cancelledAt: new Date().toISOString().split("T")[0]!,
        },
      }));
    }

    // Promote pending to active
    await ddb.send(new DeleteCommand({
      TableName: TABLE, Key: { pk: pk(userId), sk: "PENDING" },
    }));
    await ddb.send(new PutCommand({
      TableName: TABLE,
      Item: { ...pending.Item, sk: "ACTIVE", status: "ACTIVE" },
    }));
  }
}
