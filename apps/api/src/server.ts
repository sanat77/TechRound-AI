import "dotenv/config";
import { createApp } from "./app.js";
import { env } from "./lib/env.js";
import { logger } from "./lib/logger.js";

const app = createApp();

app.listen(env.PORT, () => {
  logger.info(`API running`, { port: env.PORT, nodeEnv: env.NODE_ENV });
});
