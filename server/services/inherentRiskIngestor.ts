/**
 * Inherent Risk Ingestor (IRI)
 *
 * Bridges the vendor-assessment pipeline into the ISO 27001 / Halogate risk
 * register. When a vendor assessment is finalised it represents an inherent
 * risk that the organisation now owns — but historically that signal lived
 * only inside the vendor module and never made it to the central register
 * the auditors look at. The IRI closes that loop.
 *
 * Design constraints:
 *   - Pure-additive: no schema changes. Lineage is encoded in the existing
 *     `threatSource` string column as `vendor_assessment:<assessmentId>`
 *     so we can detect (and skip) repeat ingestions without a join table.
 *   - Idempotent at the assessment level. Re-running the bulk sweep cannot
 *     produce duplicates.
 *   - Tenant-scoped — every read and write is filtered by orgProfileId.
 *
 * Scoring derivation:
 *   - likelihood (1..5) is derived from the vendor's overallScore. A lower
 *     overallScore means more open weaknesses, so likelihood goes UP.
 *   - impact (1..5) is taken from the most severe finding on the assessment
 *     (critical=5 .. info=1). When no findings are recorded we default to
 *     impact=3 so the entry still surfaces for human review.
 *   - inherentRiskScore = likelihood × impact (matching the existing
 *     riskRegister convention used elsewhere in Halogate).
 */

import { eq, and, like, inArray } from "drizzle-orm";
import { db } from "../db";
import { riskRegister } from "@shared/schema";
import { vendorAssessments } from "@shared/schema/enterprise-platform";
import { thirdPartyVendors } from "@shared/schema/enterprise-compliance";
import { logger } from "../logger";

export interface IngestionSummary {
  scanned: number;
  created: number;
  skipped: number;
  errors: Array<{ assessmentId: string; reason: string }>;
}

const SOURCE_PREFIX = "vendor_assessment:";

function deriveLikelihood(overallScore: number | null | undefined): number {
  if (overallScore == null) return 3;
  // A perfect 100 → likelihood 1; a 0 → likelihood 5.
  const inverted = 100 - Math.max(0, Math.min(100, overallScore));
  return Math.max(1, Math.min(5, 1 + Math.round(inverted / 25)));
}

function deriveImpact(findings: unknown): number {
  if (!Array.isArray(findings) || findings.length === 0) return 3;
  const severityRank: Record<string, number> = {
    critical: 5,
    high: 4,
    medium: 3,
    low: 2,
    info: 1,
    informational: 1,
  };
  let max = 0;
  for (const f of findings as Array<{ severity?: string }>) {
    const rank = severityRank[String(f?.severity ?? "").toLowerCase()] ?? 0;
    if (rank > max) max = rank;
  }
  return max === 0 ? 3 : max;
}

/**
 * Ingest a single vendor assessment into the risk register.
 * Returns "created" | "skipped" — never throws on duplicate.
 */
export async function ingestVendorAssessment(
  orgProfileId: string,
  assessmentId: string,
): Promise<"created" | "skipped"> {
  const [assessment] = await db
    .select()
    .from(vendorAssessments)
    .where(
      and(
        eq(vendorAssessments.id, assessmentId),
        eq(vendorAssessments.orgProfileId, orgProfileId),
      ),
    )
    .limit(1);

  if (!assessment) {
    throw new Error(`Vendor assessment ${assessmentId} not found for org`);
  }

  const lineage = `${SOURCE_PREFIX}${assessment.id}`;

  // Idempotency: bail out if we already created a register entry for this assessment.
  const existing = await db
    .select({ id: riskRegister.id })
    .from(riskRegister)
    .where(
      and(
        eq(riskRegister.orgProfileId, orgProfileId),
        eq(riskRegister.threatSource, lineage),
      ),
    )
    .limit(1);

  if (existing.length > 0) return "skipped";

  // Resolve the vendor name for a human-readable risk title.
  let vendorName = "Vendor";
  try {
    const [vendor] = await db
      .select({ name: thirdPartyVendors.vendorName })
      .from(thirdPartyVendors)
      .where(
        and(
          eq(thirdPartyVendors.id, assessment.vendorId),
          eq(thirdPartyVendors.orgProfileId, orgProfileId),
        ),
      )
      .limit(1);
    if (vendor?.name) vendorName = vendor.name;
  } catch (err) {
    logger.warn(
      `[InherentRiskIngestor] could not resolve vendor name for ${assessment.vendorId}: ${(err as Error).message}`,
    );
  }

  const likelihood = deriveLikelihood(assessment.overallScore);
  const impact = deriveImpact(assessment.findings);
  const inherentRiskScore = likelihood * impact;

  await db.insert(riskRegister).values({
    orgProfileId,
    title: `${vendorName} — ${assessment.assessmentType} assessment`,
    description:
      `Risk derived from vendor assessment ${assessment.id} (type=${assessment.assessmentType}, ` +
      `overallScore=${assessment.overallScore ?? "n/a"}). ` +
      `Auto-ingested by the Inherent Risk Ingestor.`,
    assetOrProcess: `Vendor: ${vendorName}`,
    threatSource: lineage,
    vulnerability:
      assessment.overallScore != null
        ? `Overall vendor score ${assessment.overallScore}/100`
        : "Unscored vendor assessment",
    category: "third_party",
    likelihood,
    impact,
    inherentRiskScore,
    treatmentOption: "mitigate",
    treatmentStatus: "planned",
    status: "open",
    reviewFrequency: "quarterly",
  });

  return "created";
}

/**
 * Bulk-ingest all completed assessments for the tenant that have not yet
 * been mirrored into the risk register.
 */
export async function ingestAllOpenAssessments(
  orgProfileId: string,
): Promise<IngestionSummary> {
  const summary: IngestionSummary = {
    scanned: 0,
    created: 0,
    skipped: 0,
    errors: [],
  };

  const candidates = await db
    .select({ id: vendorAssessments.id })
    .from(vendorAssessments)
    .where(
      and(
        eq(vendorAssessments.orgProfileId, orgProfileId),
        inArray(vendorAssessments.status, [
          "completed",
          "approved",
          "submitted",
        ]),
      ),
    );

  summary.scanned = candidates.length;

  // Fast existence check in one query: which lineages already exist?
  const existing = await db
    .select({ src: riskRegister.threatSource })
    .from(riskRegister)
    .where(
      and(
        eq(riskRegister.orgProfileId, orgProfileId),
        like(riskRegister.threatSource, `${SOURCE_PREFIX}%`),
      ),
    );
  const alreadyIngested = new Set(
    existing.map((r) => r.src).filter((s): s is string => !!s),
  );

  for (const c of candidates) {
    const lineage = `${SOURCE_PREFIX}${c.id}`;
    if (alreadyIngested.has(lineage)) {
      summary.skipped++;
      continue;
    }
    try {
      const result = await ingestVendorAssessment(orgProfileId, c.id);
      if (result === "created") summary.created++;
      else summary.skipped++;
    } catch (err) {
      summary.errors.push({
        assessmentId: c.id,
        reason: (err as Error).message,
      });
    }
  }

  logger.info(
    `[InherentRiskIngestor] tenant=${orgProfileId} scanned=${summary.scanned} ` +
      `created=${summary.created} skipped=${summary.skipped} errors=${summary.errors.length}`,
  );

  return summary;
}
