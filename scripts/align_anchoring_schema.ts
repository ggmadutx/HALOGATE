import { db } from '../server/db';
import { sql } from 'drizzle-orm';
import { logger } from '../server/logger';

async function alignSchema() {
  console.log("\n--- HALOGATE: Aligning Anchoring Schema ---");
  
  try {
    // 1. Expand chain_evidence columns
    console.log("[1/3] Expanding chain_evidence hash columns...");
    await db.execute(sql`
      ALTER TABLE IF EXISTS chain_evidence 
      ALTER COLUMN tx_hash TYPE varchar(255),
      ALTER COLUMN block_hash TYPE varchar(255),
      ALTER COLUMN data_hash TYPE varchar(128),
      ALTER COLUMN merkle_root TYPE varchar(128),
      ALTER COLUMN previous_hash TYPE varchar(255);
    `);
    console.log("  > Success: chain_evidence hash columns expanded.");

    // 2. Hardening merkle_trees table
    console.log("[2/3] Hardening merkle_trees schema...");
    // Ensure merkle_trees has all required columns and correct types
    await db.execute(sql`
      ALTER TABLE IF EXISTS merkle_trees
      ADD COLUMN IF NOT EXISTS chain varchar(64),
      ADD COLUMN IF NOT EXISTS transaction_hash varchar(255),
      ADD COLUMN IF NOT EXISTS block_number varchar(64),
      ADD COLUMN IF NOT EXISTS explorer_url text,
      ADD COLUMN IF NOT EXISTS anchored_at timestamp;
    `);
    
    // Ensure merkle_root is at least 128
    await db.execute(sql`
      ALTER TABLE IF EXISTS merkle_trees 
      ALTER COLUMN merkle_root TYPE varchar(128);
    `);
    console.log("  > Success: merkle_trees table hardened.");

    // 4. Aligning evidence_verification_packages
    console.log("[4/4] Aligning evidence_verification_packages...");
    // Check if org_id exists before renaming to avoid errors on re-run
    await db.execute(sql`
      DO $$ 
      BEGIN 
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='evidence_verification_packages' AND column_name='org_id') THEN
          ALTER TABLE evidence_verification_packages RENAME COLUMN org_id TO org_profile_id;
        END IF;
      END $$;
    `);
    console.log("  > Success: evidence_verification_packages columns aligned.");

    console.log("\n--- SCHEMA ALIGNMENT COMPLETE ---");
  } catch (error) {
    console.error("\n[ERROR] Schema alignment failed:");
    console.error(error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

alignSchema();
