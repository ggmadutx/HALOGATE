import { createHash } from "node:crypto";
import { pool } from "../db";
import { merkleRoot } from "../lib/rfc3161";
import { signAnchorDigest } from "../lib/kmsAnchorSigner";
import { logger } from "../logger";

function opReturnPayload(root: string): string {
  return Buffer.from(`HALOGATE|${root}`, "utf8").toString("hex");
}

export async function anchorBitcoinReceipts(): Promise<number> {
  const orgs = await pool.query(
    `SELECT id FROM org_profiles WHERE bitcoin_anchoring_enabled = true AND plan = 'scale'`,
  );
  let anchored = 0;
  for (const org of orgs.rows as Array<{ id: string }>) {
    const receipts = await pool.query(
      `SELECT id, receipt_hash FROM execution_receipts
       WHERE org_profile_id = $1 AND bitcoin_anchor_proof IS NULL
       ORDER BY receipt_hash ASC`,
      [org.id],
    );
    if (receipts.rows.length === 0) continue;
    const leaves = receipts.rows.map((row: { receipt_hash: string }) => row.receipt_hash);
    const root = merkleRoot(leaves);
    const kms = await signAnchorDigest(root);
    const simulated = !process.env.BTC_WALLET_WIF && !process.env.BTC_KMS_KEY_ID;
    const proof = {
      type: "BITCOIN_OP_RETURN",
      status: "on-request",
      mode: "opt-in-interest-beta-queued",
      label: "Opt-In Interest / Beta (Queued)",
      simulated: true,
      queued: true,
      broadcast: false,
      merkleRoot: root,
      opReturnHex: opReturnPayload(root),
      payloadSha256: createHash("sha256").update(`HALOGATE|${root}`).digest("hex"),
      network: process.env.BTC_NETWORK || "testnet",
      kms,
      txid: null,
      note: "Queued opt-in interest only. No mainnet transaction is broadcast.",
    };
    void simulated;
    for (const receipt of receipts.rows as Array<{ id: string }>) {
      await pool.query(`UPDATE execution_receipts SET bitcoin_anchor_proof = $2::jsonb WHERE id = $1`, [
        receipt.id,
        JSON.stringify(proof),
      ]);
      anchored += 1;
    }
    logger.info(
      `[bitcoin] Queued opt-in OP_RETURN interest for ${receipts.rows.length} receipts org=${org.id}; no TX broadcast`,
    );
  }
  return anchored;
}

export function registerBitcoinAnchoringJobs(): void {
  setInterval(() => {
    void anchorBitcoinReceipts().catch((err) => {
      logger.warn("[bitcoin] anchor scan skipped", err instanceof Error ? err.message : err);
    });
  }, 15 * 60 * 1000);
  logger.info("[bitcoin] Registered opt-in OP_RETURN interest queue (no live broadcast)");
}
