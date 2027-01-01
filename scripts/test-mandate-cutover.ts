/**
 * Confirms policy-limit drafts do not replace the live mandate, and that an
 * explicit issue carries spend and writes a signed cutover.
 *
 * Usage:
 *   DATABASE_URL=postgresql://...@127.0.0.1:54329/halogate npx tsx scripts/test-mandate-cutover.ts
 */

import { pool } from "../server/db";
import { createDeveloperWorkspace } from "../server/bootstrap";
import { issueAndStoreMandate, loadIssuedMandate, parseStoredMandate } from "../server/lib/mandateIssuer";

function assertLocalDatabase() {
  const url = process.env.DATABASE_URL || "";
  if (!/127\.0\.0\.1:54329|localhost:54329/.test(url)) {
    throw new Error("test-mandate-cutover requires local Postgres on 127.0.0.1:54329");
  }
}

async function main() {
  assertLocalDatabase();
  const workspace = await createDeveloperWorkspace(
    `mandate-cutover-${Date.now()}@halogate.local`,
    "Mandate cutover test",
  );
  const first = await loadIssuedMandate(workspace.orgId);
  if (!first.mandate) throw new Error("workspace started without a mandate");

  await pool.query(
    `INSERT INTO mandate_window_counters (mandate_id, window_spend_usd, window_actions, duplicate_streak, recent_call_timestamps)
     VALUES ($1, 25, 1, 0, '[]'::jsonb)
     ON CONFLICT (mandate_id) DO UPDATE SET window_spend_usd = 25, window_actions = 1`,
    [first.mandate.mandateId],
  );
  await pool.query(`UPDATE org_profiles SET per_action_max_usd = 100 WHERE id = $1`, [workspace.orgId]);

  const afterDraft = await loadIssuedMandate(workspace.orgId);
  const storedDraft = parseStoredMandate(
    (await pool.query(`SELECT issued_mandate FROM org_profiles WHERE id = $1`, [workspace.orgId])).rows[0]?.issued_mandate,
  );
  if (!afterDraft.mandate || afterDraft.mandate.mandateId !== first.mandate.mandateId) {
    throw new Error("draft policy save replaced the live mandate");
  }
  if (storedDraft?.limits.perActionMaxUsd !== first.mandate.limits.perActionMaxUsd) {
    throw new Error("live mandate limits changed before cutover");
  }

  const next = await issueAndStoreMandate(workspace.orgId, "mandate-cutover-test");
  if (next.mandateId === first.mandate.mandateId) {
    throw new Error("explicit issue reused the previous mandate id");
  }
  if (next.limits.perActionMaxUsd !== 100) {
    throw new Error(`cutover mandate kept per-action ${next.limits.perActionMaxUsd}`);
  }

  const carried = await pool.query(
    `SELECT window_spend_usd, window_actions FROM mandate_window_counters WHERE mandate_id = $1`,
    [next.mandateId],
  );
  if (Number(carried.rows[0]?.window_spend_usd) !== 25 || Number(carried.rows[0]?.window_actions) !== 1) {
    throw new Error("cutover did not carry the live window spend");
  }

  const cutover = await pool.query(
    `SELECT previous_mandate_id, next_mandate_id, payload FROM mandate_cutovers WHERE org_profile_id = $1`,
    [workspace.orgId],
  );
  const payload = cutover.rows[0]?.payload as { signatureB64?: string; previousMandateId?: string } | string | undefined;
  const parsed = typeof payload === "string" ? (JSON.parse(payload) as { signatureB64?: string }) : payload;
  if (cutover.rows[0]?.previous_mandate_id !== first.mandate.mandateId || cutover.rows[0]?.next_mandate_id !== next.mandateId) {
    throw new Error("cutover row did not link the previous and next mandates");
  }
  if (!parsed?.signatureB64) {
    throw new Error("cutover event was not signed");
  }

  process.stdout.write(`OK cutover ${first.mandate.mandateId} -> ${next.mandateId} carried $25\n`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
    process.exit(1);
  });
