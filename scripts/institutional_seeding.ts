import pkg from "pg";
const { Client } = pkg;

/**
 * Phase 10: Institutional Seeding
 *
 * Maps all compliance controls to the Institutional Nexus Org
 * and initializes freshness metrics to 100% (Sovereign Level).
 */
async function seedControls() {
  console.log("--- [SEEDING] INITIATING INSTITUTIONAL DATA MAPPING ---");

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  const NEXUS_ORG_ID = "F4R5_VnJ6rP3JqF97g8_k";

  try {
    await client.connect();
    console.log("SUCCESS: Connected to Neon PostgreSQL");

    // 1. Assign all controls to the Nexus Org if they lack one
    const assignRes = await client.query(
      `
      UPDATE "compliance_controls" 
      SET "org_profile_id" = $1 
      WHERE "org_profile_id" IS NULL
    `,
      [NEXUS_ORG_ID],
    );
    console.log(`SUCCESS: Assigned ${assignRes.rowCount} controls to Org ID: ${NEXUS_ORG_ID}`);

    // 2. Initialize Freshness Metrics
    const freshRes = await client.query(
      `
      UPDATE "compliance_controls" 
      SET 
        "freshness_status" = 'verified', 
        "freshness_score" = 1.0, 
        "last_epistemic_check_at" = NOW() 
      WHERE "org_profile_id" = $1
    `,
      [NEXUS_ORG_ID],
    );
    console.log(`SUCCESS: Initialized ${freshRes.rowCount} controls to High Vitality (Verified).`);

    console.log("--- [SEEDING] COMPLETE: DATA IS MATURE ---");
  } catch (err) {
    console.error("FAIL: Seeding failed", err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seedControls();
