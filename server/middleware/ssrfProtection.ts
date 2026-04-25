import { URL } from "url";
import dns from "dns/promises";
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
  /^fe80:/,
  /^fc00:/,
  /^fd/,
];

const BLOCKED_HOSTNAMES = [
  "metadata.google.internal",
  "metadata.google.com",
  "instance-data",
  "metadata",
];

export async function validateExternalUrl(
  urlString: string,
): Promise<{ valid: boolean; reason?: string }> {
  try {
    const parsed = new URL(urlString);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return { valid: false, reason: `Blocked protocol: ${parsed.protocol}` };
    }

    if (BLOCKED_HOSTNAMES.some((h) => parsed.hostname === h || parsed.hostname.endsWith("." + h))) {
      return { valid: false, reason: "Blocked hostname (cloud metadata)" };
    }

    const addresses = await dns.resolve4(parsed.hostname).catch(() => []);
    const addresses6 = await dns.resolve6(parsed.hostname).catch(() => []);
    const allAddresses = [...addresses, ...addresses6];

    for (const addr of allAddresses) {
      if (BLOCKED_IP_RANGES.some((range) => range.test(addr))) {
        return { valid: false, reason: `Blocked IP range: ${addr}` };
      }
    }

    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      reason: `Invalid URL: ${error instanceof Error ? error.message : "unknown"}`,
    };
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
