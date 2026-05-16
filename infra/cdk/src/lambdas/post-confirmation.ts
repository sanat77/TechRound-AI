/**
 * Cognito Post-Confirmation trigger.
 * Creates a user profile record in DynamoDB when a new user confirms their account.
 */
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import type { PostConfirmationTriggerEvent } from "aws-lambda";

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.USERS_TABLE_NAME!;

export async function handler(event: PostConfirmationTriggerEvent) {
  const { email, name } = event.request.userAttributes;
  const cognitoSub = event.userName;
  const now = new Date().toISOString();

  await client.send(new PutCommand({
    TableName: TABLE,
    Item: {
      pk: `Pk#${email}`,
      sk: "Sk#PROFILE",
      email,
      name: name || email,
      cognitoSub,
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
  }));

  return event;
}
