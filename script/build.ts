// This script delegates to the CommonJS build script for maximum compatibility
// The .cjs version works in all environments including deployment
import { spawn } from "child_process";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const buildScript = join(__dirname, "build.cjs");

console.log("Delegating to CommonJS build script for compatibility...");

const child = spawn("node", [buildScript], {
  stdio: "inherit",
  cwd: process.cwd(),
});

child.on("close", (code) => {
  process.exit(code || 0);
});

child.on("error", (err) => {
  console.error("Failed to start build:", err);
  process.exit(1);
});
