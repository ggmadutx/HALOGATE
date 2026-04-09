
import { db } from "../server/db";
import { sql } from "drizzle-orm";
import { logger } from "../server/logger";

async function ensureTables() {
  logger.info("--- ENSURING REMEDIATION TABLES EXIST ---");
  
  try {
    // Remediation Plans
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "remediation_plans" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "org_profile_id" text NOT NULL,
        "source_framework" text NOT NULL,
        "source_control_id" text NOT NULL,
        "title" text NOT NULL,
        "description" text NOT NULL,
        "objective" text NOT NULL,
        "priority_score" integer NOT NULL DEFAULT 0,
        "risk_rating" text NOT NULL,
        "complexity" text NOT NULL,
        "estimated_effort_days" decimal(5,2),
        "implementation_steps" jsonb NOT NULL,
        "evidence_requirements" jsonb NOT NULL,
        "ongoing_maintenance" jsonb,
        "status" text NOT NULL DEFAULT 'draft',
        "is_autonomously_proposed" boolean NOT NULL DEFAULT true,
        "regulatory_citations" jsonb,
        "tenant_admin_signature" text,
        "target_completion_date" timestamp,
        "completed_at" timestamp,
        "created_at" timestamp NOT NULL DEFAULT now(),
        "updated_at" timestamp NOT NULL DEFAULT now()
      );
    `);
    logger.info("[Success] table 'remediation_plans' ensured.");

    // Remediation Tasks
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "remediation_tasks" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "remediation_plan_id" uuid NOT NULL REFERENCES "remediation_plans"("id") ON DELETE CASCADE,
        "org_profile_id" text NOT NULL,
        "step_number" text NOT NULL,
        "action" text NOT NULL,
        "role" text NOT NULL,
        "estimated_hours" integer,
        "status" text NOT NULL DEFAULT 'pending',
        "deliverable_link" text,
        "evidence_item_id" uuid,
        "completed_at" timestamp,
        "created_at" timestamp NOT NULL DEFAULT now(),
        "updated_at" timestamp NOT NULL DEFAULT now()
      );
    `);
    logger.info("[Success] table 'remediation_tasks' ensured.");

  } catch (err: any) {
    logger.error(`[Error] Failed to ensure tables: ${err.message}`);
    process.exit(1);
  }

  process.exit(0);
}

ensureTables();
