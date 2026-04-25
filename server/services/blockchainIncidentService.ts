/**
 * Blockchain Incident Service
 *
 * Shared service for creating compliance incidents from blockchain alerts.
 * Used by both the API route and autonomous chain agents to avoid circular dependencies.
 */

import { db } from "../db";
import { logger } from "../logger";
import { incidentRecords } from "@shared/schema-certification-gaps";
import { automationLogs } from "@shared/schema";

export async function createIncidentFromBlockchainAlert(
  orgProfileId: string,
  alertType: string,
  severity: string,
  description: string,
  chainNetwork?: string,
  alertData?: Record<string, unknown>,
): Promise<{ incidentId: string } | null> {
  try {
    const [incident] = await db
      .insert(incidentRecords)
      .values({
        orgProfileId,
        title: `Blockchain Alert: ${alertType.replace(/_/g, " ")}`,
        description,
        severity,
        status: "detected",
        category: "blockchain_compliance",
        detectedAt: new Date(),
      })
      .returning();

    try {
      await db.insert(automationLogs).values({
        ruleId: "onchain-alert-incident-creation",
        orgProfileId,
        triggerEvent: `onchain_alert_${alertType}`,
        triggerData: {
          alertType,
          chainNetwork: chainNetwork || "unknown",
          severity,
          description,
          alertData: alertData || {},
        },
        actionTaken: "create_incident",
        resultData: {
          incidentId: incident.id,
          status: "detected",
          link: "/incident-hub?tab=response",
        },
        success: true,
      });
    } catch (logError) {
      logger.warn("[BlockchainIncidentService] Failed to log incident to automation_logs", {
        logError,
      });
    }

    logger.info(
      `[BlockchainIncidentService] Created incident ${incident.id} for ${alertType} alert`,
    );
    return { incidentId: incident.id };
  } catch (error) {
    logger.error("[BlockchainIncidentService] Failed to create incident from blockchain alert", {
      error,
    });
    return null;
  }
}
