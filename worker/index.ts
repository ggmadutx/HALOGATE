import { httpServerHandler } from "cloudflare:node";
import { bindCloudflareEnv, type CloudflareBindings } from "../server/lib/cloudflareRuntime";
import { createApp } from "../server/app";
import { bootstrapV1Runtime, ensureV1Schema } from "../server/bootstrap";
import { anchorUnanchoredReceipts } from "../server/cron/rfc3161Anchor";
import { anchorBitcoinReceipts } from "../server/cron/bitcoinAnchoringJobs";
import { processWebhookRetries } from "../server/lib/webhookDelivery";
import { isConsolePath, isServerRenderedPath, trailingSlashSsrRedirect } from "../server/lib/publicPaths";
import { publicHttpsRedirect, withSecurityHeaders } from "../server/lib/securityHeaders";
import { logger } from "../server/logger";

let booted = false;
let booting = false;
let listening = false;
let bootGeneration = 0;
let bootStartedAt = 0;

async function waitForBoot(env: CloudflareBindings): Promise<void> {
  // Timers are a poor wait on Workers. Use D1 I/O owned by this request.
  if (env.DB) {
    await env.DB.prepare("SELECT 1").all();
    return;
  }
  await Promise.resolve();
}

async function boot(env: CloudflareBindings, requestUrl?: string): Promise<void> {
  bindCloudflareEnv(env);
  if (!process.env.APP_URL && requestUrl) {
    const url = new URL(requestUrl);
    const publicHost = url.hostname === "halogate.io" || url.hostname === "www.halogate.io";
    // Local Wrangler rewrites the route host, but keeps http. Production HTTP is redirected first.
    process.env.APP_URL = url.protocol === "http:" && publicHost ? "http://127.0.0.1:8787" : url.origin;
  }
  if (booted) return;

  // Workers cannot await a Promise created by an earlier request. Keep only
  // isolate flags across requests and boot inside the current request.
  while (!booted) {
    const stale = booting && Date.now() - bootStartedAt > 20_000;
    if (!booting || stale) {
      const generation = ++bootGeneration;
      booting = true;
      bootStartedAt = Date.now();
      try {
        if (!process.env.SESSION_SECRET) {
          throw new Error("SESSION_SECRET is required on Cloudflare");
        }
        if (!listening) {
          const app = await createApp({ staticAssets: false, scheduleJobs: false, bootstrap: false });
          app.listen(3000);
          listening = true;
        }
        await ensureV1Schema();
        await bootstrapV1Runtime({ warmWorkspaces: false });
        if (generation === bootGeneration) booted = true;
        return;
      } finally {
        if (generation === bootGeneration) booting = false;
      }
    }
    await waitForBoot(env);
  }
}

const handler = httpServerHandler({ port: 3000 });

function wantsHtml(request: Request): boolean {
  const accept = request.headers.get("accept") || "";
  if (accept.includes("text/html")) return true;
  const path = new URL(request.url).pathname;
  return !path.includes(".") || path.endsWith(".html");
}

function unavailable(request: Request): Response {
  const html = wantsHtml(request);
  return withSecurityHeaders(
    new Response(
      html
        ? "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"UTF-8\" /><title>Halogate unavailable</title></head><body><p>Halogate is unavailable</p></body></html>"
        : "Halogate is unavailable",
      {
        status: 503,
        headers: { "content-type": html ? "text/html; charset=utf-8" : "text/plain; charset=utf-8" },
      },
    ),
    request,
  );
}

export default {
  async fetch(request: Request, env: CloudflareBindings, ctx: ExecutionContext): Promise<Response> {
    const redirect = publicHttpsRedirect(request);
    if (redirect) return withSecurityHeaders(redirect, request);

    try {
      const url = new URL(request.url);
      const slashless = trailingSlashSsrRedirect(url.pathname);
      if (slashless) {
        url.pathname = slashless;
        return withSecurityHeaders(Response.redirect(url.toString(), 301), request);
      }
      if (!isServerRenderedPath(url.pathname) && env.ASSETS) {
        const asset = await env.ASSETS.fetch(request);
        if (!isConsolePath(url.pathname)) {
          return withSecurityHeaders(asset, request);
        }
        const headers = new Headers(asset.headers);
        headers.set("X-Robots-Tag", "noindex, nofollow");
        return withSecurityHeaders(
          new Response(asset.body, { status: asset.status, statusText: asset.statusText, headers }),
          request,
        );
      }
      await boot(env, request.url);
      return withSecurityHeaders(await handler.fetch(request, env, ctx), request);
    } catch (err) {
      logger.error("[worker] request failed", err instanceof Error ? err.message : err);
      return unavailable(request);
    }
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
