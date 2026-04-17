import fs from "fs";
import path from "path";

/**
 * Side-effect Env Loader
 * 
 * Manually populates process.env from .env file.
 * This MUST be imported at the very top of the entry point (index.ts)
 * to ensure variables are available for subsequent ESM imports.
 */
function loadEnvFile() {
  try {
    const envPath = path.resolve(process.cwd(), ".env");
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf-8");
      content.split("\n").forEach(line => {
        const trimmed = line.trim();
        // Skip comments and empty lines
        if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
          const [key, ...valueParts] = trimmed.split("=");
          const value = valueParts.join("=");
          
          if (key && value && !process.env[key]) {
            // Remove quotes if present
            process.env[key] = value.replace(/^['"]|['"]$/g, "");
          }
        }
      });
    }
  } catch (err) {
    // Silent fail for loader to prevent startup crash
  }
}

loadEnvFile();
console.log("[HALOGATE] Native environment loader initialized.");
