/**
 * Build @halogate/guard and copy a stable tarball into the public asset tree.
 * Hosted fallback: https://halogate.io/sdk/halogate-guard-1.0.0.tgz
 * Registry install: npm install @halogate/guard
 */
import { copyFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const sdkDir = resolve(root, "packages/guard-sdk");
const outDir = resolve(root, "client/public/sdk");
const stableName = "halogate-guard-1.0.0.tgz";

function run(command: string, args: string[], cwd: string) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with status ${result.status ?? "unknown"}`);
  }
}

run("npm", ["run", "build"], sdkDir);
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) {
  if (name.endsWith(".tgz")) rmSync(resolve(outDir, name));
}

const packed = spawnSync("npm", ["pack", "--silent"], { cwd: sdkDir, encoding: "utf8" });
if (packed.status !== 0) {
  throw new Error(packed.stderr || "npm pack failed");
}
const packedName = packed.stdout.trim().split("\n").pop();
if (!packedName) throw new Error("npm pack did not return a tarball name");

copyFileSync(resolve(sdkDir, packedName), resolve(outDir, stableName));
rmSync(resolve(sdkDir, packedName));
console.log(`Packed ${stableName}`);
