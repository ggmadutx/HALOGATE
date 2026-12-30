import express from "express";
import { createServer } from "http";
import path from "path";
import { registerRoutes } from "./routes";
import { ensureV1Schema } from "./bootstrap";
import { registerRfc3161AnchorJobs } from "./cron/rfc3161Anchor";
import { registerBitcoinAnchoringJobs } from "./cron/bitcoinAnchoringJobs";
import { registerWebhookRetryJobs } from "./lib/webhookDelivery";
import { logger } from "./logger";

async function main() {
  const app = express();
  app.use("/api/v1/billing/webhook", express.raw({ type: "application/json" }));
  app.use(express.json({ limit: "2mb" }));

  await registerRoutes(app);

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const publicDir = path.resolve(process.cwd(), "dist/public");
    app.use(express.static(publicDir));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api/")) return next();
      res.sendFile(path.join(publicDir, "index.html"));
    });
  }

  await ensureV1Schema().catch((err) => {
    logger.error("[bootstrap] schema setup failed", err instanceof Error ? err.message : err);
  });
  registerRfc3161AnchorJobs();
  registerBitcoinAnchoringJobs();
  registerWebhookRetryJobs();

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
