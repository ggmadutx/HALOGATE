
import { pool } from "../server/db";
import { logger } from "../server/logger";

async function debugInsert() {
  logger.info("--- DEBUGGING REMEDIATION_PLANS INSERT (RAW POOL) ---");
  
  const params = [
    "F4R5_VnJ6rP3JqF97g8_k", // $1: orgProfileId
    "SOX 404", // $2: sourceFramework
    "SOX-EL-01", // $3: sourceControlId
    "Remediate Control Environment - Tone at the Top for SOX 404", // $4: title
    "Description", // $5: description
    "Objective", // $6: objective
    85, // $7: priorityScore
    "high", // $8: riskRating
    "moderate", // $9: complexity
    "5.5", // $10: estimatedEffortDays
    JSON.stringify(["Step 1"]), // $11: implementationSteps
    JSON.stringify(["Evidence 1"]), // $12: evidenceRequirements
    "draft", // $13: status
    true, // $14: isAutonomouslyProposed
    JSON.stringify([{ ref: "source" }]) // $15: regulatoryCitations
  ];

  try {
    const query = `
      INSERT INTO "remediation_plans" (
        "org_profile_id", "source_framework", "source_control_id", "title", "description", 
        "objective", "priority_score", "risk_rating", "complexity", "estimated_effort_days", 
        "implementation_steps", "evidence_requirements", "status", "is_autonomously_proposed", "regulatory_citations"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15
      ) RETURNING id;
    `;
    
    logger.info("Executing raw pool.query insert...");
    const result = await pool.query(query, params);
    logger.info(`[Success] Insert worked! ID: ${JSON.stringify(result.rows)}`);
    
  } catch (error: any) {
    logger.error(`[Error] Insert failed: ${error.message}`);
    if (error.detail) logger.error(`Detail: ${error.detail}`);
    if (error.code) logger.error(`Code: ${error.code}`);
    if (error.hint) logger.error(`Hint: ${error.hint}`);
    
    if (error.code === '42P01') {
      logger.info("Checking tables in information_schema...");
      const tables = await pool.query(`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`);
      logger.info(`Tables: ${tables.rows.map(r => r.table_name).join(", ")}`);
    }
  }

  process.exit(0);
}

debugInsert();
