import { logger } from "../logger";
import { db } from "../db";
import { documentVersions } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import * as storage from "./productionSafetyStorage";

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
      const sensitiveKeys = ["DATABASE_URL", "FILE_ENCRYPTION_KEY", "SESSION_SECRET"];
      for (const key of sensitiveKeys) {
        if (!process.env[key]) {
          logger.error(
            `[ProductionSafety] CRITICAL: Missing ${key} in production environment. Fails [MR-011].`,
          );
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
      const logs = await db
        .select()
        .from(documentVersions)
        .where(eq(documentVersions.orgProfileId, orgProfileId))
        .orderBy(desc(documentVersions.createdAt))
        .limit(1);

      if (logs.length === 0) {
        logger.warn(
          `[ProductionSafety] No document versions (change management) found for ${orgProfileId}. Fails [MR-010].`,
        );
        return false;
      }

      logger.info(
        `[ProductionSafety] Change management audit successful. Latest version: ${logs[0].version}`,
      );
      return true;
    } catch (err) {
      logger.error(`[ProductionSafety] Change management audit failed: ${(err as Error).message}`);
      return false;
    }
  }

  /**
   * Part of MR-011 Auditor Guard.
   * Checks if an incoming request should be blocked based on auditor role logic.
   */
  isRequestBlocked(method: string, path: string): boolean {
    const isDestructive = ["POST", "PUT", "PATCH", "DELETE"].includes(method.toUpperCase());

    // Allow read-only operations
    if (!isDestructive) return false;

    // Allow internal health/audit checks
    if (path.startsWith("/api/health") || path.startsWith("/api/audit/logs")) return false;

    return true;
  }

  /**
   * Record a Change Management Event
   */
  async recordChangeEvent(params: {
    orgProfileId: string;
    documentType: string;
    documentName: string;
    version: string;
    changes: string;
  }): Promise<void> {
    await db.insert(documentVersions).values({
      orgProfileId: params.orgProfileId,
      documentType: params.documentType,
      documentName: params.documentName,
      version: params.version,
      changes: params.changes,
      status: "approved",
    });
    logger.info(
      `[ProductionSafety] Change management event recorded: ${params.documentName} v${params.version}`,
    );
  }

  // --- Kill Switch / Operations Control ---

  private readOnlyMode = { enabled: false, reason: "", enabledBy: "" };
  private disabledServices = new Set<string>();
  private activeKnownIssues: any[] = [];
  private systemWarmed = false;

  getOperationsStatus() {
    return {
      readOnlyMode: this.readOnlyMode,
      disabledServices: Array.from(this.disabledServices),
      activeKnownIssues: this.activeKnownIssues,
      systemWarmed: this.systemWarmed,
    };
  }

  enableReadOnlyMode(reason: string, enabledBy: string) {
    this.readOnlyMode = { enabled: true, reason, enabledBy };
    logger.warn(`[ProductionSafety] Read-only mode ENABLED by ${enabledBy}: ${reason}`);
  }

  disableReadOnlyMode(disabledBy: string) {
    this.readOnlyMode = { enabled: false, reason: "", enabledBy: "" };
    logger.info(`[ProductionSafety] Read-only mode DISABLED by ${disabledBy}`);
  }

  getReadOnlyState() {
    return this.readOnlyMode;
  }

  disableService(serviceId: string, reason: string, disabledBy: string) {
    this.disabledServices.add(serviceId);
    logger.warn(`[ProductionSafety] Service ${serviceId} DISABLED by ${disabledBy}: ${reason}`);
  }

  enableService(serviceId: string, enabledBy: string) {
    this.disabledServices.delete(serviceId);
    logger.info(`[ProductionSafety] Service ${serviceId} ENABLED by ${enabledBy}`);
  }

  isServiceEnabled(serviceId: string): boolean {
    return !this.disabledServices.has(serviceId);
  }

  getAllServices() {
    return Array.from(this.disabledServices); // Simplification
  }

  getDisabledServices() {
    return Array.from(this.disabledServices);
  }

  addKnownIssue(
    title: string,
    description: string,
    severity: string,
    affectedFeatures: string[],
    workaround?: string,
  ) {
    const issue = {
      id: Date.now(),
      title,
      description,
      severity,
      affectedFeatures,
      workaround,
      createdAt: new Date(),
    };
    this.activeKnownIssues.push(issue);
    logger.warn(`[ProductionSafety] Known issue ADDED: ${title} (${severity})`);
    return issue;
  }

  resolveKnownIssue(issueId: string) {
    this.activeKnownIssues = this.activeKnownIssues.filter((i) => String(i.id) !== String(issueId));
    logger.info(`[ProductionSafety] Known issue RESOLVED: ${issueId}`);
  }

  getActiveKnownIssues() {
    return this.activeKnownIssues;
  }

  markSystemWarmed() {
    this.systemWarmed = true;
    logger.info("[ProductionSafety] System marked as WARMED.");
  }
}

export const productionSafety = new ProductionSafety();
export const isRequestBlocked = productionSafety.isRequestBlocked.bind(productionSafety);
export const getOperationsStatus = productionSafety.getOperationsStatus.bind(productionSafety);
export const enableReadOnlyMode = productionSafety.enableReadOnlyMode.bind(productionSafety);
export const disableReadOnlyMode = productionSafety.disableReadOnlyMode.bind(productionSafety);
export const getReadOnlyState = productionSafety.getReadOnlyState.bind(productionSafety);
export const disableService = productionSafety.disableService.bind(productionSafety);
export const enableService = productionSafety.enableService.bind(productionSafety);
export const isServiceEnabled = productionSafety.isServiceEnabled.bind(productionSafety);
export const getAllServices = productionSafety.getAllServices.bind(productionSafety);
export const getDisabledServices = productionSafety.getDisabledServices.bind(productionSafety);
export const addKnownIssue = productionSafety.addKnownIssue.bind(productionSafety);
export const resolveKnownIssue = productionSafety.resolveKnownIssue.bind(productionSafety);
export const getActiveKnownIssues = productionSafety.getActiveKnownIssues.bind(productionSafety);
export const markSystemWarmed = productionSafety.markSystemWarmed.bind(productionSafety);
