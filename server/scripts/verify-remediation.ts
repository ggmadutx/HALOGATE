import { RemediationAgent } from "../services/remediationAgent";
import { db } from "../db";
import { complianceControls } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

async function verify() {
  try {
    logger.info("Starting Remediation Agent Verification...");

    // 1. Pick a control from the database (seeded earlier)
    const [control] = await db.select().from(complianceControls).limit(1);
    if (!control) {
      logger.error("No controls found in DB. Did you run the seeds?");
      return;
    }

    const orgProfileId = "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca"; // HALOGATE_ORG_ID

    // 2. Trigger Remediation Agent
    logger.info(`Testing remediation for: ${control.name}`);
    const result = await RemediationAgent.proposeRemediation(
      control.id,
      orgProfileId,
      "admin-verify-user",
    );

    if (result) {
      logger.info(`SUCCESS: Remediation plan created: ${result.title} (ID: ${result.planId})`);
      logger.info(`Tasks generated: ${result.tasksCount}`);
    } else {
      logger.error("FAILED: No result returned from RemediationAgent.");
    }
  } catch (error) {
    logger.error("Verification failed with error:");
    console.error(error);
  } finally {
    process.exit(0);
  }
}

verify();
