/**
 * Build @halogate/guard and @halogate/mcp-sidecar, then copy versioned tarballs
 * into the public asset tree.
 * Hosted SDK: https://halogate.io/sdk/halogate-guard-<version>.tgz
 * Hosted sidecar: https://halogate.io/sdk/halogate-mcp-sidecar-<version>.tgz
 * Registry install: npm install @halogate/guard
 */
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const outDir = resolve(root, "client/public/sdk");

function run(command: string, args: string[], cwd: string) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with status ${result.status ?? "unknown"}`);
  }
}

function packageVersion(packageDir: string): string {
  const pkg = JSON.parse(readFileSync(resolve(packageDir, "package.json"), "utf8")) as { version?: string };
  if (!pkg.version) throw new Error(`Missing version in ${packageDir}/package.json`);
  return pkg.version;
}

function packStable(packageDir: string, stableName: string) {
  run("npm", ["run", "build"], packageDir);
  const packed = spawnSync("npm", ["pack", "--silent"], { cwd: packageDir, encoding: "utf8" });
  if (packed.status !== 0) {
    throw new Error(packed.stderr || `npm pack failed for ${packageDir}`);
  }
  const packedName = packed.stdout.trim().split("\n").pop();
  if (!packedName) throw new Error(`npm pack did not return a tarball name for ${packageDir}`);
  copyFileSync(resolve(packageDir, packedName), resolve(outDir, stableName));
  rmSync(resolve(packageDir, packedName));
  console.log(`Packed ${stableName}`);
}

const guardVersion = packageVersion(resolve(root, "packages/guard-sdk"));
const sidecarVersion = packageVersion(resolve(root, "packages/mcp-sidecar"));

mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) {
  if (name.endsWith(".tgz")) rmSync(resolve(outDir, name));
}

packStable(resolve(root, "packages/guard-sdk"), `halogate-guard-${guardVersion}.tgz`);
packStable(resolve(root, "packages/mcp-sidecar"), `halogate-mcp-sidecar-${sidecarVersion}.tgz`);
