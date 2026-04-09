
import { pool } from "../server/db";
import { logger } from "../server/logger";

async function checkColumns() {
  logger.info("--- CHECKING COLUMNS FOR REMEDIATION_PLANS ---");
  
  try {
    const result = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'remediation_plans'
      ORDER BY ordinal_position;
    `);
    
    logger.info(`Columns count: ${result.rowCount}`);
    result.rows.forEach(r => {
      logger.info(`  - ${r.column_name}: ${r.data_type}`);
    });
    
  } catch (error: any) {
    logger.error(`[Error] Check failed: ${error.message}`);
  }

  process.exit(0);
}

checkColumns();
