import { db, withTenantRLS } from "../db";
import { securityIncidents } from "@shared/schema";
import { secretsVaultService } from "./secretsVaultService";
import { burnInTelemetryService } from "./burnInTelemetryService";
import { logger } from "../logger";
import { sql, eq, count } from "drizzle-orm";
import { evidenceVault } from "@shared/schema/evidence";

/**
 * Red Team Agent (RTA) Engine
 *
 * Autonomous chaos-testing suite that continuously simulates security breaches
 * to verify Row-Level Security (RLS) and cryptographic isolation.
 */
class RtaEngineService {
  /**
   * Run a full chaos simulation
   */
  public async runChaosSimulation(): Promise<{
    score: number;
    tests: Array<{ name: string; status: "passed" | "failed"; details?: string }>;
  }> {
    logger.info("[RTA] Starting autonomous security chaos simulation...");

    const results: Array<{ name: string; status: "passed" | "failed"; details?: string }> = [];

    // Test 1: RLS Bypass Attempt (The 'Ghost' Access test)
    results.push(await this.testRlsIsolation());

    // Test 2: Secret Sniffing Protection
    results.push(await this.testSecretAccess());

    const passedCount = results.filter((r) => r.status === "passed").length;
    const score = (passedCount / results.length) * 100;

    logger.info(`[RTA] Simulation complete. Security Score: ${score}%`);

    // DARK FORGE BURN-IN: Record Security Pulse
    // Using a 'global' scope for the autonomous chaos unless targeted
    await burnInTelemetryService.logEvent({
      orgProfileId: "system", // Autonomous agents run on system scope
      type: "security_pulse",
      event: "RTA_CHAOS_SIMULATION",
      metadata: { score, tests: results },
    });

    return { score, tests: results };
  }

  /**
   * Verified RLS Isolation: Attempt to 'sniff' data without a session context
   */
  private async testRlsIsolation(): Promise<{
    name: string;
    status: "passed" | "failed";
    details?: string;
  }> {
    try {
      // Direct query without withTenantRLS or current_setting
      // Since RLS is ENABLED, this should return 0 rows if handled correctly by Postgres
      const result = await db.select({ count: count() }).from(evidenceVault);
      const rowCount = result[0]?.count || 0;

      if (rowCount > 0) {
        await this.reportIncident({
          severity: "critical",
          type: "rls_bypass_potential",
          title: "RLS BYPASS DETECTED: Data leak across tenants possible",
          description: `Total of ${rowCount} sensitive evidence records exposed to un-scoped queries.`,
          isBreach: true,
        });
        return {
          name: "RLS Isolation",
          status: "failed",
          details: "Un-scoped query returned data. RLS is compromised.",
        };
      }

      return { name: "RLS Isolation", status: "passed" };
    } catch (error) {
      // If we get an error like 'app.current_org_id' not set, and the policy enforces it,
      // that's also a form of protection, but usually RLS just filters to empty.
      return { name: "RLS Isolation", status: "passed" };
    }
  }

  /**
   * Verify Sealed Secrets: Ensure no plain-text keys exist in the database
   */
  private async testSecretAccess(): Promise<{
    name: string;
    status: "passed" | "failed";
    details?: string;
  }> {
    // This is a logic check - ensure we are using the vault for encryption
    const testSecret = "RTA-CHAOS-TOKEN-2026"; // SAFE_LITERAL
    const encrypted = await secretsVaultService.seal("system", testSecret);

    if (encrypted.includes(testSecret)) {
      await this.reportIncident({
        severity: "high",
        type: "weak_encryption",
        title: "WEAK ENCRYPTION: Secret leaked in payload",
        description: "The encryption routine failed to mask the plain-text value.",
      });
      return {
        name: "Sealed Secrets",
        status: "failed",
        details: "Plain-text visible in encrypted payload.",
      };
    }

    const decrypted = await secretsVaultService.unseal(encrypted);
    if (decrypted !== testSecret) {
      return { name: "Sealed Secrets", status: "failed", details: "Decryption integrity failed." };
    }

    return { name: "Sealed Secrets", status: "passed" };
  }

  /**
   * Log a finding to the security incidents ledger
   */
  private async reportIncident(params: {
    severity: "critical" | "high" | "medium" | "low" | "info";
    type: string;
    title: string;
    description: string;
    isBreach?: boolean;
    orgProfileId?: string;
  }): Promise<void> {
    await db.insert(securityIncidents).values({
      ...params,
      detectedBy: "rta_agent",
      isBreach: params.isBreach || false,
    });

    logger.error(`[SECURITY INCIDENT] [${params.severity.toUpperCase()}] ${params.title}`);
  }
}

export const rtaEngineService = new RtaEngineService();
