/**
 * Daily RFC 3161 timestamp worker.
 *
 * Builds a SHA-256 Merkle root over unanchored execution receipts
 * (`merkle_batch_id IS NULL`) and submits it to a Timestamp Authority.
 * Each receipt stores an inclusion proof for the batch root.
 */

import { randomUUID } from "node:crypto";
import { eq, isNull } from "drizzle-orm";
import { withPlatformContext } from "../db";
import { executionReceipts } from "@shared/schema";
import { logger } from "../logger";
import { buildTimestampRequest, merkleProof, merkleRoot } from "../lib/rfc3161";

const TSA_URL = process.env.RFC3161_TSA_URL || "https://freetsa.org/tsr";

export async function anchorUnanchoredReceipts(): Promise<{
  batchId: string | null;
  receiptCount: number;
  merkleRoot: string | null;
}> {
  return withPlatformContext(async (tx) => {
    const pending = await tx
      .select()
      .from(executionReceipts)
      .where(isNull(executionReceipts.merkleBatchId));

    if (pending.length === 0) {
      logger.info("[rfc3161] No unanchored receipts");
      return { batchId: null, receiptCount: 0, merkleRoot: null };
    }

    const ordered = [...pending].sort((a: { receiptHash: string }, b: { receiptHash: string }) =>
      a.receiptHash.localeCompare(b.receiptHash),
    );
    const leaves = ordered.map((receipt: { receiptHash: string }) => receipt.receiptHash);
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
      await tx
        .update(executionReceipts)
        .set({
          merkleBatchId: batchId,
          anchorType: "RFC3161_TSA",
          anchorProof: token,
          merkleProof: {
            merkleRoot: root,
            leafIndex: index,
            proof: merkleProof(leaves, index),
          },
        })
        .where(eq(executionReceipts.id, receipt.id));
    }

    logger.info(`[rfc3161] Anchored ${pending.length} receipts batch=${batchId} root=${root.slice(0, 16)}...`);
    return { batchId, receiptCount: pending.length, merkleRoot: root };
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
