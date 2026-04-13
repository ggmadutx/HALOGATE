
import pg from "pg";
const { Pool } = pg;

async function remediateEnums() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("DATABASE_URL not set");
    process.exit(1);
  }

  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  const client = await pool.connect();
  try {
    console.log("Checking ai_service_type enum...");
    const res = await client.query(`
      SELECT enumlabel FROM pg_enum 
      JOIN pg_type ON pg_enum.enumtypid = pg_type.oid 
      WHERE typname = 'ai_service_type';
    `);
    
    const labels = res.rows.map(r => r.enumlabel);
    if (!labels.includes('policy_suggestion')) {
      console.log("Adding 'policy_suggestion' to ai_service_type...");
      // ALTER TYPE cannot run in a transaction block
      await client.query("ALTER TYPE ai_service_type ADD VALUE 'policy_suggestion'");
      console.log("Successfully added 'policy_suggestion'");
    } else {
      console.log("'policy_suggestion' already exists in ai_service_type");
    }
  } catch (error) {
    console.error("Error remediating enums:", error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

remediateEnums();
