/**
 * Compliance Benchmarking Service
 *
 * Provides anonymous cross-tenant compliance score percentiles grouped by
 * industry. Lets organisations see where they rank against peers without
 * exposing any individual org's data.
 *
 * Data source: compliance_scores table (already populated by the daily
 * predictive analytics run and audit readiness calculator).
 *
 * Privacy guarantees:
 *   - Minimum cohort size of 5 orgs before returning percentile data
 *   - Only overall scores are aggregated — no framework-level details
 *   - No org IDs, names, or identifiers in output
 */

import { db } from "../db";
import { complianceScores, orgProfiles } from "@shared/schema";
import { eq, sql, and, isNotNull } from "drizzle-orm";
import { logger } from "../logger";

const MIN_COHORT_SIZE = 5; // don't reveal percentiles for tiny cohorts

export interface IndustryBenchmark {
  industry: string;
  cohortSize: number;
  percentiles: {
    p25: number;
    p50: number;
    p75: number;
    p90: number;
  };
  average: number;
}

export interface OrgBenchmarkResult {
  orgScore: number | null;
  industry: string;
  benchmark: IndustryBenchmark | null;
  percentileRank: number | null; // 0–100: what % of peers this org outscores
  message: string;
}

export interface PlatformBenchmarkSummary {
  industries: IndustryBenchmark[];
  totalOrgsInDataset: number;
  calculatedAt: string;
}

class BenchmarkingService {
  /**
   * Returns industry-level percentile benchmarks across all frameworks.
   * Used by the platform admin dashboard.
   */
  async getPlatformBenchmarks(): Promise<PlatformBenchmarkSummary> {
    // Aggregate: average overall_score per org (across all their frameworks)
    const rows = await db.execute(sql`
      SELECT
        op.industry,
        op.id AS org_id,
        AVG(cs.overall_score)::int AS avg_score
      FROM compliance_scores cs
      JOIN org_profiles op ON op.id = cs.org_profile_id
      WHERE cs.overall_score IS NOT NULL
        AND op.industry IS NOT NULL
      GROUP BY op.industry, op.id
    `);

    const orgRows = (rows.rows || rows) as Array<{
      industry: string;
      org_id: string;
      avg_score: number;
    }>;

    // Group by industry
    const byIndustry = new Map<string, number[]>();
    for (const row of orgRows) {
      if (!byIndustry.has(row.industry)) byIndustry.set(row.industry, []);
      byIndustry.get(row.industry)!.push(Number(row.avg_score));
    }

    const industries: IndustryBenchmark[] = [];
    for (const [industry, scores] of byIndustry.entries()) {
      if (scores.length < MIN_COHORT_SIZE) continue;
      industries.push(this.buildBenchmark(industry, scores));
    }

    industries.sort((a, b) => b.cohortSize - a.cohortSize);

    return {
      industries,
      totalOrgsInDataset: orgRows.length,
      calculatedAt: new Date().toISOString(),
    };
  }

  /**
   * Returns the percentile rank for a specific org within its industry cohort.
   */
  async getOrgBenchmark(orgProfileId: string): Promise<OrgBenchmarkResult> {
    // Get this org's industry and average score
    const [orgProfile] = await db
      .select({ industry: orgProfiles.industry })
      .from(orgProfiles)
      .where(eq(orgProfiles.id, orgProfileId));

    if (!orgProfile?.industry) {
      return {
        orgScore: null,
        industry: "unknown",
        benchmark: null,
        percentileRank: null,
        message: "Industry not set on organisation profile.",
      };
    }

    const [orgScoreRow] = await db.execute(sql`
      SELECT AVG(overall_score)::int AS avg_score
      FROM compliance_scores
      WHERE org_profile_id = ${orgProfileId}
        AND overall_score IS NOT NULL
    `);
    const orgScore = Number((orgScoreRow as any)?.avg_score ?? null) || null;

    if (orgScore === null) {
      return {
        orgScore: null,
        industry: orgProfile.industry,
        benchmark: null,
        percentileRank: null,
        message:
          "No compliance score data yet. Complete a framework assessment to see your benchmark.",
      };
    }

    // Get all peers in the same industry
    const peerRows = await db.execute(sql`
      SELECT op.id AS org_id, AVG(cs.overall_score)::int AS avg_score
      FROM compliance_scores cs
      JOIN org_profiles op ON op.id = cs.org_profile_id
      WHERE op.industry = ${orgProfile.industry}
        AND cs.overall_score IS NOT NULL
      GROUP BY op.id
    `);

    const peerScores = ((peerRows.rows || peerRows) as any[])
      .map((r) => Number(r.avg_score))
      .filter((s) => !isNaN(s));

    if (peerScores.length < MIN_COHORT_SIZE) {
      return {
        orgScore,
        industry: orgProfile.industry,
        benchmark: null,
        percentileRank: null,
        message: `Not enough peers in "${orgProfile.industry}" for a statistically meaningful comparison (minimum ${MIN_COHORT_SIZE}).`,
      };
    }

    const benchmark = this.buildBenchmark(orgProfile.industry, peerScores);
    const below = peerScores.filter((s) => s < orgScore).length;
    const percentileRank = Math.round((below / peerScores.length) * 100);

    return {
      orgScore,
      industry: orgProfile.industry,
      benchmark,
      percentileRank,
      message: `Your compliance score ranks in the ${percentileRank}th percentile among ${peerScores.length} ${orgProfile.industry} organisations.`,
    };
  }

  private buildBenchmark(industry: string, scores: number[]): IndustryBenchmark {
    const sorted = [...scores].sort((a, b) => a - b);
    const n = sorted.length;
    const pct = (p: number) => sorted[Math.min(Math.floor(p * n), n - 1)];
    const average = Math.round(scores.reduce((s, v) => s + v, 0) / n);

    return {
      industry,
      cohortSize: n,
      percentiles: { p25: pct(0.25), p50: pct(0.5), p75: pct(0.75), p90: pct(0.9) },
      average,
    };
  }
}

export const benchmarkingService = new BenchmarkingService();
