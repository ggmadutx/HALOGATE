import { isIP } from "node:net";
import dns from "node:dns/promises";
import { logger } from "../logger";

const BLOCKED_IP_RANGES = [
  /^127\./,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\./,
  /^100\.(6[4-9]|[7-9]\d|1[0-1]\d|12[0-7])\./,
  /^::1$/,
  /^fe80:/i,
  /^fc00:/i,
  /^fd/i,
];

const BLOCKED_HOSTNAMES = ["metadata.google.internal", "metadata.google.com", "instance-data", "metadata"];

function allowPrivateEgress(): boolean {
  return process.env.HALOGATE_ALLOW_PRIVATE_EGRESS === "true" || process.env.NODE_ENV !== "production";
}

function isBlockedAddress(addr: string): boolean {
  if (allowPrivateEgress() && (addr === "127.0.0.1" || addr === "::1" || addr.startsWith("127."))) {
    return false;
  }
  if (allowPrivateEgress() && BLOCKED_IP_RANGES.some((range) => range.test(addr))) {
    return false;
  }
  return BLOCKED_IP_RANGES.some((range) => range.test(addr));
}

export async function validateExternalUrl(urlString: string): Promise<{ valid: boolean; reason?: string }> {
  try {
    const parsed = new URL(urlString);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return { valid: false, reason: `Blocked protocol: ${parsed.protocol}` };
    }
    if (BLOCKED_HOSTNAMES.some((host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`))) {
      return { valid: false, reason: "Blocked hostname (cloud metadata)" };
    }

    const hostname = parsed.hostname.replace(/^\[|\]$/g, "");
    const addresses = isIP(hostname)
      ? [hostname]
      : [
          ...(await dns.resolve4(parsed.hostname).catch(() => [])),
          ...(await dns.resolve6(parsed.hostname).catch(() => [])),
        ];

    if (addresses.length === 0) {
      if (process.env.HALOGATE_RUNTIME === "cloudflare") {
        return { valid: true };
      }
      return { valid: false, reason: "Hostname did not resolve" };
    }
    for (const addr of addresses) {
      if (isBlockedAddress(addr)) {
        return { valid: false, reason: `Blocked IP range: ${addr}` };
      }
    }
    return { valid: true };
  } catch (error) {
    return { valid: false, reason: `Invalid URL: ${error instanceof Error ? error.message : "unknown"}` };
  }
}

export async function safeFetch(url: string, options?: RequestInit): Promise<Response> {
  const validation = await validateExternalUrl(url);
  if (!validation.valid) {
    logger.error("[SSRF] Blocked outbound request", { url, reason: validation.reason });
    throw new Error(`SSRF protection: ${validation.reason}`);
  }
  return fetch(url, options);
}
