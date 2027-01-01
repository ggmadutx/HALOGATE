import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import type { Request, Response } from "express";

const COOKIE = "halogate_session";
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

function secret() {
  return process.env.SESSION_SECRET || "halogate-dev-session-secret";
}

export function signSession(orgProfileId: string): string {
  const payload = Buffer.from(JSON.stringify({ orgProfileId, iat: Date.now() })).toString("base64url");
  const sig = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function readSession(req: Request): string | null {
  const raw = req.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", secret()).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      orgProfileId?: string;
      iat?: number;
    };
    if (!parsed.orgProfileId) return null;
    if (typeof parsed.iat === "number" && Date.now() - parsed.iat > SESSION_MAX_AGE_SECONDS * 1000) {
      return null;
    }
    return parsed.orgProfileId;
  } catch {
    return null;
  }
}

export function setSessionCookie(res: Response, orgProfileId: string) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE}=${signSession(orgProfileId)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SECONDS}${(process.env.APP_URL || "").startsWith("https://") ? "; Secure" : ""}`,
  );
}

export function encryptSecret(plain: string): string {
  const key = scryptSync(secret(), "halogate-v1", 32);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

export function decryptSecret(payload: string): string {
  const key = scryptSync(secret(), "halogate-v1", 32);
  const buf = Buffer.from(payload, "base64");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const encrypted = buf.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}
