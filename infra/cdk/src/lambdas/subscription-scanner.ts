/**
 * Daily subscription scanner (scheduled via EventBridge).
 * Scans for subscriptions due for action today and enqueues them:
 *  - PENDING subs whose startDate has arrived → transition queue (plan changes)
 *  - ACTIVE/PAST_DUE subs whose nextBillingDate has arrived → billing queue (charge)
 */
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";
import type { ScanCommandInput } from "@aws-sdk/lib-dynamodb";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const sqs = new SQSClient({});

const TABLE = process.env.SUBSCRIPTIONS_TABLE_NAME!;
const TRANSITION_QUEUE_URL = process.env.TRANSITION_QUEUE_URL!;
const BILLING_QUEUE_URL = process.env.BILLING_QUEUE_URL!;

async function scanAndEnqueue(status: string, dateField: string, beforeOrEqual: string, queueUrl: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let exclusiveStartKey: Record<string, any> | undefined;

  while (true) {
    const params: ScanCommandInput = {
      TableName: TABLE,
      FilterExpression: "sk = :status AND #df <= :date",
      ExpressionAttributeNames: { "#df": dateField },
      ExpressionAttributeValues: { ":status": status, ":date": beforeOrEqual },
    };
    if (exclusiveStartKey) params.ExclusiveStartKey = exclusiveStartKey;

    const result = await ddb.send(new ScanCommand(params));

    for (const item of result.Items ?? []) {
      await sqs.send(new SendMessageCommand({
        QueueUrl: queueUrl,
        MessageBody: JSON.stringify({ userId: item.userId }),
      }));
    }

    if (!result.LastEvaluatedKey) break;
    exclusiveStartKey = result.LastEvaluatedKey;
  }
}

export async function handler() {
  const today = new Date().toISOString().split("T")[0]!;

  await scanAndEnqueue("PENDING", "startDate", today, TRANSITION_QUEUE_URL);
  await scanAndEnqueue("ACTIVE", "nextBillingDate", today, BILLING_QUEUE_URL);
  await scanAndEnqueue("PAST_DUE", "nextBillingDate", today, BILLING_QUEUE_URL);
}
