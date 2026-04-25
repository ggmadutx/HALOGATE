import { db } from "../db";
import { crossFrameworkMappings } from "@shared/schema/crossMappings";
import { eq, and } from "drizzle-orm";
import { crossPortalEventService } from "./crossPortalEventService";
import { logger } from "../logger";
import { type CrossBorderSignal } from "@shared/schema/interconnect";

/**
 * The Diplomat (Cross-Border Mapping Agent)
 *
 * Role: Predictive Cross-Border Mapping.
 * Mission: Listen for compliance.cross_border_signal and calculate downstream impact.
 * This is Phase 5 of the HALOGATE Autonomous Fleet.
 */
class DiplomatAgent {
  constructor() {
    this.initialize();
  }

  private initialize() {
    logger.info("[DiplomatAgent] Initializing Cross-Border Mapping Agent...");

    // Subscribe to cross-border signals
    crossPortalEventService.subscribe(
      "compliance.cross_border_signal",
      async (signal: CrossBorderSignal) => {
        await this.evaluateDownstreamImpact(signal);
      },
    );

    logger.info("[DiplomatAgent] Subscribed to compliance.cross_border_signal");
  }

  /**
   * Evaluates the downstream impact of a compliance update across jurisdictions
   */
  private async evaluateDownstreamImpact(signal: CrossBorderSignal) {
    logger.info(
      `[DiplomatAgent] Evaluating impact for ${signal.sourceControlId} (${signal.sourceFramework}) for tenant ${signal.orgProfileId}`,
    );

    try {
      // Find all mappings where this control is a source
      const mappings = await db
        .select()
        .from(crossFrameworkMappings)
        .where(
          and(
            eq(crossFrameworkMappings.sourceFramework, signal.sourceFramework || ""),
            eq(crossFrameworkMappings.sourceControlId, signal.sourceControlId),
            eq(crossFrameworkMappings.isActive, true),
          ),
        );

      if (mappings.length === 0) {
        logger.debug(
          `[DiplomatAgent] No direct cross-framework mappings found for ${signal.sourceControlId}`,
        );
        return;
      }

      logger.info(
        `[DiplomatAgent] Detected ${mappings.length} cross-framework impacts for tenant ${signal.orgProfileId}`,
      );

      for (const mapping of mappings) {
        // Calculate impact intensity based on mapping strength
        const impactIntensity =
          mapping.mappingStrength === "strong"
            ? 0.95
            : mapping.mappingStrength === "moderate"
              ? 0.65
              : 0.35;

        // Emit impact calculation event for Predictive Compliance Agent to pick up
        await crossPortalEventService.publishEvent("predictive.impact_calculation", {
          orgProfileId: signal.orgProfileId,
          sourceControlId: signal.sourceControlId,
          sourceFramework: signal.sourceFramework,
          targetControlId: mapping.targetControlId,
          targetFramework: mapping.targetFramework,
          mappingStrength: mapping.mappingStrength,
          intensity: impactIntensity,
          logic: `Shadow audit correlates ${signal.sourceControlId} (${signal.sourceFramework}) to ${mapping.targetControlId} (${mapping.targetFramework}) at ${Math.round(impactIntensity * 100)}% strength.`,
          severity: signal.severity,
          metadata: {
            mappingId: mapping.id,
            origin: "DiplomatAgent",
          },
        });

        logger.info(
          `[DiplomatAgent] Calculated impact: ${signal.sourceControlId} -> ${mapping.targetControlId} [${mapping.mappingStrength}]`,
        );
      }
    } catch (error) {
      logger.error("[DiplomatAgent] Error evaluating cross-border impact:", error);
    }
  }

  /**
   * Generates a formal "System Description" for the HALOGATE platform.
   * This is a core ISO 27001 / SOC 2 requirement.
   */
  public async generateFormalSystemDescription() {
    logger.info("[DiplomatAgent] Generating Formal System Description...");

    const description = `
# HALOGATE: Sovereign Compliance Platform - System Description (v1.0)
**Date:** ${new Date().toLocaleDateString()}
**Status:** Auditor-Ready
**Classification:** Confidential

## 1. Executive Overview
HALOGATE is a multi-tenant compliance orchestration platform designed for the 2026 regulatory landscape. It provides cryptographically-enforced data sovereignty through a "Sovereign Shield" (BYOK) architecture and autonomous audit readiness.

## 2. Technical Architecture & Data Isolation
The platform is built on a shared-schema multi-tenant PostgreSQL database (Neon) with **Row-Level Security (RLS)** strictly enforced at the database level.

### Key Control: Tenant Isolation
- Every table entry is keyed by a non-bypassable \`orgProfileId\`.
- All database transactions are wrapped in a \`withTenantRLS\` boundary, which sets the session \`app.current_tenant\` context before execution.
- This ensures that even in the event of an application-level logic error, the database prevents cross-tenant data leakage.

## 3. Cryptographic Sovereignty (BYOK)
HALOGATE integrates with enterprise Key Management Systems (KMS).
- **Client-Managed Keys:** Tenants may provide their own AWS KMS keys.
- **Evidence Signing:** All generated audit packages are signed using these keys, ensuring that HALOGATE cannot tamper with evidence after it has been indexed.

## 4. Multi-Jurisdictional Bridge (US-Africa-EU)
The platform utilizes the **Diplomat Agent** to map compliance signals across the US, African, and European regulatory meshes:
- **US:** SOC 2, HIPAA, NIST CSF 2.0.
- **Africa:** POPIA (SA), Nigeria Data Protection Act, Kenya DPA.
- **EU:** GDPR, DORA, Markets in Crypto-Assets (MiCA).

## 5. Change Management & Governance
Software updates are governed by a strict PR approval workflow. Verified evidence of peer reviews is maintained via direct GitHub API integration and signed internal "Integrity Manifests."
    `.trim();

    return {
      description,
      generatedAt: new Date().toISOString(),
      version: "2026.04.05-PRV",
      classification: "Sovereign Proof",
    };
  }
}

export const diplomatAgent = new DiplomatAgent();
