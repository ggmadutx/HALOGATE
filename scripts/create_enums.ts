import { db } from "../server/db";
import { sql } from "drizzle-orm";

async function run() {
  try {
    console.log("Creating enums...");
    await db.execute(sql`
      DO $$ BEGIN
        CREATE TYPE "assessment_type" AS ENUM ('pia', 'dpia', 'tia', 'lia', 'aiia', 'dsar', 'vendor', 'security', 'custom');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);
    
    await db.execute(sql`
      DO $$ BEGIN
        CREATE TYPE "tia_status" AS ENUM ('draft', 'in_review', 'pending_approval', 'approved', 'approved_with_conditions', 'rejected', 'archived');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await db.execute(sql`
      DO $$ BEGIN
        CREATE TYPE "lia_status" AS ENUM ('draft', 'in_review', 'pending_approval', 'approved', 'approved_with_conditions', 'rejected', 'archived');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);
    console.log("Enums created!");
  } catch (error) {
    console.error("Error creating enums:", error);
  }
  process.exit(0);
}

run();
