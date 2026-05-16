/**
 * Direct PG migration — bypasses the Drizzle/RLS wrappers which interfere with DDL.
 * Uses the pg client directly against DATABASE_URL.
 */
import pg from "pg";

const { Client } = pg;

async function migrate() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  console.log("Connected to DB. Running migration...\n");

  try {
    await client.query(`
      ALTER TABLE griot_predictive_alerts
        ADD COLUMN IF NOT EXISTS urgency VARCHAR(50) DEFAULT 'medium',
        ADD COLUMN IF NOT EXISTS impact_level VARCHAR(50) DEFAULT 'moderate',
        ADD COLUMN IF NOT EXISTS business_function VARCHAR(100);
    `);
    console.log("✓ Columns added: urgency, impact_level, business_function");

    await client.query(`
      CREATE INDEX IF NOT EXISTS griot_alerts_org_status_idx
        ON griot_predictive_alerts (org_profile_id, status)
        WHERE org_profile_id IS NOT NULL;
    `);
    console.log("✓ Index ensured: griot_alerts_org_status_idx");

    const res = await client.query(`
      SELECT column_name FROM information_schema.columns
      WHERE table_name = 'griot_predictive_alerts'
      ORDER BY ordinal_position;
    `);
    console.log("\n=== FINAL COLUMN STATE ===");
    console.log(res.rows.map((r) => r.column_name).join(", "));
  } finally {
    await client.end();
  }
}

migrate().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});
