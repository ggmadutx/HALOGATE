
import { pool } from "../server/db";
import { logger } from "../server/logger";

async function updateEnum() {
  logger.info("--- UPDATING EVENT_TOPIC ENUM IN DB ---");
  
  const topics = [
    "agent.risk.gap_detected",
    "agent.remediation.plan_ready",
    "agent.remediation.activated",
    "agent.remediation.completed"
  ];

  for (const topic of topics) {
    try {
      logger.info(`Adding topic '${topic}' to event_topic enum...`);
      // Note: ALTER TYPE ... ADD VALUE cannot be executed inside a transaction block in some PG versions/environments
      // but 'IF NOT EXISTS' is supported in PG 12+
      await pool.query(`ALTER TYPE event_topic ADD VALUE IF NOT EXISTS '${topic}'`);
      logger.info(`[Success] Added ${topic}`);
    } catch (error: any) {
      logger.error(`[Error] Failed to add ${topic}: ${error.message}`);
    }
  }

  process.exit(0);
}

updateEnum();
