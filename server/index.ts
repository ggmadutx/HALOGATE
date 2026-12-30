import { createServer } from "http";
import { createApp } from "./app";
import { logger } from "./logger";

async function main() {
  const app = await createApp();
  const port = Number(process.env.PORT || 5000);
  const server = createServer(app);
  server.listen(port, () => {
    logger.info(`Halogate V1 listening on ${port}`);
  });
}

main().catch((err) => {
  logger.error("Failed to start Halogate V1", err instanceof Error ? err.message : err);
  process.exit(1);
});
