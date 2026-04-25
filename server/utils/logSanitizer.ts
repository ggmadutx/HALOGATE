import crypto from "crypto";

const IP_HASH_SECRET = process.env.LOG_HASH_SECRET || "halogate-log-hash-key";

export function hashIp(ip: string | undefined): string | undefined {
  if (!ip) return undefined;
  return crypto.createHmac("sha256", IP_HASH_SECRET).update(ip).digest("hex").substring(0, 12);
}

export function maskEmail(email: string | undefined): string | undefined {
  if (!email) return undefined;
  const [local, domain] = email.split("@");
  if (!domain) return "***@***";
  const maskedLocal =
    local.length <= 2
      ? "*".repeat(local.length)
      : local[0] + "*".repeat(local.length - 2) + local[local.length - 1];
  return `${maskedLocal}@${domain}`;
}

export function truncateId(id: string | undefined): string {
  if (!id) return "unknown";
  return id.substring(0, 8) + "...";
}
