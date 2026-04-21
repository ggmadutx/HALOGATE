import { sql } from "drizzle-orm";
import { db } from "../db";
import { logger } from "../logger";

/**
 * One-time consolidation of duplicate framework rows surfaced by the
 * boot-time inventory snapshot detector.
 *
 *   - `MICA` (id 8)        →  merged into canonical `MiCA` (id 3)
 *   - `US-GENIUS` (id 3651) →  merged into canonical `GENIUSACT` (id 3652)
 *
 * Strategy
 * --------
 * 1. Re-point every FK that references the orphan framework_id to the
 *    canonical framework_id. compliance_frameworks has zero declared FK
 *    constraints, but readiness_paths has a logical reference via
 *    `framework_id`. We update those rows and then delete the orphan.
 * 2. Re-point any compliance_controls rows whose `framework` text column
 *    uses the orphan shortCode.
 * 3. Idempotent: every step is a no-op once the orphan is gone.
 *
 * NOTE: This seed must run BEFORE other content seeds in the orchestrator
 * so subsequent inserts target the canonical row.
 */

interface MergeSpec {
  orphanShortCode: string;
  canonicalShortCode: string;
}

/**
 * Merges resolved by `short_code` rather than numeric id so the seed is
 * portable across environments where auto-increment ids may differ.
 */
const MERGES: MergeSpec[] = [
  { orphanShortCode: "MICA", canonicalShortCode: "MiCA" },
  { orphanShortCode: "US-GENIUS", canonicalShortCode: "GENIUSACT" },
];

async function resolveFrameworkId(shortCode: string): Promise<number | null> {
  const result: any = await db.execute(sql`
    SELECT id FROM compliance_frameworks WHERE short_code = ${shortCode}
  `);
  const rows = Array.isArray(result?.rows) ? result.rows : result;
  if (!rows || rows.length === 0) return null;
  return rows[0].id as number;
}

export async function consolidateDuplicateFrameworks() {
  let totalMerged = 0;

  for (const m of MERGES) {
    const orphanId = await resolveFrameworkId(m.orphanShortCode);
    if (orphanId === null) continue; // already merged or never present

    const canonicalId = await resolveFrameworkId(m.canonicalShortCode);
    if (canonicalId === null) {
      logger.warn(
        `  ⚠️  Cannot merge ${m.orphanShortCode}: canonical short_code "${m.canonicalShortCode}" not found — skipping`,
      );
      continue;
    }
    if (canonicalId === orphanId) continue; // safety — same row

    // Wrap the three statements in a single transaction so the orphan row is
    // never deleted while FK refs still point to it.
    await db.transaction(async (tx) => {
      const pathsResult: any = await tx.execute(sql`
        UPDATE readiness_paths
        SET framework_id = ${canonicalId}
        WHERE framework_id = ${orphanId}
      `);

      const controlsResult: any = await tx.execute(sql`
        UPDATE compliance_controls
        SET framework = ${m.canonicalShortCode}
        WHERE framework = ${m.orphanShortCode}
      `);

      await tx.execute(sql`
        DELETE FROM compliance_frameworks WHERE id = ${orphanId}
      `);

      const pathsCount = pathsResult?.rowCount ?? 0;
      const controlsCount = controlsResult?.rowCount ?? 0;
      logger.info(
        `  ✅ Merged ${m.orphanShortCode}(${orphanId}) → ${m.canonicalShortCode}(${canonicalId}) (re-pointed ${pathsCount} readiness paths, ${controlsCount} controls)`,
      );
    });
    totalMerged += 1;
  }

  if (totalMerged > 0) {
    logger.info(
      `🧹 Framework consolidation: merged ${totalMerged} duplicate row(s)`,
    );
  }
}
