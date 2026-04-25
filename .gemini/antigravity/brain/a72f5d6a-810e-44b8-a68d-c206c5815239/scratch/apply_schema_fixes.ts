import { db } from "/Users/ggmadu/Downloads/HALOGATE/server/db";
import { sql } from "drizzle-orm";

async function applyFixes() {
  console.log("Applying schema fixes...");

  const queries = [
    `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS jurisdiction_id VARCHAR(255)`,
    `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS sovereign_region VARCHAR(255)`,
    `CREATE INDEX IF NOT EXISTS audit_logs_jurisdiction_idx ON audit_logs (jurisdiction_id)`,
    `CREATE INDEX IF NOT EXISTS audit_logs_region_idx ON audit_logs (sovereign_region)`,

    `ALTER TABLE ropa_records ADD COLUMN IF NOT EXISTS jurisdiction_id VARCHAR(255)`,
    `ALTER TABLE ropa_records ADD COLUMN IF NOT EXISTS sovereign_region VARCHAR(255)`,
    `CREATE INDEX IF NOT EXISTS ropa_records_jurisdiction_idx ON ropa_records (jurisdiction_id)`,
    `CREATE INDEX IF NOT EXISTS ropa_records_region_idx ON ropa_records (sovereign_region)`,

    `ALTER TABLE evidence_vault ADD COLUMN IF NOT EXISTS jurisdiction_id VARCHAR(255)`,
    `ALTER TABLE evidence_vault ADD COLUMN IF NOT EXISTS sovereign_region VARCHAR(255)`,
    `CREATE INDEX IF NOT EXISTS evidence_vault_jurisdiction_idx ON evidence_vault (jurisdiction_id)`,
    `CREATE INDEX IF NOT EXISTS evidence_vault_region_idx ON evidence_vault (sovereign_region)`,

    `ALTER TABLE platform_audit_trails ADD COLUMN IF NOT EXISTS jurisdiction_id VARCHAR(255)`,
    `ALTER TABLE platform_audit_trails ADD COLUMN IF NOT EXISTS sovereign_region VARCHAR(255)`,
    `CREATE INDEX IF NOT EXISTS audit_trails_jurisdiction_idx ON platform_audit_trails (jurisdiction_id)`,
    `CREATE INDEX IF NOT EXISTS audit_trails_region_idx ON platform_audit_trails (sovereign_region)`,

    `ALTER TABLE dsar_requests ADD COLUMN IF NOT EXISTS jurisdiction_id VARCHAR(255)`,
    `ALTER TABLE dsar_requests ADD COLUMN IF NOT EXISTS sovereign_region VARCHAR(255)`,
    `CREATE INDEX IF NOT EXISTS dsar_requests_jurisdiction_idx ON dsar_requests (jurisdiction_id)`,
    `CREATE INDEX IF NOT EXISTS dsar_requests_region_idx ON dsar_requests (sovereign_region)`,

    `ALTER TABLE privacy_impact_assessments ADD COLUMN IF NOT EXISTS jurisdiction_id VARCHAR(255)`,
    `ALTER TABLE privacy_impact_assessments ADD COLUMN IF NOT EXISTS sovereign_region VARCHAR(255)`,
    `CREATE INDEX IF NOT EXISTS pia_jurisdiction_idx ON privacy_impact_assessments (jurisdiction_id)`,
    `CREATE INDEX IF NOT EXISTS pia_region_idx ON privacy_impact_assessments (sovereign_region)`,

    `ALTER TABLE data_protection_impact_assessments ADD COLUMN IF NOT EXISTS jurisdiction_id VARCHAR(255)`,
    `ALTER TABLE data_protection_impact_assessments ADD COLUMN IF NOT EXISTS sovereign_region VARCHAR(255)`,
    `CREATE INDEX IF NOT EXISTS dpia_jurisdiction_idx ON data_protection_impact_assessments (jurisdiction_id)`,
    `CREATE INDEX IF NOT EXISTS dpia_region_idx ON data_protection_impact_assessments (sovereign_region)`,

    `ALTER TABLE destruction_certificates ADD COLUMN IF NOT EXISTS jurisdiction_id VARCHAR(255)`,
    `ALTER TABLE destruction_certificates ADD COLUMN IF NOT EXISTS sovereign_region VARCHAR(255)`,
    `CREATE INDEX IF NOT EXISTS destruction_certs_jurisdiction_idx ON destruction_certificates (jurisdiction_id)`,
    `CREATE INDEX IF NOT EXISTS destruction_certs_region_idx ON destruction_certificates (sovereign_region)`,

    `ALTER TABLE law_enforcement_requests ADD COLUMN IF NOT EXISTS jurisdiction_id VARCHAR(255)`,
    `ALTER TABLE law_enforcement_requests ADD COLUMN IF NOT EXISTS sovereign_region VARCHAR(255)`,
    `CREATE INDEX IF NOT EXISTS law_enforcement_jurisdiction_idx ON law_enforcement_requests (jurisdiction_id)`,
    `CREATE INDEX IF NOT EXISTS law_enforcement_region_idx ON law_enforcement_requests (sovereign_region)`,
  ];

  for (const query of queries) {
    try {
      console.log(`Executing: ${query}`);
      await db.execute(sql.raw(query));
    } catch (err) {
      console.error(`Failed to execute: ${query}`, err);
    }
  }

  console.log("Schema fixes applied.");
}

applyFixes()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
