import { createPublicKey, verify } from "node:crypto";
import { canonicalJson, GENESIS_RECEIPT_HASH, sha256Hex, type ReceiptDecision } from "./canonical.js";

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

export interface VerifyResult {
  ok: boolean;
  checked: number;
  failedAt?: number;
  error?: string;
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
    group.sort((a, b) => Date.parse(a.executed_at) - Date.parse(b.executed_at) || a.id.localeCompare(b.id));
    const result = verifyReceiptChain(group, publicKeyPem);
    checked += result.checked;
    if (!result.ok) {
      return { ...result, checked };
    }
  }
  return { ok: true, checked };
}
