import { db } from "./server/db";
import { sql } from "drizzle-orm";

async function setup() {
  console.log("Creating reserve_merkle_trees and reserve_merkle_proofs tables...");

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS reserve_merkle_trees (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      org_profile_id VARCHAR REFERENCES org_profiles(id),
      tree_type VARCHAR DEFAULT 'liability',
      root_hash VARCHAR(128) NOT NULL,
      tree_height INTEGER NOT NULL,
      leaf_count INTEGER NOT NULL,
      context JSONB,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS reserve_merkle_proofs (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      tree_id VARCHAR REFERENCES reserve_merkle_trees(id) ON DELETE CASCADE,
      org_profile_id VARCHAR REFERENCES org_profiles(id),
      account_id VARCHAR NOT NULL,
      leaf_hash VARCHAR(128) NOT NULL,
      proof_path JSONB NOT NULL,
      balance_snapshot NUMERIC NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS reserve_merkle_tree_org_idx ON reserve_merkle_trees(org_profile_id);
    CREATE INDEX IF NOT EXISTS reserve_merkle_tree_root_idx ON reserve_merkle_trees(root_hash);
    CREATE INDEX IF NOT EXISTS reserve_merkle_proof_tree_idx ON reserve_merkle_proofs(tree_id);
    CREATE INDEX IF NOT EXISTS reserve_merkle_proof_account_idx ON reserve_merkle_proofs(account_id);
    CREATE INDEX IF NOT EXISTS reserve_merkle_proof_org_idx ON reserve_merkle_proofs(org_profile_id);
  `);

  console.log("Tables created successfully.");
  process.exit(0);
}

setup().catch((err) => {
  console.error("Failed to setup tables:", err);
  process.exit(1);
});
