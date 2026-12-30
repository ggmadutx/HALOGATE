import { httpServerHandler } from "cloudflare:node";
import { bindCloudflareEnv, type CloudflareBindings } from "../server/lib/cloudflareRuntime";
import { createApp } from "../server/app";
import { ensureV1Schema } from "../server/bootstrap";
import { anchorUnanchoredReceipts } from "../server/cron/rfc3161Anchor";
import { anchorBitcoinReceipts } from "../server/cron/bitcoinAnchoringJobs";
import { processWebhookRetries } from "../server/lib/webhookDelivery";
import { logger } from "../server/logger";

let ready: Promise<void> | null = null;

async function boot(env: CloudflareBindings, requestUrl?: string): Promise<void> {
  bindCloudflareEnv(env);
  if (!process.env.APP_URL && requestUrl) {
    process.env.APP_URL = new URL(requestUrl).origin;
  }
  if (!ready) {
    ready = (async () => {
      if (!process.env.SESSION_SECRET) {
        throw new Error("SESSION_SECRET is required on Cloudflare");
      }
      const app = await createApp({ staticAssets: false, scheduleJobs: false });
      app.listen(3000);
      await ensureV1Schema();
    })();
  }
  await ready;
}

const handler = httpServerHandler({ port: 3000 });

export default {
  async fetch(request: Request, env: CloudflareBindings, ctx: ExecutionContext): Promise<Response> {
    await boot(env, request.url);
    const url = new URL(request.url);
    const workerFirst =
      url.pathname.startsWith("/api/") ||
      url.pathname === "/mcp" ||
      url.pathname.startsWith("/mcp/") ||
      url.pathname === "/blog" ||
      url.pathname.startsWith("/blog/") ||
      url.pathname === "/insights" ||
      url.pathname.startsWith("/insights/") ||
      url.pathname === "/sitemap.xml" ||
      url.pathname === "/robots.txt";
    if (!workerFirst && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return handler.fetch(request, env, ctx);
  },

  async scheduled(_controller: ScheduledController, env: CloudflareBindings): Promise<void> {
    await boot(env);
    try {
      await anchorUnanchoredReceipts();
    } catch (err) {
      logger.error("[rfc3161] scheduled anchor failed", err instanceof Error ? err.message : err);
    }
    try {
      await anchorBitcoinReceipts();
    } catch (err) {
      logger.warn("[bitcoin] scheduled queue failed", err instanceof Error ? err.message : err);
    }
    try {
      await processWebhookRetries();
    } catch (err) {
      logger.warn("[webhook] scheduled retry failed", err instanceof Error ? err.message : err);
    }
  },
};
