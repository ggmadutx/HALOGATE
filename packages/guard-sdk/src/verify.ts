import { createHash, createPublicKey, verify } from "node:crypto";
import { canonicalJson, GENESIS_RECEIPT_HASH, sha256Hex, type ReceiptDecision } from "./canonical.js";
import { verifyMandateSignature, type HumanMandateToken } from "./mandate.js";

export interface VerifiableExecutionReceipt {
  id: string;
  org_profile_id: string;
  mandate_id: string;
  policy_id: string;
  policy_sha256: string;
  tool_name: string;
  params_sha256: string;
  decision: ReceiptDecision;
  decision_reason: string;
  sequence_snapshot: unknown;
  prev_receipt_hash: string;
  receipt_hash: string;
  sidecar_signature_b64: string;
  executed_at: string;
}

export interface MerkleProofStep {
  hash: string;
  position: "left" | "right";
}

export interface VerifyResult {
  ok: boolean;
  checked: number;
  failedAt?: number;
  error?: string;
  mandateChecked?: boolean;
  anchorsChecked?: number;
  pendingAnchors?: number;
}

export function receiptHashPayload(
  receipt: Omit<VerifiableExecutionReceipt, "receipt_hash" | "sidecar_signature_b64">,
): string {
  return sha256Hex(canonicalJson(receipt));
}

function asIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  const text = String(value ?? "");
  const parsed = Date.parse(text);
  if (!Number.isNaN(parsed) && /[zZ]|[+-]\d{2}:\d{2}$/.test(text) === false && text.includes("T")) {
    return new Date(parsed).toISOString();
  }
  return text;
}

export function normalizeReceipt(input: Record<string, unknown>): VerifiableExecutionReceipt {
  return {
    id: String(input.id ?? ""),
    org_profile_id: String(input.org_profile_id ?? input.orgProfileId ?? ""),
    mandate_id: String(input.mandate_id ?? input.mandateId ?? ""),
    policy_id: String(input.policy_id ?? input.policyId ?? ""),
    policy_sha256: String(input.policy_sha256 ?? input.policySha256 ?? ""),
    tool_name: String(input.tool_name ?? input.toolName ?? ""),
    params_sha256: String(input.params_sha256 ?? input.paramsSha256 ?? ""),
    decision: (input.decision as ReceiptDecision) ?? "DENY",
    decision_reason: String(input.decision_reason ?? input.decisionReason ?? ""),
    sequence_snapshot: input.sequence_snapshot ?? input.sequenceSnapshot ?? {},
    prev_receipt_hash: String(input.prev_receipt_hash ?? input.prevReceiptHash ?? ""),
    receipt_hash: String(input.receipt_hash ?? input.receiptHash ?? ""),
    sidecar_signature_b64: String(input.sidecar_signature_b64 ?? input.sidecarSignatureB64 ?? ""),
    executed_at: asIso(input.executed_at ?? input.executedAt ?? ""),
  };
}

export function extractReceipts(payload: unknown): VerifiableExecutionReceipt[] {
  if (Array.isArray(payload)) {
    return payload.map((item) => normalizeReceipt(item as Record<string, unknown>));
  }
  if (payload && typeof payload === "object") {
    const bundle = payload as Record<string, unknown>;
    if (Array.isArray(bundle.receipts)) {
      return bundle.receipts.map((item) => normalizeReceipt(item as Record<string, unknown>));
    }
  }
  throw new Error("Expected a receipt array or an export-bundle object with a receipts field");
}

export function verifyReceiptSignature(receipt: VerifiableExecutionReceipt, publicKeyPem: string): boolean {
  try {
    const key = createPublicKey(publicKeyPem);
    return verify(
      null,
      Buffer.from(receipt.receipt_hash, "hex"),
      key,
      Buffer.from(receipt.sidecar_signature_b64, "base64"),
    );
  } catch {
    return false;
  }
}

export function recomputeReceiptHash(receipt: VerifiableExecutionReceipt): string {
  return receiptHashPayload({
    id: receipt.id,
    org_profile_id: receipt.org_profile_id,
    mandate_id: receipt.mandate_id,
    policy_id: receipt.policy_id,
    policy_sha256: receipt.policy_sha256,
    tool_name: receipt.tool_name,
    params_sha256: receipt.params_sha256,
    decision: receipt.decision,
    decision_reason: receipt.decision_reason,
    sequence_snapshot: receipt.sequence_snapshot,
    prev_receipt_hash: receipt.prev_receipt_hash,
    executed_at: receipt.executed_at,
  });
}

export function verifyReceiptChain(
  receipts: VerifiableExecutionReceipt[],
  publicKeyPem: string,
): VerifyResult {
  let previousHash = GENESIS_RECEIPT_HASH;
  let segmentStart = true;

  for (let index = 0; index < receipts.length; index += 1) {
    const receipt = receipts[index];
    const receiptNumber = index + 1;

    if (receipt.prev_receipt_hash === GENESIS_RECEIPT_HASH) {
      segmentStart = true;
      previousHash = GENESIS_RECEIPT_HASH;
    }

    if (segmentStart) {
      if (receipt.prev_receipt_hash !== GENESIS_RECEIPT_HASH) {
        return {
          ok: false,
          checked: index,
          failedAt: receiptNumber,
          error: `Hash chain broken at receipt #${receiptNumber}`,
        };
      }
      segmentStart = false;
    } else if (receipt.prev_receipt_hash !== previousHash) {
      return {
        ok: false,
        checked: index,
        failedAt: receiptNumber,
        error: `Hash chain broken at receipt #${receiptNumber}`,
      };
    }

    const recomputed = recomputeReceiptHash(receipt);
    if (receipt.receipt_hash !== recomputed) {
      return {
        ok: false,
        checked: index,
        failedAt: receiptNumber,
        error: `Receipt hash mismatch at receipt #${receiptNumber}`,
      };
    }

    if (!verifyReceiptSignature(receipt, publicKeyPem)) {
      return {
        ok: false,
        checked: index,
        failedAt: receiptNumber,
        error: `Invalid Ed25519 signature at receipt #${receiptNumber}`,
      };
    }

    previousHash = receipt.receipt_hash;
  }

  return { ok: true, checked: receipts.length };
}

function hashPair(left: Buffer, right: Buffer): Buffer {
  return createHash("sha256").update(Buffer.concat([left, right])).digest();
}

export function verifyMerkleProof(leaf: string, proof: MerkleProofStep[], root: string): boolean {
  let current: Buffer = Buffer.from(leaf, "hex");
  for (const step of proof) {
    const sibling = Buffer.from(step.hash, "hex");
    current = step.position === "right" ? hashPair(current, sibling) : hashPair(sibling, current);
  }
  return current.toString("hex") === root;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function verifyBundleMandate(bundle: Record<string, unknown>): VerifyResult {
  const mandate = asRecord(bundle.issuedMandate) as HumanMandateToken | null;
  if (!mandate) return { ok: true, checked: 0, mandateChecked: false };
  if (!mandate.signatureB64) {
    return { ok: false, checked: 0, error: "Issued mandate is missing a signature" };
  }
  const issuerKey = String(bundle.issuerPublicKeyPem || mandate.issuerPublicKeyPem || mandate.publicKeyPem || "");
  if (issuerKey && mandate.issuerPublicKeyPem && mandate.issuerPublicKeyPem !== issuerKey) {
    return { ok: false, checked: 0, error: "Issued mandate issuer key does not match the bundle issuer key" };
  }
  if (!verifyMandateSignature(mandate)) {
    return { ok: false, checked: 0, error: "Issued mandate signature is invalid" };
  }
  return { ok: true, checked: 0, mandateChecked: true };
}

function verifyBundleAnchors(
  bundle: Record<string, unknown>,
  receipts: VerifiableExecutionReceipt[],
): VerifyResult {
  if (!Array.isArray(bundle.anchors)) {
    return { ok: true, checked: 0, anchorsChecked: 0, pendingAnchors: 0 };
  }
  const byId = new Map(receipts.map((receipt) => [receipt.id, receipt]));
  let anchorsChecked = 0;
  let pendingAnchors = 0;

  for (const item of bundle.anchors) {
    const anchor = asRecord(item);
    if (!anchor) {
      return { ok: false, checked: 0, error: "Anchor entry is not an object" };
    }
    const receiptId = String(anchor.receiptId ?? anchor.receipt_id ?? "");
    const receipt = byId.get(receiptId);
    if (!receipt) {
      return { ok: false, checked: 0, error: `Anchor references unknown receipt ${receiptId || "(missing id)"}` };
    }
    const status = String(anchor.status ?? "");
    const proof = asRecord(anchor.merkleProof ?? anchor.merkle_proof);
    const token = anchor.anchorProof ?? anchor.anchor_proof;
    const pending = status === "pending" || (!token && !proof);
    if (pending) {
      pendingAnchors += 1;
      continue;
    }
    if (!token) {
      return { ok: false, checked: 0, error: `RFC 3161 token missing for receipt ${receiptId}` };
    }
    if (!proof || typeof proof.merkleRoot !== "string" || !Array.isArray(proof.proof)) {
      return { ok: false, checked: 0, error: `Merkle proof missing for receipt ${receiptId}` };
    }
    if (!verifyMerkleProof(receipt.receipt_hash, proof.proof as MerkleProofStep[], proof.merkleRoot)) {
      return { ok: false, checked: 0, error: `Merkle inclusion failed for receipt ${receiptId}` };
    }
    anchorsChecked += 1;
  }

  return { ok: true, checked: 0, anchorsChecked, pendingAnchors };
}

function orderReceiptsByChain(receipts: VerifiableExecutionReceipt[]): VerifiableExecutionReceipt[] | VerifyResult {
  if (receipts.length <= 1) return receipts;
  const byHash = new Map(receipts.map((receipt) => [receipt.receipt_hash, receipt]));
  const children = new Map<string, VerifiableExecutionReceipt[]>();
  const starts: VerifiableExecutionReceipt[] = [];

  for (const receipt of receipts) {
    if (receipt.prev_receipt_hash === GENESIS_RECEIPT_HASH || !byHash.has(receipt.prev_receipt_hash)) {
      starts.push(receipt);
      continue;
    }
    const next = children.get(receipt.prev_receipt_hash) ?? [];
    next.push(receipt);
    children.set(receipt.prev_receipt_hash, next);
  }

  for (const [hash, next] of children) {
    if (next.length > 1) {
      return { ok: false, checked: 0, error: `Hash chain forks after ${hash.slice(0, 12)}` };
    }
  }

  starts.sort((a, b) => Date.parse(a.executed_at) - Date.parse(b.executed_at) || a.id.localeCompare(b.id));
  const ordered: VerifiableExecutionReceipt[] = [];
  const seen = new Set<string>();
  for (const start of starts) {
    let current: VerifiableExecutionReceipt | undefined = start;
    while (current) {
      if (seen.has(current.receipt_hash)) {
        return { ok: false, checked: ordered.length, error: "Hash chain contains a cycle" };
      }
      seen.add(current.receipt_hash);
      ordered.push(current);
      current = children.get(current.receipt_hash)?.[0];
    }
  }

  if (ordered.length !== receipts.length) {
    return { ok: false, checked: ordered.length, error: "Hash chain is discontinuous" };
  }
  return ordered;
}

export function verifyExportPayload(payload: unknown, publicKeyPem: string): VerifyResult {
  const receipts = extractReceipts(payload);
  const byMandate = new Map<string, VerifiableExecutionReceipt[]>();
  for (const receipt of receipts) {
    const key = receipt.mandate_id || "unknown";
    const group = byMandate.get(key) ?? [];
    group.push(receipt);
    byMandate.set(key, group);
  }

  let checked = 0;
  for (const group of byMandate.values()) {
    const ordered = orderReceiptsByChain(group);
    if (!Array.isArray(ordered)) {
      return { ...ordered, checked };
    }
    const result = verifyReceiptChain(ordered, publicKeyPem);
    checked += result.checked;
    if (!result.ok) {
      return { ...result, checked };
    }
  }

  const bundle = asRecord(payload);
  let mandateChecked = false;
  let anchorsChecked = 0;
  let pendingAnchors = 0;
  if (bundle && !Array.isArray(payload)) {
    const mandate = verifyBundleMandate(bundle);
    if (!mandate.ok) return { ...mandate, checked };
    mandateChecked = Boolean(mandate.mandateChecked);
    const anchors = verifyBundleAnchors(bundle, receipts);
    if (!anchors.ok) return { ...anchors, checked };
    anchorsChecked = anchors.anchorsChecked ?? 0;
    pendingAnchors = anchors.pendingAnchors ?? 0;
  }

  return { ok: true, checked, mandateChecked, anchorsChecked, pendingAnchors };
}
