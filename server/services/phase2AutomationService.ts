/**
 * Phase 2 Automation Service
 * 
 * Provides automation functions for:
 * - Creating remediation tasks from audit findings
 * - Creating evidence records for training completions
 * - Generating DPA records for vendors
 */

import { db } from "../db";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import {
  lifecycleTasks,
  evidenceItems,
  dataProcessingAgreements,
  type AuditFinding,
  type VendorRegistryEntry,
} from "@shared/schema";

export async function createRemediationTaskFromFinding(finding: AuditFinding) {
  if (!finding || !finding.id) {
    logger.error("[Phase2Automation] Invalid finding provided to createRemediationTaskFromFinding");
    return null;
  }

  try {
    const priorityMap: Record<string, string> = {
      critical: "critical",
      high: "high",
      medium: "medium",
      low: "low",
    };

    const [task] = await db
      .insert(lifecycleTasks)
      .values({
        title: `Remediate: ${finding.title}`,
        description: finding.correctiveAction || finding.description,
        taskType: "audit",
        lifecycleStage: "implementation",
        sourceModule: "audit_finding",
        sourceEntityId: finding.id,
        sourceEntityType: "remediation",
        priority: priorityMap[finding.severity] || "medium",
        dueDate: finding.targetRemediationDate,
        assignedTo: finding.assignedTo,
        status: "not_started",
        automatedTask: true,
      })
      .returning();

    logger.info(`[Phase2Automation] Created remediation task ${task.id} for finding ${finding.findingNumber}`);
    return task;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create remediation task:", error);
    return null;
  }
}

export async function createTrainingEvidenceRecord(
  moduleId: string,
  moduleName: string,
  userId: string,
  score: number,
  orgId: number
) {
  if (!moduleId || !moduleName || !userId || !orgId) {
    logger.error("[Phase2Automation] Missing required parameters for createTrainingEvidenceRecord");
    return null;
  }

  try {
    const orgIdStr = String(orgId);
    const completionDate = new Date();
    const expirationDate = new Date();
    expirationDate.setFullYear(expirationDate.getFullYear() + 1);

    const [evidenceRecord] = await db
      .insert(evidenceItems)
      .values({
        orgProfileId: orgIdStr,
        title: `Training Completion: ${moduleName}`,
        description: `Employee training completion certificate for module "${moduleName}". Score: ${score}%`,
        documentType: "training_record",
        uploadedBy: userId,
        uploadedAt: completionDate,
        expirationDate: expirationDate,
        tags: ["training", "compliance", "automated"],
        status: "active",
      })
      .returning();

    logger.info(`[Phase2Automation] Created training evidence record ${evidenceRecord.id} for module ${moduleId}`);
    return evidenceRecord;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to create training evidence record:", error);
    return null;
  }
}

export async function generateDpaForVendor(vendor: VendorRegistryEntry) {
  if (!vendor || !vendor.id) {
    logger.error("[Phase2Automation] Invalid vendor provided to generateDpaForVendor");
    return null;
  }

  try {
    const existingDpa = await db
      .select()
      .from(dataProcessingAgreements)
      .where(eq(dataProcessingAgreements.vendorId, vendor.id))
      .limit(1);

    if (existingDpa.length > 0) {
      logger.info(`[Phase2Automation] DPA already exists for vendor ${vendor.name}`);
      return existingDpa[0];
    }

    const effectiveDate = new Date();
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 2);

    const [dpa] = await db
      .insert(dataProcessingAgreements)
      .values({
        vendorId: vendor.id,
        agreementType: "dpa",
        version: "1.0",
        status: "draft",
        processingInstructions: `Data processing agreement for ${vendor.name}. Processing purposes: ${vendor.processingPurposes?.join(", ") || "To be defined"}.`,
        securityMeasures: vendor.certifications || [],
        subProcessorRights: "prior_written",
        auditRights: true,
        breachNotificationHours: 72,
        effectiveDate: effectiveDate,
        expiryDate: expiryDate,
      })
      .returning();

    logger.info(`[Phase2Automation] Generated DPA ${dpa.id} for vendor ${vendor.name}`);
    return dpa;
  } catch (error) {
    logger.error("[Phase2Automation] Failed to generate DPA for vendor:", error);
    return null;
  }
}

export const phase2AutomationService = {
  createRemediationTaskFromFinding,
  createTrainingEvidenceRecord,
  generateDpaForVendor,
};
