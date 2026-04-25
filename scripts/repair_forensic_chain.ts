import pkg from "pg";
const { Client } = pkg;
import crypto from "crypto";

/**
 * Phase 11: Forensic Ledger Restoration
 *
 * 1. Adopts orphaned audit logs into the Nexus Organization.
 * 2. Re-constructs the cryptographic hash-chain across the entire ledger.
 * 3. Restores platform finality for the Root Affirmation.
 */
async function repairChain() {
  console.log("--- [RESTORE] INITIATING FORENSIC CHAIN REPAIR ---");

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  const NEXUS_ORG_ID = "F4R5_VnJ6rP3JqF97g8_k";
  const GENESIS_HASH = "GENESIS_BLOCK_2026_HALOGATE";

  try {
    await client.connect();
    console.log("SUCCESS: Connected to Neon PostgreSQL");

    // 1. Orphan Adoption
    const adoptRes = await client.query(
      `
      UPDATE "audit_logs" 
      SET "org_profile_id" = $1 
      WHERE "org_profile_id" IS NULL
    `,
      [NEXUS_ORG_ID],
    );
    console.log(`SUCCESS: Adopted ${adoptRes.rowCount} orphaned logs into Nexus Org.`);

    // 2. Fetch all logs for reconstruction
    const res = await client.query(`
      SELECT * FROM "audit_logs" 
      ORDER BY "created_at" ASC
    `);
    const logs = res.rows;
    console.log(`INFO: Processing ${logs.length} blocks for chain reconstruction...`);

    let lastHash = GENESIS_HASH;

    for (let i = 0; i < logs.length; i++) {
      const log = logs[i];
      const agentId = log.resource_id;
      // Strip "AGENT_DECISION:" prefix if it exists to match service logic
      const action = (log.action || "").replace(/^AGENT_DECISION:/, "");
      const decision = log.details;
      const createdAt = new Date(log.created_at).toISOString();

      const dataToHash = JSON.stringify({
        agentId,
        action,
        decision,
        previousHash: lastHash,
        timestamp: createdAt,
      });

      const currentHash = crypto.createHash("sha256").update(dataToHash).digest("hex");

      await client.query(
        `
        UPDATE "audit_logs" 
        SET "integrity_hash" = $1, "previous_hash" = $2 
        WHERE "id" = $3
      `,
        [currentHash, lastHash, log.id],
      );

      lastHash = currentHash;
      if ((i + 1) % 500 === 0) {
        console.log(`PROGRESS: Sealed block ${i + 1}...`);
      }
    }

    console.log(
      `SUCCESS: Re-anchored ${logs.length} blocks. Final Hash: ${lastHash.substring(0, 16)}`,
    );
    console.log("--- [RESTORE] COMPLETE: FORENSIC FINALITY ACHIEVED ---");
  } catch (err) {
    console.error("FAIL: Forensic repair failed", err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

repairChain();
