import { db } from "../server/db";
import { bcdrPlans } from "../shared/schema/enterprise-platform";
import { transferImpactAssessments } from "../shared/schema/compliance";
import { legitimateInterestAssessments } from "../shared/schema/enterprise-modules";
import { aiImpactAssessments } from "../shared/schema/privacy";
import { sql } from "drizzle-orm";

async function seed() {
  const orgId = "F4R5_VnJ6rP3JqF97g8_k";

  console.log("Seeding BCDR plans...");
  await db
    .insert(bcdrPlans)
    .values({
      orgProfileId: orgId,
      planName: "Standard Business Continuity Plan",
      planType: "bcp",
      description: "Automated baseline BCDR plan for regulatory compliance.",
      version: "1.0.0",
      lastTestDate: new Date(),
      nextTestDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 6 months later
    })
    .onConflictDoNothing();

  console.log("Seeding Transfer Impact Assessments (TIA)...");
  const tiaQuery = db.insert(transferImpactAssessments).values({
    orgProfileId: orgId,
    transferName: "Global Data Transfer Stabilization",
    description: "Assessment for cross-border data transfer between EU and US nodes.",
    dataExporter: "Halogate EU",
    dataImporter: "Halogate US",
    importerCountry: "USA",
    transferMechanism: "scc",
    dataTypes: ["PII"],
  });
  console.log("TIA SQL:", tiaQuery.toSQL());
  await tiaQuery.onConflictDoNothing();

  console.log("Seeding Legitimate Interest Assessments (LIA)...");
  await db
    .insert(legitimateInterestAssessments)
    .values({
      orgProfileId: orgId,
      assessmentNumber: "LIA-2026-001",
      processingActivityName: "Enterprise Workflow Automation",
      legitimateInterest: "Optimization of compliance workflow automation",
      necessityAnalysis: "Processing is necessary to automate regulatory monitoring.",
    })
    .onConflictDoNothing();

  console.log("Seeding AI Impact Assessments (AIIA)...");
  await db
    .insert(aiImpactAssessments)
    .values({
      orgProfileId: orgId,
      name: "Compliance Guardrails AI",
    })
    .onConflictDoNothing();
}

seed()
  .catch(console.error)
  .finally(() => process.exit());
