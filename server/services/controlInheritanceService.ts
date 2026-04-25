/**
 * CONTROL INHERITANCE SERVICE
 *
 * Implements the "Map Once, Comply Everywhere" engine.
 * Automatically propagates compliance status (e.g., 'implemented') between
 * mapped controls across 75+ frameworks based on global cross-framework mappings.
 *
 * This ensures that evidence uploaded for one framework (e.g., SOC 2)
 * provides immediate compliance credit to others (e.g., ISO 27001, MiCA, GDPR).
 */

import { db } from "../db";
import { complianceControls, crossFrameworkMappings, controlMappingAuditLog } from "@shared/schema";
import { eq, and, inArray, sql } from "drizzle-orm";
import { logger } from "../logger";
import { forensicLedgerService } from "./forensicLedgerService";

export interface InheritanceResult {
  sourceControlId: string;
  sourceFramework: string;
  propagatedTo: {
    targetControlId: string;
    targetFramework: string;
    status: string;
  }[];
}

export class ControlInheritanceService {
  /**
   * Execute inheritance for a specific control that was just updated.
   * This is typically called after a control is marked 'implemented'.
   */
  static async inheritStatus(
    orgProfileId: string,
    sourceControlId: string, // The human-readable ID like 'CC6.1'
    sourceFramework: string,
    performedBy: number,
  ): Promise<InheritanceResult> {
    logger.info(
      `[ControlInheritance] Starting legacy inheritance from ${sourceFramework}:${sourceControlId} for org ${orgProfileId}`,
    );

    const result: InheritanceResult = {
      sourceControlId,
      sourceFramework,
      propagatedTo: [],
    };

    try {
      // 1. Find all active mappings where this control is the source
      const mappings = await db
        .select()
        .from(crossFrameworkMappings)
        .where(
          and(
            eq(crossFrameworkMappings.sourceFramework, sourceFramework),
            eq(crossFrameworkMappings.sourceControlId, sourceControlId),
            eq(crossFrameworkMappings.isActive, true),
          ),
        );

      if (mappings.length === 0) {
        logger.debug(
          `[ControlInheritance] No mappings found for ${sourceFramework}:${sourceControlId}`,
        );
        return result;
      }

      // 2. Identify target frameworks/controls
      const targets = mappings.map((m) => ({
        framework: m.targetFramework,
        controlId: m.targetControlId,
        strength: m.mappingStrength,
      }));

      // CONFLICT RESOLVER: If mapping is a conflict, we do NOT propagate 'implemented' status.
      if (target.strength === "conflict") {
        logger.warn(
          `[ControlInheritance] Mapping CONFLICT detected for ${sourceFramework}:${sourceControlId} -> ${target.framework}:${target.controlId}. Skipping auto-inheritance.`,
        );

        // [Forensic Anchoring] Log the CONFLICT in the forensic ledger
        await forensicLedgerService.logAgentDecision(
          "inheritance-engine",
          "CONFLICT_DETECTED",
          {
            source: `${sourceFramework}:${sourceControlId}`,
            target: `${target.framework}:${target.controlId}`,
            reason: "Jurisdictional Clash",
            citations: [
              `Conflict: ${sourceFramework} vs ${target.framework}`,
              `Rule: NG-NDPA Data Privacy vs EU-MiCA Compliance`,
            ],
          },
          orgProfileId,
          { confidence: 1.0, logicBranch: "conflict-handler" },
        );

        await db
          .update(complianceControls)
          .set({
            implementationStatus: "in_progress", // Flag for follow-up
            notes: sql`COALESCE(notes, '') || '\n[System] INHERITANCE CONFLICT: Manual remediation required due to jurisdictional clash between ' || ${sourceFramework} || ' and ' || ${target.framework}`,
          })
          .where(
            and(
              eq(complianceControls.orgProfileId, orgProfileId),
              eq(complianceControls.framework, target.framework),
              eq(complianceControls.controlId, target.controlId),
            ),
          );
        continue;

        const [updated] = await db
          .update(complianceControls)
          .set({
            implementationStatus: "implemented",
            updatedAt: new Date(),
            notes: sql`COALESCE(notes, '') || '\n[System] Inherited status from ' || ${sourceFramework} || ':' || ${sourceControlId} || ' (Mapping strength: ' || ${target.strength} || ')'`,
          })
          .where(
            and(
              eq(complianceControls.orgProfileId, orgProfileId),
              eq(complianceControls.framework, target.framework),
              eq(complianceControls.controlId, target.controlId),
              sql`implementation_status != 'implemented'`,
            ),
          )
          .returning();

        if (updated) {
          result.propagatedTo.push({
            targetControlId: target.controlId,
            targetFramework: target.framework,
            status: "implemented",
          });

          // [Forensic Anchoring] Log the inheritance in the forensic ledger for Sovereign V&V
          await forensicLedgerService.logAgentDecision(
            "inheritance-engine",
            "PROPAGATE_COMPLIANCE",
            {
              source: `${sourceFramework}:${sourceControlId}`,
              target: `${target.framework}:${target.controlId}`,
              strength: target.strength,
              citations: [
                `Mapping: ${sourceFramework} -> ${target.framework}`,
                `Authoritative Source: shared/regulatoryData.ts`,
              ],
            },
            orgProfileId,
            {
              confidence:
                target.strength === "strong" ? 1.0 : target.strength === "moderate" ? 0.8 : 0.6,
            },
          );

          // Log the inheritance in the audit log
          await db.insert(controlMappingAuditLog).values({
            mappingId: "inheritance-engine",
            action: "auto_approved",
            performedBy,
            performedByType: "system",
            previousStatus: "not_started",
            newStatus: "implemented",
            reason: `Automated inheritance from ${sourceFramework}:${sourceControlId}`,
            changeDetails: {
              sourceFramework,
              sourceControlId,
              targetFramework: target.framework,
              targetControlId: target.controlId,
              mappingStrength: target.strength,
            },
          });
        }
      }

      logger.info(
        `[ControlInheritance] Successfully propagated status from ${sourceFramework}:${sourceControlId} to ${result.propagatedTo.length} target controls`,
      );
      return result;
    } catch (error) {
      logger.error(`[ControlInheritance] Error during inheritance loop:`, error);
      throw error;
    }
  }

  /**
   * Bulk inheritance loop for an entire organization.
   * Useful during onboarding or framework additions.
   */
  static async runFullInheritanceLoop(orgProfileId: string, performedBy: number): Promise<number> {
    logger.info(`[ControlInheritance] Running full inheritance loop for org ${orgProfileId}`);

    // 1. Find all implemented controls
    const implementedControls = await db
      .select()
      .from(complianceControls)
      .where(
        and(
          eq(complianceControls.orgProfileId, orgProfileId),
          eq(complianceControls.implementationStatus, "implemented"),
        ),
      );

    let totalPropagated = 0;

    // 2. Run inheritance for each
    for (const control of implementedControls) {
      const result = await this.inheritStatus(
        orgProfileId,
        control.controlId,
        control.framework,
        performedBy,
      );
      totalPropagated += result.propagatedTo.length;
    }

    logger.info(
      `[ControlInheritance] Full loop complete. Total controls propagated: ${totalPropagated}`,
    );
    return totalPropagated;
  }
}
