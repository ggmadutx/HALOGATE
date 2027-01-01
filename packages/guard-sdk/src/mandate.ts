import { createPublicKey, generateKeyPairSync, randomUUID, sign, verify, type KeyObject } from "node:crypto";
import { canonicalJson } from "./canonical.js";

export interface GuardLimits {
  perActionMaxUsd: number;
  cumulativeWindowMaxUsd: number;
  cumulativeWindowSeconds?: number;
  maxActionsPerWindow?: number;
  maxCallsPerMinute?: number;
  maxIdenticalCallStreak?: number;
}

export interface HumanMandateToken {
  mandateId: string;
  policyId: string;
  orgProfileId: string;
  issuedAt: string;
  expiresAt: string;
  allowedTools?: string[];
  limits: Required<GuardLimits>;
  publicKeyPem: string;
  issuerPublicKeyPem?: string;
  issuedBy?: string;
  actorEmail?: string;
  signatureB64: string;
}

export const DEFAULT_CUMULATIVE_WINDOW_SECONDS = 24 * 60 * 60;
export const LEGACY_CUMULATIVE_WINDOW_SECONDS = 3600;

function finiteOr(value: number | undefined, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function normalizeLimits(limits: GuardLimits): Required<GuardLimits> {
  return {
    perActionMaxUsd: limits.perActionMaxUsd,
    cumulativeWindowMaxUsd: limits.cumulativeWindowMaxUsd,
    cumulativeWindowSeconds: finiteOr(limits.cumulativeWindowSeconds, DEFAULT_CUMULATIVE_WINDOW_SECONDS),
    maxActionsPerWindow: finiteOr(limits.maxActionsPerWindow, Number.POSITIVE_INFINITY),
    maxCallsPerMinute: finiteOr(limits.maxCallsPerMinute, Number.POSITIVE_INFINITY),
    maxIdenticalCallStreak: finiteOr(limits.maxIdenticalCallStreak, 3),
  };
}

export function verifyMandateSignature(mandate: HumanMandateToken): boolean {
  try {
    const { signatureB64, ...unsigned } = mandate;
    const key = createPublicKey(mandate.issuerPublicKeyPem || mandate.publicKeyPem);
    return verify(null, Buffer.from(canonicalJson(unsigned)), key, Buffer.from(signatureB64, "base64"));
  } catch {
    return false;
  }
}

export function issueMandate(input: {
  issuerPrivateKey: KeyObject;
  issuerPublicKeyPem: string;
  orgProfileId: string;
  limits: GuardLimits;
  allowedTools?: string[];
  actorEmail?: string;
  expiresInSeconds?: number;
  policyId?: string;
}): HumanMandateToken {
  const issuedAt = new Date();
  const unsigned = {
    mandateId: randomUUID().replace(/-/g, "").slice(0, 64),
    policyId: input.policyId ?? "halogate.issuer.v1",
    orgProfileId: input.orgProfileId,
    issuedAt: issuedAt.toISOString(),
    expiresAt: new Date(issuedAt.getTime() + (input.expiresInSeconds ?? 24 * 60 * 60) * 1000).toISOString(),
    allowedTools: input.allowedTools,
    limits: normalizeLimits(input.limits),
    publicKeyPem: input.issuerPublicKeyPem,
    issuerPublicKeyPem: input.issuerPublicKeyPem,
    issuedBy: "halogate.issuer.v1",
    actorEmail: input.actorEmail ?? "local-issuer",
  };
  const signatureB64 = sign(null, Buffer.from(canonicalJson(unsigned)), input.issuerPrivateKey).toString("base64");
  return { ...unsigned, signatureB64 };
}

export function createLocalIssuerMandate(input: {
  orgProfileId: string;
  limits: GuardLimits;
  allowedTools?: string[];
  expiresInSeconds?: number;
}): HumanMandateToken {
  const pair = generateKeyPairSync("ed25519");
  return issueMandate({
    issuerPrivateKey: pair.privateKey,
    issuerPublicKeyPem: pair.publicKey.export({ type: "spki", format: "pem" }).toString(),
    orgProfileId: input.orgProfileId,
    limits: input.limits,
    allowedTools: input.allowedTools,
    expiresInSeconds: input.expiresInSeconds,
    actorEmail: "local-dev-issuer",
  });
}
