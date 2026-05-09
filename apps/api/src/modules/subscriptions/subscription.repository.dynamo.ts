import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  DeleteCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import type { Subscription } from "@techround/shared";
import type { SubscriptionRepository } from "./subscription.repository.js";
import { env } from "../../lib/env.js";

const client = DynamoDBDocumentClient.from(
  new DynamoDBClient({ region: env.AWS_REGION })
);

const TABLE = env.SUBSCRIPTIONS_TABLE_NAME;

function pk(userId: string) { return `Pk#${userId}`; }
const SK_ACTIVE = "ACTIVE";
function skCancelled(startDate: string) { return `CANCELLED#${startDate}`; }

export const dynamoSubscriptionRepository: SubscriptionRepository = {
  async getActive(userId) {
    const result = await client.send(
      new GetCommand({ TableName: TABLE, Key: { pk: pk(userId), sk: SK_ACTIVE } })
    );
    if (!result.Item) return undefined;
    const { pk: _pk, sk: _sk, ...sub } = result.Item;
    return sub as Subscription;
  },

  async create(subscription) {
    await client.send(new PutCommand({
      TableName: TABLE,
      Item: { pk: pk(subscription.userId), sk: SK_ACTIVE, ...subscription },
    }));
  },

  async cancel(userId, startDate, cancelledAt) {
    const active = await this.getActive(userId);
    if (!active) return;

    // Delete the ACTIVE item
    await client.send(new DeleteCommand({
      TableName: TABLE,
      Key: { pk: pk(userId), sk: SK_ACTIVE },
    }));

    // Write cancelled record
    await client.send(new PutCommand({
      TableName: TABLE,
      Item: {
        pk: pk(userId),
        sk: skCancelled(startDate),
        ...active,
        status: "CANCELLED",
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
    return (result.Items ?? []).map(({ pk: _pk, sk: _sk, ...rest }) => rest as Subscription);
  },
};
