import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { logger } from "./logger";

export function serveStatic(app: Express) {
  logger.info("[Static] Initializing static file serving...");
  logger.info("[Static] __dirname:", __dirname);
  logger.info("[Static] process.cwd():", process.cwd());
  
  // Try multiple paths for the public directory (handles different deployment environments)
  const possiblePaths = [
    path.resolve(__dirname, "public"),           // Standard: dist/public from dist/index.mjs
    path.resolve(process.cwd(), "dist/public"),  // AWS App Runner: /app/dist/public
    path.resolve(process.cwd(), "public"),       // Fallback: /app/public
  ];
  
  let distPath: string | null = null;
  for (const tryPath of possiblePaths) {
    const indexPath = path.join(tryPath, "index.html");
    const exists = fs.existsSync(tryPath);
    const hasIndex = fs.existsSync(indexPath);
    logger.info(`[Static] Checking ${tryPath}: exists=${exists}, hasIndex=${hasIndex}`);
    
    if (exists && hasIndex) {
      distPath = tryPath;
      logger.info(`[Static] ✓ Using static files from: ${distPath}`);
      break;
    }
  }
  
  if (!distPath) {
    logger.error("[Static] Could not find public directory with index.html");
    logger.error("[Static] Tried paths:", possiblePaths);
    // List directory contents for debugging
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

  app.use(express.static(distPath));

  // fall through to index.html if the file doesn't exist
  app.use("*", (_req, res) => {
    res.sendFile(path.resolve(distPath!, "index.html"));
  });
}
