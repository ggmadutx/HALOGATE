/**
 * Seed Script: us_state_licenses + us_aml_program_status
 *
 * Targets only named production/demo tenants. Skips test/diy orgs.
 * Idempotent: uses INSERT ... ON CONFLICT DO NOTHING.
 *
 * Run: npx tsx --env-file=.env scripts/seed-us-compliance.ts
 */
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// ── Target tenants ──────────────────────────────────────────────────────────
// Only seed real, named orgs — not test fixtures or diy scaffolds.
const TARGET_ORGS = [
  {
    id: "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca",
    name: "Halogate Internal",
    tier: "business_global",
  },
  { id: "F4R5_VnJ6rP3JqF97g8_k", name: "Halogate Inc", tier: "global_sov" },
  { id: "a125de02-5ec0-43cf-b014-8f192cd9d6db", name: "Sandbox Org", tier: "global_sov" },
];

// ── US State License seed data ──────────────────────────────────────────────
// Core MSB-licensing states for a crypto/Web3 compliance platform.
// Status reflects a realistic compliance posture for demo purposes.
const STATE_LICENSES = [
  {
    state_code: "NY",
    status: "active",
    license_number: "NY-MSB-2024-00312",
    notes: "BitLicense — active, renewed 2024-Q1",
  },
  {
    state_code: "CA",
    status: "active",
    license_number: "CA-DFPI-2023-8801",
    notes: "DFPI Money Transmitter License",
  },
  {
    state_code: "TX",
    status: "active",
    license_number: "TX-DOB-2023-4420",
    notes: "Texas DFI Money Services Business",
  },
  {
    state_code: "FL",
    status: "in_progress",
    license_number: null,
    notes: "Application submitted Q4 2024; pending OFR review",
  },
  {
    state_code: "WA",
    status: "active",
    license_number: "WA-DFI-2022-1190",
    notes: "Washington DFI — active",
  },
  {
    state_code: "IL",
    status: "in_progress",
    license_number: null,
    notes: "IDFPR application filed Jan 2025",
  },
  {
    state_code: "NV",
    status: "active",
    license_number: "NV-FID-2023-0074",
    notes: "Nevada FID — active",
  },
  {
    state_code: "GA",
    status: "not_applied",
    license_number: null,
    notes: "Threshold not yet triggered; monitoring",
  },
  {
    state_code: "MA",
    status: "active",
    license_number: "MA-DOB-2023-2210",
    notes: "Massachusetts DOB MTL",
  },
  {
    state_code: "NJ",
    status: "in_progress",
    license_number: null,
    notes: "DoBi application in review",
  },
];

// ── AML Program Status seed data ────────────────────────────────────────────
// BSA/AML 5-pillar compliance components per FinCEN guidance.
const AML_COMPONENTS = [
  {
    component: "designated_compliance_officer",
    status: "compliant",
    audit_ref: "BSA-CCO-2024-001",
  },
  {
    component: "written_policies_and_procedures",
    status: "compliant",
    audit_ref: "BSA-POL-2024-012",
  },
  { component: "ongoing_training_program", status: "compliant", audit_ref: "BSA-TRN-2024-003" },
  { component: "independent_audit_function", status: "in_progress", audit_ref: null },
  { component: "customer_due_diligence", status: "compliant", audit_ref: "BSA-CDD-2024-007" },
  {
    component: "suspicious_activity_reporting",
    status: "compliant",
    audit_ref: "BSA-SAR-2024-018",
  },
  {
    component: "currency_transaction_reporting",
    status: "compliant",
    audit_ref: "BSA-CTR-2024-004",
  },
  { component: "ofac_sanctions_screening", status: "compliant", audit_ref: "OFAC-SCR-2024-022" },
  { component: "risk_assessment", status: "compliant", audit_ref: "BSA-RISK-2024-009" },
  { component: "enhanced_due_diligence", status: "gap", audit_ref: null },
];

async function run() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    let licenseInserts = 0;
    let amlInserts = 0;

    for (const org of TARGET_ORGS) {
      console.log(`\nSeeding: ${org.name} (${org.id})`);

      // ── us_state_licenses ────────────────────────────────────────────────
      for (const lic of STATE_LICENSES) {
        const res = await client.query(
          `
          INSERT INTO us_state_licenses
            (id, org_profile_id, state_code, status, license_number, notes, created_at, updated_at)
          SELECT gen_random_uuid(), $1::VARCHAR, $2::VARCHAR, $3::VARCHAR, $4::VARCHAR, $5::TEXT, NOW(), NOW()
          WHERE NOT EXISTS (
            SELECT 1 FROM us_state_licenses
            WHERE org_profile_id = $1::VARCHAR AND state_code = $2::VARCHAR
          )
        `,
          [org.id, lic.state_code, lic.status, lic.license_number, lic.notes],
        );
        licenseInserts += res.rowCount ?? 0;
      }
      console.log(`  ✓ ${STATE_LICENSES.length} state license rows seeded`);

      // ── us_aml_program_status ────────────────────────────────────────────
      for (const aml of AML_COMPONENTS) {
        const res = await client.query(
          `
          INSERT INTO us_aml_program_status
            (id, org_profile_id, component, status, last_verified_at, audit_ref, created_at, updated_at)
          SELECT gen_random_uuid(), $1::VARCHAR, $2::VARCHAR, $3::VARCHAR, $4::TIMESTAMP, $5::VARCHAR, NOW(), NOW()
          WHERE NOT EXISTS (
            SELECT 1 FROM us_aml_program_status
            WHERE org_profile_id = $1::VARCHAR AND component = $2::VARCHAR
          )
        `,
          [
            org.id,
            aml.component,
            aml.status,
            aml.status === "compliant" ? new Date().toISOString() : null,
            aml.audit_ref,
          ],
        );
        amlInserts += res.rowCount ?? 0;
      }
      console.log(`  ✓ ${AML_COMPONENTS.length} AML component rows seeded`);
    }

    await client.query("COMMIT");
    console.log(`\n✅ Seed complete.`);
    console.log(
      `   us_state_licenses:     ${licenseInserts} new rows across ${TARGET_ORGS.length} orgs`,
    );
    console.log(
      `   us_aml_program_status: ${amlInserts} new rows across ${TARGET_ORGS.length} orgs`,
    );
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ Seed failed, rolled back:", err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
