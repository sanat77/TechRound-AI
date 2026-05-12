import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, UpdateCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { env } from "../../lib/env.js";

const client = DynamoDBDocumentClient.from(new DynamoDBClient({ region: env.AWS_REGION }));
const TABLE = env.USERS_TABLE_NAME;

function pk(email: string) { return `Pk#${email}`; }
const SK = "Sk#PROFILE";

export interface UserRecord {
  email: string;
  name: string;
  cognitoSub: string;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
  stripeCustomerId?: string;
  defaultPaymentMethodId?: string;
}

export const userRepository = {
  async findByEmail(email: string): Promise<UserRecord | undefined> {
    const result = await client.send(
      new GetCommand({ TableName: TABLE, Key: { pk: pk(email), sk: SK } })
    );
    if (!result.Item) return undefined;
    const { pk: _pk, sk: _sk, ...user } = result.Item;
    return user as UserRecord;
  },

  async findByCognitoSub(cognitoSub: string): Promise<UserRecord | undefined> {
    if (!cognitoSub) return undefined;
    const result = await client.send(new QueryCommand({
      TableName: TABLE,
      IndexName: "cognitoSub-index",
      KeyConditionExpression: "cognitoSub = :sub",
      ExpressionAttributeValues: { ":sub": cognitoSub },
      Limit: 1,
    }));
    const item = result.Items?.[0];
    if (!item) return undefined;
    return item as UserRecord;
  },

  async create(user: UserRecord): Promise<void> {
    await client.send(new PutCommand({
      TableName: TABLE,
      Item: { pk: pk(user.email), sk: SK, ...user },
    }));
  },

  async setStripeCustomerId(email: string, stripeCustomerId: string): Promise<void> {
    await client.send(new UpdateCommand({
      TableName: TABLE,
      Key: { pk: pk(email), sk: SK },
      UpdateExpression: "SET stripeCustomerId = :id",
      ExpressionAttributeValues: { ":id": stripeCustomerId },
    }));
  },

  async setDefaultPaymentMethod(email: string, paymentMethodId: string): Promise<void> {
    await client.send(new UpdateCommand({
      TableName: TABLE,
      Key: { pk: pk(email), sk: SK },
      UpdateExpression: "SET defaultPaymentMethodId = :id",
      ExpressionAttributeValues: { ":id": paymentMethodId },
    }));
  },

  async updateName(email: string, name: string): Promise<void> {
    await client.send(new UpdateCommand({
      TableName: TABLE,
      Key: { pk: pk(email), sk: SK },
      UpdateExpression: "SET #n = :name, updatedAt = :now",
      ExpressionAttributeNames: { "#n": "name" },
      ExpressionAttributeValues: { ":name": name, ":now": new Date().toISOString() },
    }));
  },

  async deleteByUserId(userId: string): Promise<void> {
    const user = await this.findByCognitoSub(userId);
    if (!user) return;
    await client.send(new DeleteCommand({
      TableName: TABLE,
      Key: { pk: pk(user.email), sk: SK },
    }));
  },
};
