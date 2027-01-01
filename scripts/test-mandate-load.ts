/**
 * Confirms loadIssuedMandate leaves an existing non-default window mandate
 * and its spend counter untouched.
 *
 * Usage:
 *   DATABASE_URL=postgresql://...@127.0.0.1:54329/halogate npx tsx scripts/test-mandate-load.ts
 */

import { generateKeyPairSync } from "node:crypto";
import { pool } from "../server/db";
import { createDeveloperWorkspace } from "../server/bootstrap";
import { loadIssuedMandate, parseStoredMandate } from "../server/lib/mandateIssuer";
import { issueMandate } from "../packages/guard-sdk/src/mandate";

function assertLocalDatabase() {
  const url = process.env.DATABASE_URL || "";
  if (!/127\.0\.0\.1:54329|localhost:54329/.test(url)) {
    throw new Error("test-mandate-load requires local Postgres on 127.0.0.1:54329");
  }
}

async function main() {
  assertLocalDatabase();
  const workspace = await createDeveloperWorkspace(
    `mandate-load-${Date.now()}@halogate.local`,
    "Mandate load test",
  );
  const pair = generateKeyPairSync("ed25519");
  const issuerPublicKeyPem = pair.publicKey.export({ type: "spki", format: "pem" }).toString();
  const stored = issueMandate({
    issuerPrivateKey: pair.privateKey,
    issuerPublicKeyPem,
    orgProfileId: workspace.orgId,
    actorEmail: "mandate-load-test",
    limits: {
      perActionMaxUsd: 250,
      cumulativeWindowMaxUsd: 1000,
      cumulativeWindowSeconds: 3600,
      maxCallsPerMinute: 60,
      maxIdenticalCallStreak: 3,
    },
  });

  await pool.query(`UPDATE org_profiles SET issued_mandate = $2::jsonb, issuer_public_key_pem = $3 WHERE id = $1`, [
    workspace.orgId,
    JSON.stringify(stored),
    issuerPublicKeyPem,
  ]);
  await pool.query(
    `INSERT INTO mandate_window_counters (mandate_id, window_spend_usd, window_actions, duplicate_streak, recent_call_timestamps)
     VALUES ($1, 25, 1, 0, '[]'::jsonb)
     ON CONFLICT (mandate_id) DO UPDATE SET window_spend_usd = 25, window_actions = 1`,
    [stored.mandateId],
  );

  const loaded = await loadIssuedMandate(workspace.orgId);
  const row = await pool.query(`SELECT issued_mandate FROM org_profiles WHERE id = $1`, [workspace.orgId]);
  const persisted = parseStoredMandate(row.rows[0]?.issued_mandate);
  const counter = await pool.query(
    `SELECT window_spend_usd, window_actions FROM mandate_window_counters WHERE mandate_id = $1`,
    [stored.mandateId],
  );

  if (!loaded.mandate || loaded.mandate.mandateId !== stored.mandateId) {
    throw new Error(`loadIssuedMandate replaced mandate ${stored.mandateId} with ${loaded.mandate?.mandateId ?? "null"}`);
  }
  if (loaded.mandate.limits.cumulativeWindowSeconds !== 3600) {
    throw new Error(`loadIssuedMandate changed window to ${loaded.mandate.limits.cumulativeWindowSeconds}`);
  }
  if (!persisted || persisted.mandateId !== stored.mandateId || persisted.limits.cumulativeWindowSeconds !== 3600) {
    throw new Error("stored mandate row changed on load");
  }
  if (Number(counter.rows[0]?.window_spend_usd) !== 25 || Number(counter.rows[0]?.window_actions) !== 1) {
    throw new Error("spend counter changed on load");
  }

  await pool.query(`DELETE FROM mandate_window_counters WHERE mandate_id = $1`, [stored.mandateId]);
  process.stdout.write(`OK mandate ${stored.mandateId} with window 3600 left untouched on load\n`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
    process.exit(1);
  });
