import { MandatoryRulesChecker } from "./mandatoryRulesChecker";
import { logger } from "../logger";
import { registerScheduledJob } from "./unifiedJobScheduler";

/**
 * Compliance Scheduler Service
 *
 * Periodically triggers the Mandatory Rules Compliance Checker
 * to ensure platform hygiene and detect drift.
 * Cadence: Every 6 hours.
 */
class ComplianceSchedulerService {
  private static instance: ComplianceSchedulerService;
  private checker: MandatoryRulesChecker;

  private constructor() {
    this.checker = new MandatoryRulesChecker();
  }

  public static getInstance(): ComplianceSchedulerService {
    if (!ComplianceSchedulerService.instance) {
      ComplianceSchedulerService.instance = new ComplianceSchedulerService();
    }
    return ComplianceSchedulerService.instance;
  }

  /**
   * Registers the background job in the unified scheduler
   */
  public register() {
    logger.info("[ComplianceScheduler] Registering 6-hour mandatory rules check.");

    registerScheduledJob(
      "mandatory-rules-check",
      "0 */6 * * *", // Every 6 hours
      async () => {
        logger.info("[ComplianceScheduler] Starting scheduled mandatory rules check...");
        try {
          const report = await this.checker.runAllChecks();
          logger.info(
            `[ComplianceScheduler] Check complete. Compliance: ${report.overallCompliance}%`,
          );
        } catch (err) {
          logger.error("[ComplianceScheduler] Scheduled check failed", err);
        }
      },
      {
        id: "mandatory-rules-check",
        description:
          "Periodic verification of all platform mandatory security and compliance rules",
        priority: "high",
        category: "compliance",
        timeoutMs: 300000, // 5 minutes
        retryOnFailure: true,
      },
    );
  }
}

export const complianceSchedulerService = ComplianceSchedulerService.getInstance();
