import express, { type Express } from "express";
import fs from "fs";
import path, { dirname } from "path";
import { fileURLToPath } from "url";
import { logger } from "./logger";

let __dirname = "";
try {
  const __filename = fileURLToPath(import.meta.url);
  __dirname = dirname(__filename);
} catch (e) {
  // In CommonJS, __dirname is already defined
}

export function serveStatic(app: Express) {
  logger.info("[Static] Initializing static file serving...");
  logger.info("[Static] process.cwd():", process.cwd());

  const possiblePaths = [
    path.resolve(__dirname, "public"),
    path.resolve(__dirname, "..", "public"),
    path.resolve(process.cwd(), "dist/public"),
    path.resolve(process.cwd(), "public"),
  ];

  let distPath: string | null = null;
  for (const tryPath of possiblePaths) {
    const indexPath = path.join(tryPath, "index.html");
    const exists = fs.existsSync(tryPath);
    const hasIndex = fs.existsSync(indexPath);
    logger.info(`[Static] Checking ${tryPath}: exists=${exists}, hasIndex=${hasIndex}`);

    if (exists && hasIndex) {
      distPath = tryPath;
      logger.info(`[Static] Using static files from: ${distPath}`);
      break;
    }
  }

  if (!distPath) {
    logger.error("[Static] Could not find public directory with index.html");
    logger.error("[Static] Tried paths:", possiblePaths);
    try {
      const cwd = process.cwd();
      logger.error("[Static] Contents of", cwd, ":", fs.readdirSync(cwd));
      const distDir = path.join(cwd, "dist");
      if (fs.existsSync(distDir)) {
        logger.error("[Static] Contents of", distDir, ":", fs.readdirSync(distDir));
      }
    } catch (e) {
      logger.error("[Static] Could not list directories:", e);
    }
    throw new Error(
      `Could not find the build directory with index.html. Tried: ${possiblePaths.join(", ")}`,
    );
  }

  const indexHtml = fs.readFileSync(path.join(distPath, "index.html"), "utf-8");

  app.use(express.static(distPath));

  app.use("*", (_req, res) => {
    res.type("html").send(indexHtml);
  });
}
