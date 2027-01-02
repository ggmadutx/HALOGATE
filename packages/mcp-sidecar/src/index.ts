#!/usr/bin/env node
/**
 * Halogate MCP stdio sidecar.
 *
 * Speaks MCP JSON-RPC over stdin/stdout and forwards every request to
 * HALOGATE_MCP_URL (default https://halogate.io/mcp).
 *
 *   HALOGATE_API_KEY=hg_live_... npx -y @halogate/mcp-sidecar
 */

import { createHash } from "node:crypto";

const MCP_URL = process.env.HALOGATE_MCP_URL || "https://halogate.io/mcp";
const API_KEY = process.env.HALOGATE_API_KEY || "";

if (!API_KEY) {
  console.error("HALOGATE_API_KEY is required");
  process.exit(1);
}

let buffer = Buffer.alloc(0);

function writeMessage(payload: unknown) {
  const body = Buffer.from(JSON.stringify(payload), "utf8");
  process.stdout.write(`Content-Length: ${body.length}\r\n\r\n`);
  process.stdout.write(body);
}

function idempotencyKey(message: Record<string, unknown>): string {
  return createHash("sha256").update(JSON.stringify(message)).digest("hex");
}

async function forward(message: Record<string, unknown>) {
  const response = await fetch(MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": API_KEY,
      "Idempotency-Key": idempotencyKey(message),
    },
    body: JSON.stringify(message),
  });
  const payload = await response.json().catch(() => ({
    jsonrpc: "2.0",
    id: message.id ?? null,
    error: { code: -32000, message: `MCP gateway HTTP ${response.status}` },
  }));
  if (message.id !== undefined) writeMessage(payload);
}

function tryParse(): void {
  while (true) {
    const headerEnd = buffer.indexOf("\r\n\r\n");
    if (headerEnd !== -1) {
      const header = buffer.subarray(0, headerEnd).toString("utf8");
      const match = header.match(/Content-Length:\s*(\d+)/i);
      if (!match) {
        buffer = buffer.subarray(headerEnd + 4);
        continue;
      }
      const length = Number(match[1]);
      const start = headerEnd + 4;
      if (buffer.length < start + length) return;
      const body = buffer.subarray(start, start + length).toString("utf8");
      buffer = buffer.subarray(start + length);
      void forward(JSON.parse(body) as Record<string, unknown>);
      continue;
    }
    const newline = buffer.indexOf("\n");
    if (newline === -1) return;
    const line = buffer.subarray(0, newline).toString("utf8").trim();
    buffer = buffer.subarray(newline + 1);
    if (!line) continue;
    void forward(JSON.parse(line) as Record<string, unknown>);
  }
}

process.stdin.on("data", (chunk: Buffer) => {
  buffer = Buffer.concat([buffer, chunk]);
  tryParse();
});
