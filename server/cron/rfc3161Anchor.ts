/**
 * Daily RFC 3161 timestamp worker.
 *
 * Builds a SHA-256 Merkle root over unanchored execution receipts
 * (`merkle_batch_id IS NULL`) and submits it to a Timestamp Authority.
 * Each receipt stores an inclusion proof for the batch root.
 */

import { randomUUID } from "node:crypto";
import { withPlatformContext } from "../db";
import { pool } from "../db";
import { logger } from "../logger";
import { buildTimestampRequest, merkleProof, merkleRoot } from "../lib/rfc3161";

const TSA_URL = process.env.RFC3161_TSA_URL || "https://freetsa.org/tsr";

export async function anchorUnanchoredReceipts(): Promise<{
  batchId: string | null;
  receiptCount: number;
  merkleRoot: string | null;
}> {
  return withPlatformContext(async () => {
    const pending = await pool.query(
      `SELECT id, receipt_hash FROM execution_receipts WHERE merkle_batch_id IS NULL`,
    );

    if (pending.rows.length === 0) {
      logger.info("[rfc3161] No unanchored receipts");
      return { batchId: null, receiptCount: 0, merkleRoot: null };
    }

    const ordered = [...pending.rows].sort((a, b) => String(a.receipt_hash).localeCompare(String(b.receipt_hash)));
    const leaves = ordered.map((receipt) => String(receipt.receipt_hash));
    const root = merkleRoot(leaves);
    const request = buildTimestampRequest(Buffer.from(root, "hex"));

    const response = await fetch(TSA_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/timestamp-query",
        Accept: "application/timestamp-reply",
      },
      body: new Uint8Array(request),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(`TSA request failed (${response.status}): ${text.slice(0, 200)}`);
    }

    const token = Buffer.from(await response.arrayBuffer()).toString("base64");
    const batchId = randomUUID().replace(/-/g, "").slice(0, 64);

    for (let index = 0; index < ordered.length; index += 1) {
      const receipt = ordered[index];
      await pool.query(
        `UPDATE execution_receipts
         SET merkle_batch_id = $2,
             anchor_type = 'RFC3161_TSA',
             anchor_proof = $3,
             merkle_proof = $4::jsonb
         WHERE id = $1`,
        [
          receipt.id,
          batchId,
          token,
          JSON.stringify({
            merkleRoot: root,
            leafIndex: index,
            proof: merkleProof(leaves, index),
          }),
        ],
      );
    }

    logger.info(`[rfc3161] Anchored ${pending.rows.length} receipts batch=${batchId} root=${root.slice(0, 16)}...`);
    return { batchId, receiptCount: pending.rows.length, merkleRoot: root };
  });
}

const DAILY_MS = 24 * 60 * 60 * 1000;

export function registerRfc3161AnchorJobs(): void {
  const run = async () => {
    try {
      await anchorUnanchoredReceipts();
    } catch (err) {
      logger.error("[rfc3161] Daily anchor failed:", err instanceof Error ? err.message : err);
    }
  };

  setInterval(() => {
    void run();
  }, DAILY_MS);

  logger.info(`[rfc3161] Registered daily TSA anchor job (url=${TSA_URL})`);
}
