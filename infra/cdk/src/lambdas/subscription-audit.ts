/**
 * Subscription audit logger (DynamoDB Streams consumer).
 * Writes an immutable audit trail entry for every change to the subscriptions
 * table — upgrades, downgrades, renewals, cancellations, payment failures, etc.
 * Entries have a 3-year TTL.
 */
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import type { DynamoDBStreamEvent, AttributeValue } from "aws-lambda";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.AUDIT_TABLE_NAME!;
const THREE_YEARS_SECONDS = 3 * 365 * 24 * 60 * 60;

type DDBImage = Record<string, AttributeValue> | undefined;

function extractString(image: DDBImage, key: string): string {
  const attr = image?.[key];
  if (!attr) return "";
  return attr.S ?? attr.N ?? "";
}

function deriveAction(eventName: string, oldImage: DDBImage, newImage: DDBImage): string {
  const tier = extractString(newImage, "tier") || extractString(oldImage, "tier");

  switch (eventName) {
    case "INSERT": {
      const sk = extractString(newImage, "sk");
      const status = extractString(newImage, "status");

      if (sk.startsWith("CANCELLED")) {
        const cancelledAt = extractString(newImage, "cancelledAt");
        const endDate = extractString(newImage, "endDate");
        return cancelledAt > endDate ? `EXPIRED_${tier}` : `ARCHIVED_${tier}`;
      }
      if (status === "PENDING") return `DOWNGRADE_SCHEDULED_TO_${tier}`;
      if (tier === "FREE") return `SIGNUP_FREE`;
      return `UPGRADE_ACTIVATED_${tier}`;
    }

    case "REMOVE": {
      const sk = extractString(oldImage, "sk");
      if (sk === "PENDING") return `DOWNGRADE_CANCELLED_${tier}`;
      return `ACTIVE_DELETED_${tier}`;
    }

    case "MODIFY": {
      const oldStatus = extractString(oldImage, "status");
      const newStatus = extractString(newImage, "status");

      if (newStatus === "PAST_DUE") return `PAYMENT_FAILED_${tier}`;
      if (oldStatus === "PAST_DUE" && newStatus === "ACTIVE") return `PAYMENT_RECOVERED_${tier}`;

      const oldTier = extractString(oldImage, "tier");
      const newTier = extractString(newImage, "tier");
      if (oldTier !== newTier) return `TIER_CHANGED_${oldTier}_TO_${newTier}`;

      const oldFreq = extractString(oldImage, "billingFrequency");
      const newFreq = extractString(newImage, "billingFrequency");
      if (oldFreq !== newFreq) return `FREQUENCY_CHANGED_${oldFreq}_TO_${newFreq}`;

      const oldStart = extractString(oldImage, "startDate");
      const newStart = extractString(newImage, "startDate");
      if (oldStart !== newStart) return `RENEWED_${tier}`;

      return `MODIFIED_${tier}`;
    }

    default:
      return "UNKNOWN";
  }
}

function computeChanges(oldImage: DDBImage, newImage: DDBImage): Record<string, { old: string; new: string }> | undefined {
  if (!oldImage || !newImage) return undefined;

  const changes: Record<string, { old: string; new: string }> = {};
  const keys = new Set([...Object.keys(oldImage), ...Object.keys(newImage)]);

  for (const key of keys) {
    if (key === "pk" || key === "sk") continue;
    const oldVal = extractString(oldImage, key);
    const newVal = extractString(newImage, key);
    if (oldVal !== newVal) {
      changes[key] = { old: oldVal, new: newVal };
    }
  }

  return Object.keys(changes).length > 0 ? changes : undefined;
}

export async function handler(event: DynamoDBStreamEvent): Promise<void> {
  for (const record of event.Records) {
    const eventName = record.eventName ?? "UNKNOWN";
    const oldImage = record.dynamodb?.OldImage as DDBImage;
    const newImage = record.dynamodb?.NewImage as DDBImage;

    const image = newImage ?? oldImage;
    const userId = extractString(image, "userId");
    if (!userId) continue;

    const timestamp = new Date().toISOString();

    await ddb.send(new PutCommand({
      TableName: TABLE,
      Item: {
        pk: `Pk#${userId}`,
        sk: timestamp,
        action: deriveAction(eventName, oldImage, newImage),
        eventType: eventName,
        ...(oldImage && { oldImage }),
        ...(newImage && { newImage }),
        ...(eventName === "MODIFY" && { changes: computeChanges(oldImage, newImage) }),
        ttl: Math.floor(Date.now() / 1000) + THREE_YEARS_SECONDS,
      },
    }));
  }
}
