import "dotenv/config";
import { createApp } from "./app.js";
import { env } from "./lib/env.js";
import { logger } from "./lib/logger.js";
import { closeMongo } from "./lib/mongo.js";

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info(`API running`, { port: env.PORT, nodeEnv: env.NODE_ENV });
});

function shutdown() {
  server.close(() => {
    closeMongo().then(() => process.exit(0));
  });
  setTimeout(() => process.exit(1), 5000);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
