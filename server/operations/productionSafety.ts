import { logger } from "../logger";
import { db } from "../db";
import { documentVersions } from "../../shared/schema/security";
import { eq, desc } from "drizzle-orm";

/**
 * Production Safety Operations
 * 
 * Enforcing change management controls (MR-010)
 * and environment separation guards (MR-011).
 */
export class ProductionSafety {
  /**
   * Validate the production environment configuration.
   * This is part of the "Sovereign Tier" environment-separation circuit (MR-011).
   */
  async validateProductionConfig(): Promise<void> {
    const isProduction = process.env.NODE_ENV === "production";
    
    logger.info(`[ProductionSafety] Validating environment: ${process.env.NODE_ENV || "not_set"}`);

    if (isProduction) {
      const sensitiveKeys = ["DATABASE_URL", "ENCRYPTION_KEY", "JWT_SECRET"];
      for (const key of sensitiveKeys) {
        if (!process.env[key]) {
          logger.error(`[ProductionSafety] CRITICAL: Missing ${key} in production environment. Fails [MR-011].`);
          throw new Error(`Production environment configuration error: Missing ${key}`);
        }
      }
      logger.info("[ProductionSafety] Production environment configuration validated.");
    } else if (!process.env.NODE_ENV) {
      logger.warn("[ProductionSafety] NODE_ENV is not set. Fails [MR-011] strict check.");
    }
  }

  /**
   * Verify change management logs for high-integrity operations.
   * Part of MR-010 requirements.
   */
  async verifyChangeManagementAudit(orgProfileId: string): Promise<boolean> {
    logger.info(`[ProductionSafety] Verifying change management logs for org ${orgProfileId}...`);

    try {
      const logs = await db.select()
        .from(documentVersions)
        .where(eq(documentVersions.orgProfileId, orgProfileId))
        .orderBy(desc(documentVersions.createdAt))
        .limit(1);

      if (logs.length === 0) {
        logger.warn(`[ProductionSafety] No document versions (change management) found for ${orgProfileId}. Fails [MR-010].`);
        return false;
      }

      logger.info(`[ProductionSafety] Change management audit successful. Latest version: ${logs[0].version}`);
      return true;
    } catch (err) {
      logger.error(`[ProductionSafety] Change management audit failed: ${(err as Error).message}`);
      return false;
    }
  }

  /**
   * Record a Change Management Event
   */
  async recordChangeEvent(params: {
    orgProfileId: string;
    documentType: string;
    title: string;
    version: string;
    changeLog: string;
  }): Promise<void> {
    await db.insert(documentVersions).values({
      orgProfileId: params.orgProfileId,
      documentType: params.documentType,
      title: params.title,
      version: params.version,
      changeLog: params.changeLog,
      status: "approved",
    });
    logger.info(`[ProductionSafety] Change management event recorded: ${params.title} v${params.version}`);
  }
}

export const initializeProductionSafety = new ProductionSafety();
