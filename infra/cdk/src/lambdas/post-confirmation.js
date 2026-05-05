const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.USERS_TABLE_NAME;

exports.handler = async (event) => {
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
};
