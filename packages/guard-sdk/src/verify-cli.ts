#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { verifyExportPayload } from "./verify.js";

function usage(): never {
  process.stderr.write("Usage: halogate-verify <receipts-or-bundle.json> <public-key.pem>\n");
  process.exit(2);
}

const [, , receiptsPath, publicKeyPath] = process.argv;
if (!receiptsPath || !publicKeyPath) usage();

try {
  const payload = JSON.parse(readFileSync(resolve(receiptsPath), "utf8"));
  const publicKeyPem = readFileSync(resolve(publicKeyPath), "utf8");
  const result = verifyExportPayload(payload, publicKeyPem);
  if (!result.ok) {
    process.stderr.write(`${result.error ?? "Verification failed"}\n`);
    process.exit(1);
  }
  const extras = [
    result.mandateChecked ? "mandate ok" : null,
    typeof result.anchorsChecked === "number" ? `${result.anchorsChecked} anchor(s) checked` : null,
    typeof result.pendingAnchors === "number" ? `${result.pendingAnchors} pending` : null,
  ].filter(Boolean);
  process.stdout.write(
    `OK ${result.checked} receipt(s) verified${extras.length ? `; ${extras.join("; ")}` : ""}\n`,
  );
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  process.stderr.write(`${message}\n`);
  process.exit(1);
}
