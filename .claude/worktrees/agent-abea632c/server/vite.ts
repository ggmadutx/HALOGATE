import { type Express } from "express";
import { createServer as createViteServer, createLogger } from "vite";
import { type Server } from "http";
import viteConfig from "../vite.config";
import fs from "fs";
import path from "path";
import { nanoid } from "nanoid";

const viteLogger = createLogger();

export async function setupVite(server: Server, app: Express) {
  // In Replit, HMR must use the public domain (not localhost) and WSS protocol
  const isReplit = !!process.env.REPL_ID;
  
  // Build HMR config based on environment
  let hmrConfig: any;
  if (isReplit) {
    // In Replit, get the primary domain from REPL_DOMAINS
    const replDomains = process.env.REPL_DOMAINS;
    
    if (replDomains) {
      // REPL_DOMAINS is a comma-separated list, use the first one
      const domain = replDomains.split(",")[0].trim();
      console.log(`[Vite] Using HMR domain: ${domain}`);
      hmrConfig = {
        host: domain,
        path: "/vite-hmr",
        protocol: "wss" as const,
        port: 443,
      };
    } else {
      // Fallback: Use WSS without explicit host (let browser auto-detect)
      console.log("[Vite] REPL_DOMAINS not available, using auto-detected HMR");
      hmrConfig = {
        path: "/vite-hmr",
        protocol: "wss" as const,
      };
    }
  } else {
    // Local development
    hmrConfig = { server, path: "/vite-hmr" };
  }

  const serverOptions = {
    middlewareMode: true,
    hmr: hmrConfig,
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      },
    },
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  console.log("[Vite] Middleware registered, ready to serve");

  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html",
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`,
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}
