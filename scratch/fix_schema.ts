
import { pool } from "../server/db";
import { logger } from "../server/logger";

async function fixSchema() {
  logger.info("--- FIXING SCHEMA FOR REMEDIATION TABLES ---");
  
  try {
    // Add missing column to remediation_plans
    logger.info("Adding 'regulatory_citations' to 'remediation_plans'...");
    await pool.query(`
      ALTER TABLE "remediation_plans" 
      ADD COLUMN IF NOT EXISTS "regulatory_citations" jsonb;
    `);
    
    // Check remediation_tasks too
    logger.info("Checking 'remediation_tasks' columns...");
    const res = await pool.query(`
      SELECT column_name FROM information_schema.columns WHERE table_name = 'remediation_tasks';
    `);
    const cols = res.rows.map(r => r.column_name);
    logger.info(`Tasks columns: ${cols.join(", ")}`);

    // Ensure all columns from schema are there
    const requiredTaskCols = [
      "id", "remediation_plan_id", "org_profile_id", "step_number", "action", 
      "role", "estimated_hours", "status", "deliverable_link", "evidence_item_id", 
      "completed_at", "created_at", "updated_at"
    ];

    for (const col of requiredTaskCols) {
      if (!cols.includes(col)) {
        logger.info(`Adding missing column '${col}' to 'remediation_tasks'...`);
        // Note: This is an incomplete check for types/constraints but helps bridge the gap
        if (col === "remediation_plan_id") {
           await pool.query(`ALTER TABLE "remediation_tasks" ADD COLUMN IF NOT EXISTS "remediation_plan_id" uuid REFERENCES "remediation_plans"("id");`);
        } else if (col === "evidence_item_id") {
           await pool.query(`ALTER TABLE "remediation_tasks" ADD COLUMN IF NOT EXISTS "evidence_item_id" uuid;`);
        } else if (col.endsWith("_at")) {
           await pool.query(`ALTER TABLE "remediation_tasks" ADD COLUMN IF NOT EXISTS "${col}" timestamp;`);
        } else {
           await pool.query(`ALTER TABLE "remediation_tasks" ADD COLUMN IF NOT EXISTS "${col}" text;`);
        }
      }
    }

    logger.info("[Success] Schema fix completed.");
    
  } catch (error: any) {
    logger.error(`[Error] Fix failed: ${error.message}`);
  }

  process.exit(0);
}

fixSchema();
