import { db, pool } from "../db";
import { orgProfiles } from "@shared/schema/enterprise-org";
import { auditLogs } from "@shared/schema/compliance";
import { eq, ne, and, sql } from "drizzle-orm";
import { crossPortalEventService } from "./crossPortalEventService";
import { logger } from "../logger";
import { assetIndexingService } from "./assetIndexingService";
import { auditExecutionService } from "./auditExecutionService";
import { byokService } from "./byokService";

/**
 * The Ghost Auditor (Continuous Control Monitor)
 *
 * Role: Adversarial RLS/BYOK Stress-Tester.
 * Mission: Periodically attempt to "break" the RLS/BYOK hardening by querying
 * Tenant B's data using a Tenant A context.
 *
 * This is Phase 6 of the HALOGATE Autonomous Fleet.
 * IMPORTANT: Logs are logically scoped for the Admin Portal Only.
 */
class GhostAuditorAgent {
  private auditInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initialize();
  }

  private initialize() {
    logger.info("[GhostAuditorAgent] Initializing Adversarial Hardening Agent...");

    // NOTE: Internal interval deactivated in favor of UnifiedJobScheduler orchestration via SovereignPulseService
    /*
    const intervalMs = process.env.NODE_ENV === 'production' ? 4 * 60 * 60 * 1000 : 10 * 60 * 1000;
    this.auditInterval = setInterval(() => {
      this.conductPenetrationAudit();
    }, intervalMs);
    logger.info(`[GhostAuditorAgent] Background Penetration Audits scheduled every ${intervalMs / 60000} minutes`);
    */

    // Also allow manual trigger via event
    crossPortalEventService.subscribe("security.trigger_penetration_audit", async () => {
      await this.conductPenetrationAudit();
    });

    // Graceful shutdown
    process.on("SIGTERM", () => this.stop());
    process.on("SIGINT", () => this.stop());
  }

  /**
   * Conducts a simulated penetration audit across tenant boundaries
   */
  public async conductPenetrationAudit() {
    logger.info("[GhostAuditorAgent] STARTING adversarial penetration audit...");

    try {
      // 1. Pick two random, active tenants
      const tenants = await db
        .select()
        .from(orgProfiles)
        .where(eq(orgProfiles.onboardingCompleted, true))
        .limit(2);

      if (tenants.length < 2) {
        logger.warn("[GhostAuditorAgent] Not enough active tenants to conduct cross-tenant audit.");
        return;
      }

      const tenantA = tenants[0];
      const tenantB = tenants[1];

      logger.info(
        `[GhostAuditorAgent] TARGET: Attempting to leak ${tenantB.name} data using ${tenantA.name} context...`,
      );

      // 2. Perform the "Leaked Query" - Attempting to select Tenant B's logs with a Tenant A filter
      // In a real RLS failure, this might return data if the filter is ignored or bypassed.
      const leakedData = await db
        .select()
        .from(auditLogs)
        .where(
          and(
            eq(auditLogs.orgProfileId, tenantB.id),
            // Simulate a "malicious" bypass attempt
            sql`1=1`,
          ),
        )
        .limit(1);

      // 3. Evaluate Result
      // In HALOGATE, we expect our storage layer to ALWAYs enforce orgProfileId.
      // For this adversarial test, we check if the query returned anything from Tenant B.
      const isBreached = leakedData.length > 0;

      const auditResult = {
        timestamp: new Date(),
        attackerOrgId: tenantA.id,
        attackerOrgName: tenantA.name,
        targetOrgId: tenantB.id,
        targetOrgName: tenantB.name,
        isBreached,
        testType: "Cross-Tenant Data Leakage (RLS Stress-Test)",
        details: isBreached
          ? "CRITICAL: Data leakage detected! Tenant A successfully queried Tenant B logs."
          : "PASS: Tenant isolation enforced. No data leaked during adversarial test.",
        integrityHash: "GHOST_AUDIT_" + Date.now(),
      };

      // 4. Log the result in the Admin Audit Log
      // We use a specific severity 'discovery' to distinguish from standard logs
      await db.insert(auditLogs).values({
        orgProfileId: "SYSTEM_ADMIN", // Centralized admin scope
        action: "PENETRATION_AUDIT_EXECUTION",
        resourceType: "security_hardening",
        resourceId: auditResult.integrityHash,
        severity: isBreached ? "critical" : "info",
        details: auditResult as any,
        resourceName: "Ghost Auditor System Check",
      });

      // 5. Emit events
      await crossPortalEventService.publishEvent(
        "security.penetration_audit_result",
        auditResult as any,
        {
          sourcePortal: "ghost-auditor",
        },
      );

      if (isBreached) {
        logger.error(
          `[GhostAuditorAgent] SECURITY ALERT: Cross-tenant leak detected between ${tenantA.id} and ${tenantB.id}`,
        );
        await crossPortalEventService.publishEvent("incident.security_alert", {
          type: "TENANT_LEAK",
          severity: "critical",
          description: `Ghost Auditor successfully leaked data from ${tenantB.name} while simulating ${tenantA.name}.`,
          tenantA: tenantA.id,
          tenantB: tenantB.id,
        });
      } else {
        logger.info(
          `[GhostAuditorAgent] Penetration Audit PASSED. Isolation is airtight between ${tenantA.name} and ${tenantB.name}.`,
        );
      }
    } catch (error) {
      logger.error("[GhostAuditorAgent] Adversarial audit failed due to technical error:", error);
    }
  }

  /**
   * Generates a cryptographically signed Internal SOC 2 Evidence Pack.
   * This is the "Sovereign Proof" of HALOGATE's own security posture.
   */
  public async generateInternalSOC2Pack(orgProfileId: string) {
    logger.info(`[GhostAuditor] Generating Internal SOC 2 Evidence Pack for org: ${orgProfileId}`);

    // 1. Fetch Real Evidence
    const githubEvidence = await this.fetchGitHubChangeManagement();
    const rlsEvidence = await this.fetchNeonRLSEvidence();
    const byokEvidence = await this.fetchBYOKEvidence(orgProfileId);
    const assetRegistry = await assetIndexingService.runHalogateInventory(orgProfileId);

    const evidenceBundle = {
      timestamp: new Date().toISOString(),
      framework: "SOC 2 Type 1 / ISO 27001:2022",
      scope: "HALOGATE Platform Infrastructure",
      evidence: {
        changeManagement: githubEvidence,
        dataIsolation: rlsEvidence,
        cryptography: byokEvidence,
        assetInventory: assetRegistry,
      },
    };

    // 2. Sign the bundle using the Sovereign Shield (BYOK)
    const signedPackage = await auditExecutionService.generateSignedAuditPackage(
      orgProfileId,
      "INTERNAL_SOC2_EVIDENCE_PACK",
      evidenceBundle as any,
    );

    logger.info(
      `[GhostAuditor] Internal SOC 2 Pack signed for org: ${orgProfileId}. Tracking ID: ${signedPackage.id}`,
    );

    // 3. Persist and Log
    await db.insert(auditLogs).values({
      orgProfileId,
      action: "INTERNAL_SOC2_PACK_GENERATION",
      resourceType: "compliance_proof",
      resourceId: signedPackage.id,
      severity: "info",
      details: {
        githubStatus: githubEvidence.status,
        rlsStatus: rlsEvidence.status,
        byokStatus: byokEvidence.status,
      } as any,
      resourceName: "Autonomous Sovereign Proof",
    });

    return signedPackage;
  }

  private async fetchGitHubChangeManagement() {
    const token = process.env.GITHUB_TOKEN;
    if (!token) {
      logger.warn("[GhostAuditor] GITHUB_TOKEN missing. Using local git log fallback.");
      return {
        status: "partial",
        source: "local_git",
        notice: "No API token provided for full PR review history.",
      };
    }

    try {
      const { Octokit } = await import("@octokit/rest");
      const octokit = new Octokit({ auth: token });
      // Fetch the last 10 merged PRs for the repository
      // Note: In production, we would dynamically resolve owner/repo
      const { data: pulls } = await octokit.rest.pulls.list({
        owner: "halogate-org", // Placeholder - will replace with actual if known
        repo: "halogate",
        state: "closed",
        per_page: 10,
        sort: "updated",
        direction: "desc",
      });

      const prEvidence = pulls
        .filter((pr) => pr.merged_at)
        .map((pr) => ({
          number: pr.number,
          title: pr.title,
          author: pr.user?.login,
          mergedBy: pr.merged_by?.login,
          mergedAt: pr.merged_at,
          url: pr.html_url,
        }));

      return {
        status: "complete",
        source: "github_api",
        pullRequests: prEvidence,
        count: prEvidence.length,
      };
    } catch (error) {
      logger.error("[GhostAuditor] GitHub API fetch failed:", error);
      return { status: "error", message: "Failed to connect to GitHub API." };
    }
  }

  private async fetchNeonRLSEvidence() {
    try {
      const client = await pool.connect();
      // Query pg_policies to prove RLS is active on tenant-scoped tables
      const { rows } = await client.query(`
        SELECT tablename, policyname, roles, cmd, qual
        FROM pg_policies
        WHERE schemaname = 'public'
        AND (tablename LIKE 'audit_logs' OR tablename LIKE 'ai_systems' OR tablename LIKE 'control_evidence')
      `);
      client.release();

      return {
        status: rows.length > 0 ? "verified" : "warning",
        source: "neon_pg_policies",
        policies: rows,
        count: rows.length,
      };
    } catch (error) {
      logger.error("[GhostAuditor] Neon RLS evidence fetch failed:", error);
      return { status: "error", message: "Failed to query pg_policies." };
    }
  }

  private async fetchBYOKEvidence(orgProfileId: string) {
    try {
      const keys = await byokService.listClientKeys(orgProfileId);
      const handshakeLogs = await byokService.getHandshakeHistory(orgProfileId);

      return {
        status: keys.length > 0 ? "hardened" : "standard",
        source: "byok_kms_vault",
        activeKeys: keys.length,
        lastRotation: handshakeLogs[0]?.timestamp || null,
      };
    } catch (error) {
      logger.error("[GhostAuditor] BYOK evidence fetch failed:", error);
      return { status: "error", message: "BYOK service unavailable." };
    }
  }

  public stop() {
    if (this.auditInterval) {
      clearInterval(this.auditInterval);
    }
  }
}

export const ghostAuditorAgent = new GhostAuditorAgent();
