/**
 * Blob storage port for session artifacts (conversation history, etc).
 * Implementation can be S3, local filesystem, etc.
 */
export interface SessionBlobStore {
  put(key: string, data: string): Promise<void>;
  get(key: string): Promise<string | null>;
}
