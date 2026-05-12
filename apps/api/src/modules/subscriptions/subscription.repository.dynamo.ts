import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  DeleteCommand,
  QueryCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import type { ScanCommandInput } from "@aws-sdk/lib-dynamodb";
import type { Subscription } from "@techround/shared";
import { AccountTier, BillingFrequency, SubscriptionStatus } from "@techround/shared";
import type { SubscriptionRepository } from "./subscription.repository.js";
import { env } from "../../lib/env.js";

const client = DynamoDBDocumentClient.from(
  new DynamoDBClient({ region: env.AWS_REGION })
);

const TABLE = env.SUBSCRIPTIONS_TABLE_NAME;

function pk(userId: string) { return `Pk#${userId}`; }
const SK_ACTIVE = "ACTIVE";
const SK_PENDING = "PENDING";
function skCancelled(cancelledAt: string) { return `CANCELLED#${cancelledAt}`; }

function toSubscription(item: Record<string, unknown>): Subscription {
  return {
    userId: item.userId as string,
    email: item.email as string,
    tier: item.tier as AccountTier,
    status: item.status as SubscriptionStatus,
    billingFrequency: item.billingFrequency as BillingFrequency,
    startDate: item.startDate as string,
    endDate: item.endDate as string,
    nextBillingDate: item.nextBillingDate as string,
    ...(item.retryCount != null && { retryCount: item.retryCount as number }),
    ...(item.paymentMethodId != null && { paymentMethodId: item.paymentMethodId as string }),
    ...(item.cancelledAt != null && { cancelledAt: item.cancelledAt as string }),
  };
}

export const dynamoSubscriptionRepository: SubscriptionRepository = {
  async getActive(userId) {
    const result = await client.send(
      new GetCommand({ TableName: TABLE, Key: { pk: pk(userId), sk: SK_ACTIVE } })
    );
    return result.Item ? toSubscription(result.Item) : undefined;
  },

  async getPending(userId) {
    const result = await client.send(
      new GetCommand({ TableName: TABLE, Key: { pk: pk(userId), sk: SK_PENDING } })
    );
    return result.Item ? toSubscription(result.Item) : undefined;
  },

  async create(subscription) {
    await client.send(new PutCommand({
      TableName: TABLE,
      Item: { pk: pk(subscription.userId), sk: SK_ACTIVE, ...subscription },
    }));
  },

  async createPending(subscription) {
    await client.send(new PutCommand({
      TableName: TABLE,
      Item: { pk: pk(subscription.userId), sk: SK_PENDING, ...subscription },
    }));
  },

  async deletePending(userId) {
    await client.send(new DeleteCommand({
      TableName: TABLE,
      Key: { pk: pk(userId), sk: SK_PENDING },
    }));
  },

  async cancel(userId, startDate, cancelledAt) {
    const active = await this.getActive(userId);
    if (!active) return;

    await client.send(new DeleteCommand({
      TableName: TABLE,
      Key: { pk: pk(userId), sk: SK_ACTIVE },
    }));

    await client.send(new PutCommand({
      TableName: TABLE,
      Item: {
        pk: pk(userId),
        sk: skCancelled(cancelledAt),
        ...active,
        status: SubscriptionStatus.Cancelled,
        cancelledAt,
      },
    }));
  },

  async listAll(userId) {
    const result = await client.send(
      new QueryCommand({
        TableName: TABLE,
        KeyConditionExpression: "pk = :pk",
        ExpressionAttributeValues: { ":pk": pk(userId) },
      })
    );
    return (result.Items ?? []).map(toSubscription);
  },

  async scanByStatusAndDate(status: SubscriptionStatus, dateField, beforeOrEqual) {
    const items: Subscription[] = [];
    // DynamoDB LastEvaluatedKey is untyped in the AWS SDK v3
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

      const result = await client.send(new ScanCommand(params));
      items.push(...(result.Items ?? []).map(toSubscription));
      if (!result.LastEvaluatedKey) break;
      exclusiveStartKey = result.LastEvaluatedKey;
    }

    return items;
  },

  async deleteAllByUserId(userId: string): Promise<void> {
    const result = await client.send(
      new QueryCommand({
        TableName: TABLE,
        KeyConditionExpression: "pk = :pk",
        ExpressionAttributeValues: { ":pk": pk(userId) },
        ProjectionExpression: "pk, sk",
      })
    );
    for (const item of result.Items ?? []) {
      await client.send(new DeleteCommand({ TableName: TABLE, Key: { pk: item.pk, sk: item.sk } }));
    }
  },
};
