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
  const isReplit = !!(process.env.REPL_ID || process.env.REPLIT_DOMAINS);
  
  // Build HMR config based on environment
  let hmrConfig: any;
  if (isReplit) {
    // Attach Vite's HMR ws to the existing HTTP server (port 5000) so
    // the upgrade flows through the same proxy as regular HTTP. Tell the
    // browser to connect via the public HTTPS proxy on 443. No custom
    // host/path — Vite handles host-header checks itself when the ws is
    // bound to the server we pass in.
    console.log("[Vite] HMR attached to HTTP server, browser via wss:443");
    hmrConfig = {
      server,
      clientPort: 443,
      protocol: "wss" as const,
    };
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
