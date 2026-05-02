import { logger } from "../logger";
import { db, withPlatformContext } from "../db";
import { orgProfiles } from "@shared/schema/enterprise-org";
import { auditLogs } from "@shared/schema/compliance";
import { eq } from "drizzle-orm";
import { ghostAuditorAgent } from "./ghostAuditorAgent";
import { assetIndexingService } from "./assetIndexingService";
import { sovereigntyPulseAgent } from "./sovereigntyPulseAgent";
import { registerScheduledJob } from "./unifiedJobScheduler";

/**
 * Sovereign Pulse Service
 *
 * The central heartbeat of HALOGATE's autonomous compliance engine.
 * Orchestrates periodic checks across GhostAuditor, AssetIndexing, and
 * Jurisdictional Sovereignty verification.
 *
 * SOC 2 / GDPR / NDPA Compliance
 */
export class SovereignPulseService {
  private static instance: SovereignPulseService;
  private isPulseRunning = false;

  private constructor() {
    this.initialize();
  }

  public static getInstance(): SovereignPulseService {
    if (!SovereignPulseService.instance) {
      SovereignPulseService.instance = new SovereignPulseService();
    }
    return SovereignPulseService.instance;
  }

  private initialize() {
    logger.info("[SovereignPulse] Initializing Orchestrator...");

    // Register the pulse with the Unified Scheduler
    // Production: Every 4 hours (0 */4 * * *)
    // Local/Dev: Every 5 minutes (*/5 * * * *)
    const schedule = process.env.NODE_ENV === "production" ? "0 */4 * * *" : "*/5 * * * *";

    registerScheduledJob(
      "SOVEREIGN_PULSE_HEARTBEAT",
      schedule,
      async () => {
        await this.performPulse();
      },
      {
        description: "Orchestrates periodic compliance monitoring and RLS stress-testing.",
        priority: "high",
        category: "compliance",
        retryOnFailure: true,
      },
    );

    logger.info(`[SovereignPulse] Heartbeat registered with schedule: ${schedule}`);
  }

  /**
   * Performs the unified compliance pulse
   */
  public async performPulse() {
    if (this.isPulseRunning) {
      logger.warn("[SovereignPulse] Pulse already in progress, skipping...");
      return;
    }

    const pulseId = `PULSE_${Date.now()}`;
    this.isPulseRunning = true;
    logger.info(`[SovereignPulse] STARTING Heartbeat Pulse [${pulseId}]...`);

    try {
      // 1. Ghost Auditor: Adversarial Penetration Audit (Cross-Tenant RLS Check)
      logger.info("[SovereignPulse] Triggering Ghost Auditor Penetration Test...");
      await ghostAuditorAgent.conductPenetrationAudit();

      // 2. Asset Indexing: Platform Inventory (Capabilities & Agents)
      logger.info("[SovereignPulse] Triggering System Asset Inventory...");
      // For the pulse, we perform a global inventory under the SYSTEM_ADMIN scope
      await assetIndexingService.runHalogateInventory("SYSTEM_ADMIN");

      // 3. Sovereignty Check: Jurisdictional Residency Verification
      // Iterate over active orgs and verify residency nodes
      logger.info("[SovereignPulse] Verifying Jurisdictional Sovereignty...");
      const activeOrgs = await withPlatformContext(async (tx) => {
        return tx
          .select()
          .from(orgProfiles)
          .where(eq(orgProfiles.onboardingCompleted, true))
          .limit(10);
      });

      for (const org of activeOrgs) {
        const jurisdiction = sovereigntyPulseAgent.mapOrgToJurisdiction(org);
        // Simulate checking against current "logical" node
        // In a real environment, this would resolve the actual compute region
        const currentNode = jurisdiction === "NG" ? "US-EAST-01" : "EU-FRANKFURT-01"; // Intentional warning for NG
        await sovereigntyPulseAgent.verifySovereignty(org.id, jurisdiction, currentNode);
      }

      // 4. Log the completion of the pulse
      await withPlatformContext(async (tx) => {
        await tx.insert(auditLogs).values({
          orgProfileId: "SYSTEM_ADMIN",
          action: "SOVEREIGN_PULSE_COMPLETE",
          resourceType: "automation_service",
          resourceId: pulseId,
          severity: "info",
          details: {
            pulseId,
            timestamp: new Date().toISOString(),
            status: "healthy",
            verifiedOrgs: activeOrgs.length,
          } as any,
          resourceName: "Sovereign Compliance Heartbeat",
        });
      });

      logger.info(`[SovereignPulse] Heartbeat Pulse [${pulseId}] COMPLETED successfully.`);
    } catch (error) {
      logger.error(`[SovereignPulse] Heartbeat Pulse [${pulseId}] FAILED:`, error);

      await withPlatformContext(async (tx) => {
        await tx.insert(auditLogs).values({
          orgProfileId: "SYSTEM_ADMIN",
          action: "SOVEREIGN_PULSE_FAILURE",
          resourceType: "automation_service",
          resourceId: pulseId,
          severity: "critical",
          details: {
            pulseId,
            error: error instanceof Error ? error.message : "Unknown error",
            timestamp: new Date().toISOString(),
          } as any,
          resourceName: "Sovereign Compliance Heartbeat",
        });
      });
    } finally {
      this.isPulseRunning = false;
    }
  }

  /**
   * Manual trigger for on-demand pulses
   */
  public async triggerPulseManually() {
    logger.info("[SovereignPulse] Manual trigger received.");
    await this.performPulse();
  }
}

export const sovereignPulseService = SovereignPulseService.getInstance();
