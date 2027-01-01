/**
 * Confirm hosted tarball names match package versions and that the packed
 * sidecar and verifier binaries run.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();

function packageMeta(packageDir: string): { name: string; version: string } {
  const pkg = JSON.parse(readFileSync(resolve(packageDir, "package.json"), "utf8")) as {
    name?: string;
    version?: string;
  };
  if (!pkg.name || !pkg.version) throw new Error(`Missing name or version in ${packageDir}/package.json`);
  return { name: pkg.name, version: pkg.version };
}

function run(command: string, args: string[], env: NodeJS.ProcessEnv = process.env) {
  return spawnSync(command, args, { cwd: root, encoding: "utf8", env, timeout: 30_000 });
}

function publishedVersion(name: string): string | null {
  const result = run("npm", ["view", name, "version"]);
  if (result.status !== 0) return null;
  return result.stdout.trim() || null;
}

const guard = packageMeta(resolve(root, "packages/guard-sdk"));
const sidecar = packageMeta(resolve(root, "packages/mcp-sidecar"));
const guardTarball = resolve(root, `client/public/sdk/halogate-guard-${guard.version}.tgz`);
const sidecarTarball = resolve(root, `client/public/sdk/halogate-mcp-sidecar-${sidecar.version}.tgz`);

if (!existsSync(guardTarball) || !existsSync(sidecarTarball)) {
  throw new Error("Hosted SDK tarballs are missing. Run npm run pack:sdk first.");
}

const publishedGuard = publishedVersion(guard.name);
if (publishedGuard && publishedGuard !== guard.version) {
  throw new Error(
    `${guard.name} is ${guard.version} locally and ${publishedGuard} on npm. Keep the registry package and hosted tarball in lockstep.`,
  );
}

const publishedSidecar = publishedVersion(sidecar.name);
if (publishedSidecar && publishedSidecar !== sidecar.version) {
  throw new Error(
    `${sidecar.name} is ${sidecar.version} locally and ${publishedSidecar} on npm. Keep the registry package and hosted tarball in lockstep.`,
  );
}

const missingKey = run("npx", ["--yes", "--package", sidecarTarball, "halogate-mcp"], {
  ...process.env,
  HALOGATE_API_KEY: "",
});
if (missingKey.status === 0 || !`${missingKey.stderr}${missingKey.stdout}`.includes("HALOGATE_API_KEY is required")) {
  throw new Error(`Packed sidecar did not reject a missing API key: ${missingKey.stderr || missingKey.stdout}`);
}

const verifyUsage = run("npx", ["--yes", "--package", guardTarball, "halogate-verify"]);
if (verifyUsage.status !== 2 || !`${verifyUsage.stderr}${verifyUsage.stdout}`.includes("Usage: halogate-verify")) {
  throw new Error(`Packed verifier did not print usage: ${verifyUsage.stderr || verifyUsage.stdout}`);
}

console.log(
  JSON.stringify(
    {
      ok: true,
      guard: { version: guard.version, published: publishedGuard, tarball: guardTarball },
      sidecar: { version: sidecar.version, published: publishedSidecar, tarball: sidecarTarball },
    },
    null,
    2,
  ),
);
