const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

async function test() {
  try {
    const res = await pool.query("SELECT 1");
    console.log("Connection successful");
    const tables = await pool.query("SELECT count(*) as count FROM information_schema.tables WHERE table_schema = 'public'");
    console.log("Tables found:", tables.rows[0].count);
    
    const missingTables = [
      'incidents', 'bcdr_plans', 'risk_assessments', 'vendor_risk_assessments',
      'access_reviews', 'security_policies', 'data_classification_labels',
      'encryption_keys', 'audit_logs', 'document_versions', 'workflow_escalations',
      'workflow_orchestrations', 'workflow_orchestration_steps', 'workflow_step_executions',
      'zk_circuits', 'webinar_registrations'
    ];
    
    for (const table of missingTables) {
      const check = await pool.query("SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = $1)", [table]);
      console.log(`Table ${table}: ${check.rows[0].exists ? 'EXISTS' : 'MISSING'}`);
    }
    
    process.exit(0);
  } catch (err) {
    console.error("Diagnostic failed:", err);
    process.exit(1);
  }
}

test();
