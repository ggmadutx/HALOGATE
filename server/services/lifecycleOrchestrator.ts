import { logger } from "../logger";
import { db } from "../db";
import { privacyControls, controlEvidence } from "@shared/schema/privacy";
import { crossPortalEventService } from "./crossPortalEventService";
import { eq, inArray, and, not } from "drizzle-orm";

/**
 * Unified Lifecycle Engine (Evidence-Once)
 *
 * Implements the "Top-Notch" pattern of orchestrating compliance data.
 * When evidence is linked to one control, it automatically maps to equivalents.
 */
class LifecycleOrchestrator {
  constructor() {
    this.initialize();
  }

  private initialize() {
    logger.info("[LifecycleOrchestrator] Unified Engine active. Listening for Evidence triggers.");

    // Subscribe to evidence upload lifecycle
    crossPortalEventService.subscribe("evidence.uploaded", (payload) =>
      this.handleEvidenceUpload(payload),
    );
  }

  /**
   * Evidence-Once Pattern: Maps uploaded evidence to related frameworks.
   */
  public async handleEvidenceUpload(payload: any) {
    const { evidenceId, primaryControlId, orgId } = payload;
    logger.info(
      `[LifecycleOrchestrator] Orchestrating cross-framework mapping for Evidence [${evidenceId}]`,
    );

    // 1. Fetch the primary control to find its framework mapping
    const primaryControl = await db.query.privacyControls.findFirst({
      where: eq(privacyControls.id, primaryControlId),
    });

    if (!primaryControl?.frameworkMapping) {
      logger.warn(
        `[LifecycleOrchestrator] Primary control [${primaryControlId}] has no mapping. Skipping auto-link.`,
      );
      return;
    }

    const mappingId = primaryControl.frameworkMapping;

    // 2. Find all equivalent controls sharing the same mapping ID but in different frameworks
    // Example: SOC2.TS-1.1 and NDPA.ART-24 share the mapping 'CM-101'
    const equivalentControls = await db
      .select()
      .from(privacyControls)
      .where(
        and(
          eq(privacyControls.orgProfileId, orgId),
          eq(privacyControls.frameworkMapping, mappingId),
          not(eq(privacyControls.id, primaryControlId)), // Skip the original
        ),
      );

    if (equivalentControls.length === 0) {
      logger.info(`[LifecycleOrchestrator] Found 0 equivalent controls for [${mappingId}].`);
      return;
    }

    // 3. Automatically create evidence links (control_evidence entries)
    logger.info(
      `[LifecycleOrchestrator] Auto-linking Evidence [${evidenceId}] to ${equivalentControls.length} equivalent controls.`,
    );

    // In production, we'd copy the original evidence entry but swap the controlId
    const originalEvidence = await db.query.controlEvidence.findFirst({
      where: eq(controlEvidence.id, evidenceId),
    });

    if (!originalEvidence) return;

    for (const control of equivalentControls) {
      await db.insert(controlEvidence).values({
        orgProfileId: orgId,
        controlId: control.id,
        artifactType: originalEvidence.artifactType,
        artifactName: originalEvidence.artifactName,
        artifactPath: originalEvidence.artifactPath,
        description: `Auto-mapped from [${primaryControl.controlId}] via Evidence-Once logic.`,
        uploadedBy: originalEvidence.uploadedBy,
      });

      // 4. Update the control status to 'implemented' if it was empty
      if (control.status === "not_implemented") {
        await db
          .update(privacyControls)
          .set({ status: "implemented", updatedAt: new Date() })
          .where(eq(privacyControls.id, control.id));
      }
    }

    // 5. Build reflected state event for Global Observer
    await crossPortalEventService.publishEvent(
      "compliance.global_state_reflected",
      {
        mappingId,
        linkedControls: equivalentControls.map((c) => c.controlId),
        autoMapped: true,
      },
      { sourceUserId: "AGENT:lifecycle_orchestrator", sourcePortal: "compliance-hub" },
    );
  }
}

export const lifecycleOrchestrator = new LifecycleOrchestrator();
