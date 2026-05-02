import { db } from "../db";
import { frameworkAssessments, orgProfiles } from "@shared/schema";
import { eq, sql, desc, avg, count } from "drizzle-orm";
import { logger } from "../logger";

export class GlobalComplianceService {
  /**
   * Get platform-wide compliance statistics
   */
  static async getGlobalComplianceMetrics() {
    try {
      const stats = await db
        .select({
          avgScore: avg(sql`CAST(${frameworkAssessments.compliancePercentage} AS NUMERIC)`),
          totalAssessments: count(frameworkAssessments.id),
          totalGaps: sql<number>`SUM(${frameworkAssessments.controlsNotImplemented})`,
          criticalFindings: sql<number>`SUM(${frameworkAssessments.criticalFindings})`,
        })
        .from(frameworkAssessments);

      const [metrics] = stats;
      return {
        averageReadiness: Math.round(Number(metrics.avgScore || 0)),
        totalAssessments: Number(metrics.totalAssessments || 0),
        totalGapsIdentified: Number(metrics.totalGaps || 0),
        criticalFindingsTrend: Number(metrics.criticalFindings || 0),
      };
    } catch (error) {
      logger.error("Error fetching global compliance metrics:", error);
      throw error;
    }
  }

  /**
   * Aggregate gap trends across all tenants to find the most common control failures
   */
  static async getCommonGapsTrends(limit = 10) {
    try {
      // Postgres magic to expand gap_analysis array and count controlId occurrences where status = 'missing'
      const query = sql`
        SELECT 
          gap->>'controlId' as "controlId",
          COUNT(*) as "occurrenceCount",
          gap->>'reasoning' as "sampleReasoning"
        FROM ${frameworkAssessments},
        jsonb_array_elements(${frameworkAssessments.gapAnalysis}) gap
        WHERE gap->>'status' = 'missing'
        GROUP BY gap->>'controlId', gap->>'reasoning'
        ORDER BY "occurrenceCount" DESC
        LIMIT ${limit}
      `;

      const result = await db.execute(query);
      return result.rows.map((row) => ({
        controlId: row.controlId,
        occurrenceCount: Number(row.occurrenceCount),
        sampleReasoning: row.sampleReasoning,
      }));
    } catch (error) {
      logger.error("Error fetching common gaps trends:", error);
      throw error;
    }
  }

  /**
   * Get benchmarking data: Tenant compliance vs Platform Average
   */
  static async getTenantComplianceBenchmarks() {
    try {
      const results = await db
        .select({
          orgProfileId: orgProfiles.id,
          orgName: orgProfiles.name,
          readinessScore: sql<number>`CAST(${frameworkAssessments.compliancePercentage} AS NUMERIC)`,
          framework: frameworkAssessments.framework,
          lastAnalysis: frameworkAssessments.updatedAt,
        })
        .from(frameworkAssessments)
        .innerJoin(orgProfiles, eq(frameworkAssessments.orgProfileId, orgProfiles.id))
        .orderBy(desc(frameworkAssessments.compliancePercentage))
        .limit(50);

      return results;
    } catch (error) {
      logger.error("Error fetching tenant compliance benchmarks:", error);
      throw error;
    }
  }
}
