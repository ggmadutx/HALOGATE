import { forensicLedgerService } from "./forensicLedgerService";
import { logger } from "../logger";

/**
 * Forensic Stress Tester
 *
 * Validates the platform's cryptographic integrity by simulating high-frequency
 * agentic decisions and verifying the resulting hash chain.
 */
class ForensicStressTester {
  /**
   * Runs an integrity stress test
   * @param iterations Number of decisions to simulate
   * @param orgProfileId Target organization
   */
  public async runIntegrityTest(
    iterations: number = 100,
    orgProfileId: string = "STRESS_TEST_ORG",
  ): Promise<{
    durationMs: number;
    finalHash: string;
    integrityVerified: boolean;
    anomalies: number;
  }> {
    logger.info(`[StressTester] Initiating Forensic Integrity Test (${iterations} iterations)...`);
    const start = Date.now();
    let anomalyCount = 0;

    try {
      // 1. Bulk Decision Log phase
      // We simulate random agents making complex decisions
      const agents = ["sentinel_agent", "remediation_agent", "audit_agent", "griot_nexus"];
      const actions = [
        "CONTROL_VALIDATION",
        "DRIFT_RECONCILIATION",
        "EVIDENCE_ANCHORING",
        "HEALING_TRIGGER",
      ];

      for (let i = 0; i < iterations; i++) {
        const agent = agents[Math.floor(Math.random() * agents.length)];
        const action = actions[Math.floor(Math.random() * actions.length)];

        await forensicLedgerService.logAgentDecision(
          agent,
          action,
          {
            testCycle: i,
            entropy: Math.random().toString(36),
            isStressTest: true,
          },
          orgProfileId,
          {
            confidence: 0.9 + Math.random() * 0.1,
            shouldPersist: false, // GATE: Do not contaminate production ledger
          },
        );

        if (i % 25 === 0) {
          logger.debug(`[StressTester] Commited ${i} ephemeral blocks...`);
        }
      }

      // 2. Verification phase (using the buffered test data)
      const verification = await forensicLedgerService.verifyChainIntegrity(true);

      // 3. Coherence phase (using the buffered test data)
      const coherence = await forensicLedgerService.verifyCoherence(iterations, true);
      anomalyCount = coherence.anomalies.length;

      const duration = Date.now() - start;
      logger.info(
        `[StressTester] Test complete in ${duration}ms. Integrity: ${verification.valid}. Anomalies: ${anomalyCount}`,
      );

      return {
        durationMs: duration,
        finalHash: (forensicLedgerService as any).lastHash || "UNKNOWN",
        integrityVerified: verification.valid,
        anomalies: anomalyCount,
      };
    } catch (err: any) {
      logger.error("[StressTester] Critical failure during integrity test", { error: err.message });
      throw err;
    }
  }
}

export const forensicStressTester = new ForensicStressTester();
