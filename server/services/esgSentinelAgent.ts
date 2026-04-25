import { logger } from "../logger";
import { crossPortalEventService } from "./crossPortalEventService";
import { db } from "../db";
import { esgMetrics } from "@shared/schema/esg";
import { eq } from "drizzle-orm";

/**
 * ESG & Ethics Sentinel Agent (Social Responsibility)
 *
 * Tracks carbon footprint, diversity data, and supply chain ethics.
 * Links labor laws in Nigeria with corporate governance in the EU.
 */
class ESGSentinelAgent {
  constructor() {
    this.initialize();
  }

  private initialize() {
    logger.info("[ESGSentinel] ESG & Ethics monitoring active.");

    // Subscribe to ESG updates
    crossPortalEventService.subscribe("customer.activity", (p) =>
      this.calculateEthicalHealth(p.orgId),
    );
  }

  /**
   * Logic: Ensure every vendor meets ethical standards
   */
  public async calculateEthicalHealth(orgId: string) {
    logger.info(`[ESGSentinel] Recalculating Ethical Health Score for [${orgId}]`);

    const metrics = await db
      .select()
      .from(esgMetrics)
      .where(eq(esgMetrics.orgProfileId, orgId))
      .limit(1);
    if (!metrics.length) return;

    const metric = metrics[0];
    let score = 100;

    // Deduct for labor violations
    score -= (Number(metric.laborViolationsCount) || 0) * 10;

    // Bonus for diversity
    if (Number(metric.diversityScore) > 75) score += 5;

    // Carbon footprint penalty (2026 threshold: 500 MT)
    if (Number(metric.carbonFootprint) > 500) score -= 10;

    await db
      .update(esgMetrics)
      .set({
        ethicalHealthScore: Math.max(0, Math.min(100, score)),
        updatedAt: new Date(),
      })
      .where(eq(esgMetrics.orgProfileId, orgId));

    logger.info(`[ESGSentinel] Final Ethical Health Score for [${orgId}]: ${score}`);

    // High-impact hook: Cross-border labor law linking
    this.checkLaborLawSynergy(orgId, metric.jurisdictionalLaborCompliance || []);
  }

  private checkLaborLawSynergy(orgId: string, compliance: string[]) {
    const isNGCompliant = compliance.includes("NG_MINIMUM_WAGE_COMPLIANT");
    const isEUCompliant = compliance.includes("EU_WHISTLEBLOWER_PROTECTED");

    if (isNGCompliant && isEUCompliant) {
      logger.info(
        `[ESGSentinel] Cross-border labor synergy verified for [${orgId}]. Bridges US-Africa-EU Ethical Standards.`,
      );
    }
  }
}

export const esgSentinelAgent = new ESGSentinelAgent();
