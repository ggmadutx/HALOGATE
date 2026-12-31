import type { Express } from "express";
import receiptsRouter from "./routes/receipts";
import consoleRouter from "./routes/console";
import billingRouter from "./routes/billing";
import sidecarRouter from "./routes/sidecar";
import mcpRouter from "./routes/mcp";
import seoRouter from "./routes/seo";
import { mcpRateLimit, sidecarRateLimit } from "./lib/rateLimit";
import { checkServiceHealth } from "./lib/serviceHealth";

export async function registerRoutes(app: Express) {
  app.get("/api/health", async (_req, res) => {
    const health = await checkServiceHealth();
    res.json(health);
  });
  app.use("/api/v1/receipts", sidecarRateLimit, receiptsRouter);
  app.use("/api/v1/console", consoleRouter);
  app.use("/api/v1/billing", billingRouter);
  app.use("/api/v1/sidecar", sidecarRateLimit, sidecarRouter);
  app.use("/mcp", mcpRateLimit, mcpRouter);
  app.use("/api/v1/mcp", mcpRateLimit, mcpRouter);
  app.use(seoRouter);
}
