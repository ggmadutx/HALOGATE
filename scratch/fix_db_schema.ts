
import { db } from "../server/db";
import { sql } from "drizzle-orm";

async function main() {
  console.log("Adding missing columns to merkle_proofs...");
  try {
    await db.execute(sql`
      ALTER TABLE merkle_proofs 
      ADD COLUMN IF NOT EXISTS org_profile_id character varying,
      ADD COLUMN IF NOT EXISTS account_id character varying,
      ADD COLUMN IF NOT EXISTS leaf_hash character varying,
      ADD COLUMN IF NOT EXISTS balance_snapshot numeric;
    `);
    console.log("Success!");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

main();
