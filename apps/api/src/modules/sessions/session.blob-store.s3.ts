import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import type { SessionBlobStore } from "./session.blob-store.js";
import { env } from "../../lib/env.js";

const s3 = new S3Client({ region: env.AWS_REGION });

export const s3SessionBlobStore: SessionBlobStore = {
  async put(key, data) {
    await s3.send(new PutObjectCommand({
      Bucket: env.SESSION_BUCKET_NAME,
      Key: key,
      Body: data,
      ContentType: "application/json",
    }));
  },

  async get(key) {
    try {
      const res = await s3.send(new GetObjectCommand({
        Bucket: env.SESSION_BUCKET_NAME,
        Key: key,
      }));
      return (await res.Body?.transformToString()) ?? null;
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "NoSuchKey") return null;
      throw err;
    }
  },
};
