import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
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

  async create(user: UserRecord): Promise<void> {
    await client.send(new PutCommand({
      TableName: TABLE,
      Item: { pk: pk(user.email), sk: SK, ...user },
    }));
  },
};
