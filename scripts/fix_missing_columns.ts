import { db } from "../server/db";
import { sql } from "drizzle-orm";

async function fix() {
  const tables = [
    "transfer_impact_assessments",
    "legitimate_interest_assessments",
    "ai_impact_assessments",
  ];

  for (const table of tables) {
    console.log(`Fixing missing columns in ${table}...`);

    // Common columns
    await db.execute(
      sql.raw(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS locked_by varchar(255)`),
    );
    await db.execute(
      sql.raw(
        `ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS material_change_triggered_by varchar(255)`,
      ),
    );
    await db.execute(
      sql.raw(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS version integer DEFAULT 1`),
    );
    await db.execute(
      sql.raw(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS created_by varchar(255)`),
    );

    if (table === "transfer_impact_assessments") {
      await db.execute(
        sql`ALTER TABLE transfer_impact_assessments ADD COLUMN IF NOT EXISTS status tia_status DEFAULT 'draft'`,
      );
      await db.execute(
        sql`ALTER TABLE transfer_impact_assessments ADD COLUMN IF NOT EXISTS assessed_by varchar(255)`,
      );
      await db.execute(
        sql`ALTER TABLE transfer_impact_assessments ADD COLUMN IF NOT EXISTS assessed_at timestamp`,
      );
      await db.execute(
        sql`ALTER TABLE transfer_impact_assessments ADD COLUMN IF NOT EXISTS assessment_outcome text`,
      );
      await db.execute(
        sql`ALTER TABLE transfer_impact_assessments ALTER COLUMN overall_risk SET DEFAULT 'medium'`,
      );
    }
  }

  console.log("Fix complete.");
}

fix()
  .catch(console.error)
  .finally(() => process.exit());
