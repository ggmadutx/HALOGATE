import express, { type Express } from "express";
import path from "path";
import { registerRoutes } from "./routes";
import { ensureV1Schema } from "./bootstrap";
import { registerRfc3161AnchorJobs } from "./cron/rfc3161Anchor";
import { registerBitcoinAnchoringJobs } from "./cron/bitcoinAnchoringJobs";
import { registerWebhookRetryJobs } from "./lib/webhookDelivery";
import { logger } from "./logger";

export async function createApp(options: { staticAssets?: boolean; scheduleJobs?: boolean } = {}): Promise<Express> {
  const app = express();
  app.set("trust proxy", 1);
  app.use("/api/v1/billing/webhook", express.raw({ type: "application/json" }));
  app.use(express.json({ limit: "2mb" }));

  await registerRoutes(app);

  if (options.staticAssets !== false) {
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
        if (
          req.path.startsWith("/api/") ||
          req.path.startsWith("/mcp") ||
          req.path === "/blog" ||
          req.path.startsWith("/blog/") ||
          req.path === "/insights" ||
          req.path.startsWith("/insights/") ||
          req.path === "/sitemap.xml" ||
          req.path === "/robots.txt" ||
          req.path.startsWith("/sdk/")
        ) {
          return next();
        }
        res.sendFile(path.join(publicDir, "index.html"));
      });
    }
  }

  await ensureV1Schema().catch((err) => {
    logger.error("[bootstrap] schema setup failed", err instanceof Error ? err.message : err);
  });

  if (options.scheduleJobs !== false) {
    registerRfc3161AnchorJobs();
    registerBitcoinAnchoringJobs();
    registerWebhookRetryJobs();
  }

  return app;
}
