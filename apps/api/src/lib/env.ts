function requireEnv(name: string): string {
  const val = process.env[name];
  if (!val) throw new Error(`Missing required env var: ${name}`);
  return val;
}

function optional(name: string, fallback = ""): string {
  return process.env[name] ?? fallback;
}

export const env = {
  NODE_ENV: optional("NODE_ENV", "development"),
  PORT: parseInt(optional("PORT", "3001"), 10),
  WEB_ORIGIN: optional("WEB_ORIGIN", "http://localhost:5173"),
  AWS_REGION: optional("AWS_REGION", "us-east-1"),
  SESSIONS_TABLE_NAME: requireEnv("SESSIONS_TABLE_NAME"),
  USERS_TABLE_NAME: requireEnv("USERS_TABLE_NAME"),
  SUBSCRIPTIONS_TABLE_NAME: requireEnv("SUBSCRIPTIONS_TABLE_NAME"),
  COGNITO_USER_POOL_ID: requireEnv("COGNITO_USER_POOL_ID"),
  COGNITO_CLIENT_ID: requireEnv("COGNITO_CLIENT_ID"),
  COGNITO_REGION: optional("COGNITO_REGION", "us-east-1"),
  LIVEKIT_API_KEY: requireEnv("LIVEKIT_API_KEY"),
  LIVEKIT_API_SECRET: requireEnv("LIVEKIT_API_SECRET"),
  LIVEKIT_URL: requireEnv("LIVEKIT_URL"),
  MONGO_URI: requireEnv("MONGO_URI"),
  SESSION_BUCKET_NAME: requireEnv("SESSION_BUCKET_NAME"),
  STRIPE_SECRET_KEY: requireEnv("STRIPE_SECRET_KEY"),
  EMAIL_QUEUE_URL: requireEnv("EMAIL_QUEUE_URL"),
} as const;
