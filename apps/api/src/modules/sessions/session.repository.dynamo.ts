import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  QueryCommand,
  UpdateCommand,
  DeleteCommand,
} from "@aws-sdk/lib-dynamodb";
import type { Session } from "@techround/shared";
import type { SessionRepository } from "./session.repository.js";
import { env } from "../../lib/env.js";

const client = DynamoDBDocumentClient.from(
  new DynamoDBClient({ region: env.AWS_REGION })
);

const TABLE = env.SESSIONS_TABLE_NAME;

function pk(userId: string) { return `Pk#${userId}`; }
function sk(sessionId: string) { return `Sk#${sessionId}`; }

export const dynamoSessionRepository: SessionRepository = {
  async create(session) {
    await client.send(new PutCommand({
      TableName: TABLE,
      Item: { pk: pk(session.userId), sk: sk(session.id), ...session },
    }));
    return session;
  },

  async findById(userId, id) {
    const result = await client.send(
      new GetCommand({ TableName: TABLE, Key: { pk: pk(userId), sk: sk(id) } })
    );
    if (!result.Item) return undefined;
    const { pk: _pk, sk: _sk, ...session } = result.Item;
    return session as Session;
  },

  async findByUserId(userId, statusFilter) {
    const result = await client.send(
      new QueryCommand({
        TableName: TABLE,
        KeyConditionExpression: "pk = :pk",
        ExpressionAttributeValues: { ":pk": pk(userId) },
      })
    );
    let items = (result.Items ?? []).map(({ pk: _pk, sk: _sk, ...rest }) => rest as Session);
    if (statusFilter) items = items.filter((s) => s.status === statusFilter);
    return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async update(userId, id, patch) {
    const entries = Object.entries(patch).filter(([, v]) => v !== undefined);
    const setExpr = entries.map(([, ], i) => `#k${i} = :v${i}`).join(", ");
    const names = Object.fromEntries(entries.map(([k], i) => [`#k${i}`, k]));
    const values = Object.fromEntries(entries.map(([, v], i) => [`:v${i}`, v]));

    const result = await client.send(
      new UpdateCommand({
        TableName: TABLE,
        Key: { pk: pk(userId), sk: sk(id) },
        UpdateExpression: `SET ${setExpr}`,
        ExpressionAttributeNames: names,
        ExpressionAttributeValues: values,
        ReturnValues: "ALL_NEW",
      })
    );
    const { pk: _pk, sk: _sk, ...session } = result.Attributes!;
    return session as Session;
  },

  async deleteByUserId(userId: string): Promise<void> {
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
