import { db } from "../db";
import { complianceControls, crossFrameworkMappings } from "../../shared/schema";
import { ControlInheritanceService } from "../services/controlInheritanceService";
import { and, eq } from "drizzle-orm";
import { logger } from "../logger";

async function verifyInheritance() {
  logger.info("🧪 Starting Inheritance Engine Verification...");

  const testOrgId = 1; // Assuming org 1 exists for testing

  // 1. Setup - Create a source control 'implemented'
  // and a target control 'not_implemented'
  // Use NG-NDPA (S.25) -> MiCA (Art.88) which is partial (moderate) in our seeder
  // Or NG-SEC-VASP (ARIP.4) -> MiCA (Art.67) which is CONFLICT

  const sourceFramework = "ng-ndpa";
  const sourceControlId = "S.25";
  const targetFramework = "mica";
  const targetControlId = "Art.88";

  logger.info(
    `  - Setting ${sourceFramework}:${sourceControlId} to 'implemented' for org ${testOrgId}`,
  );

  await db
    .update(complianceControls)
    .set({ implementationStatus: "implemented" })
    .where(
      and(
        eq(complianceControls.orgProfileId, testOrgId),
        eq(complianceControls.framework, sourceFramework),
        eq(complianceControls.controlId, sourceControlId),
      ),
    );

  // 2. Trigger Inheritance
  logger.info("  - Triggering inheritance loop...");
  await ControlInheritanceService.inheritStatus(testOrgId, sourceFramework, sourceControlId);

  // 3. Verify target
  const [target] = await db
    .select()
    .from(complianceControls)
    .where(
      and(
        eq(complianceControls.orgProfileId, testOrgId),
        eq(complianceControls.framework, targetFramework),
        eq(complianceControls.controlId, targetControlId),
      ),
    );

  if (target?.implementationStatus === "implemented") {
    logger.info(`  ✅ SUCCESS: Status inherited from ${sourceFramework} to ${targetFramework}`);
  } else {
    logger.error(
      `  ❌ FAILURE: Status NOT inherited. Current status: ${target?.implementationStatus}`,
    );
  }

  // 4. Verify CONFLICT
  const conflictSource = "ng-sec-vasp";
  const conflictControlId = "ARIP.4";
  const conflictTargetControlId = "Art.67";

  logger.info(
    `  - Testing conflict: ${conflictSource}:${conflictControlId} -> ${targetFramework}:${conflictTargetControlId}`,
  );

  await db
    .update(complianceControls)
    .set({ implementationStatus: "implemented" })
    .where(
      and(
        eq(complianceControls.orgProfileId, testOrgId),
        eq(complianceControls.framework, conflictSource),
        eq(complianceControls.controlId, conflictControlId),
      ),
    );

  await ControlInheritanceService.inheritStatus(testOrgId, conflictSource, conflictControlId);

  const [conflictTarget] = await db
    .select()
    .from(complianceControls)
    .where(
      and(
        eq(complianceControls.orgProfileId, testOrgId),
        eq(complianceControls.framework, targetFramework),
        eq(complianceControls.controlId, conflictTargetControlId),
      ),
    );

  if (
    conflictTarget?.implementationStatus === "in_progress" &&
    conflictTarget.notes?.includes("CONFLICT")
  ) {
    logger.info(`  ✅ SUCCESS: Conflict correctly identified and flagged for manual remediation.`);
  } else {
    logger.error(
      `  ❌ FAILURE: Conflict NOT handled correctly. Status: ${conflictTarget?.implementationStatus}`,
    );
  }

  logger.info("🧪 Verification Complete.");
  process.exit(0);
}

verifyInheritance().catch((err) => {
  logger.error("FATAL ERROR during verification:", err);
  process.exit(1);
});
