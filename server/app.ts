import express, { type Express } from "express";
import path from "path";
import { registerRoutes } from "./routes";
import { bootstrapV1Runtime, ensureV1Schema } from "./bootstrap";
import { registerRfc3161AnchorJobs } from "./cron/rfc3161Anchor";
import { registerBitcoinAnchoringJobs } from "./cron/bitcoinAnchoringJobs";
import { registerWebhookRetryJobs } from "./lib/webhookDelivery";
import { isConsolePath, isServerRenderedPath, trailingSlashSsrRedirect } from "./lib/publicPaths";
import { securityHeaderRecord } from "./lib/securityHeaders";
import { logger } from "./logger";

export async function createApp(
  options: { staticAssets?: boolean; scheduleJobs?: boolean; bootstrap?: boolean } = {},
): Promise<Express> {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use((req, res, next) => {
    const forwarded = String(req.headers["x-forwarded-proto"] || "")
      .split(",")[0]
      .trim();
    const https = req.secure || forwarded === "https";
    const headers = securityHeaderRecord({
      https,
      development: process.env.NODE_ENV !== "production",
    });
    for (const [name, value] of Object.entries(headers)) {
      res.setHeader(name, value);
    }
    next();
  });
  app.use((req, res, next) => {
    const host = String(req.headers.host || "").split(":")[0].toLowerCase();
    if (host === "www.halogate.io") {
      return res.redirect(301, `https://halogate.io${req.originalUrl}`);
    }
    const slashless = trailingSlashSsrRedirect(req.path);
    if (slashless) {
      const search = req.originalUrl.includes("?") ? req.originalUrl.slice(req.originalUrl.indexOf("?")) : "";
      return res.redirect(301, `${slashless}${search}`);
    }
    if (isConsolePath(req.path)) {
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
    }
    next();
  });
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
        if (isServerRenderedPath(req.path)) {
          return next();
        }
        res.sendFile(path.join(publicDir, "index.html"));
      });
    }
  }

  if (options.bootstrap !== false) {
    await ensureV1Schema().catch((err) => {
      logger.error("[bootstrap] schema setup failed", err instanceof Error ? err.message : err);
    });
    await bootstrapV1Runtime().catch((err) => {
      logger.error("[bootstrap] runtime setup failed", err instanceof Error ? err.message : err);
    });
  }

  if (options.scheduleJobs !== false) {
    registerRfc3161AnchorJobs();
    registerBitcoinAnchoringJobs();
    registerWebhookRetryJobs();
  }

  return app;
}
