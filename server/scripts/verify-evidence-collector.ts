import { evidenceCollectionAgent } from "../services/evidenceCollectionAgent";
import { updateRemediationTaskStatus } from "../storage/complianceStorage";
import { db } from "../db";
import { evidenceChainEntries } from "@shared/schema-audit-phase4";
import { eq, desc } from "drizzle-orm";
import { logger } from "../logger";

async function verify() {
  try {
    logger.info("Starting Evidence Collection Agent Verification...");

    const orgProfileId = "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca"; // HALOGATE_ORG_ID
    const taskId = "7e3faf3b-3e31-464d-8557-518dc5372af9"; // Task linked to SOX-EL-01

    // 1. Initialize the Agent
    await evidenceCollectionAgent.initialize();
    logger.info("Collector Agent initialized and listening for task completion signals.");

    // 2. Mark task as completed (triggers the agent)
    logger.info(`Simulating task completion for ID: ${taskId}`);
    await updateRemediationTaskStatus(
      taskId,
      "completed",
      "https://evidence.halogate.com/internal-audit/SOX-EL-01-PROOF.pdf",
    );

    // 3. Wait for the agent to process the signal
    logger.info("Waiting 3 seconds for autonomous collection...");
    await new Promise((resolve) => setTimeout(resolve, 3000));

    // 4. Verify Evidence Chain
    const [latestEntry] = await db
      .select()
      .from(evidenceChainEntries)
      .where(eq(evidenceChainEntries.orgProfileId, orgProfileId))
      .orderBy(desc(evidenceChainEntries.createdAt))
      .limit(1);

    if (latestEntry && latestEntry.chainId.includes("autonomous-collection")) {
      logger.info(`SUCCESS: Evidence chain entry found: ${latestEntry.sourceTitle}`);
      logger.info(`Chain Hash: ${latestEntry.chainHash}`);
      logger.info(`Signed By: ${latestEntry.signedBy}`);
    } else {
      logger.error("FAILED: No evidence chain entry found for autonomous collection.");
      if (latestEntry) {
        logger.warn(`Found unrelated entry: ${latestEntry.chainId}`);
      }
    }
  } catch (error) {
    logger.error("Verification failed with error:");
    console.error(error);
  } finally {
    process.exit(0);
  }
}

verify();
