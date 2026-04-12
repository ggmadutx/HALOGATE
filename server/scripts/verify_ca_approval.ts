import { regulatoryIngestionService } from "../services/regulatoryIngestionService";
import { db } from "../db";
import { auditLogs } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { logger } from "../logger";

async function verifyApproval() {
  const targetId = "7c5fc8dd-806e-4472-9a60-44a079159660";
  const reviewerId = "dev-admin-1";

  console.log(`[VERIFY] Triggering Sovereign Approval for: ${targetId}`);
  
  try {
    const result = await regulatoryIngestionService.approveRegulation(targetId, reviewerId);
    
    if (!result) {
      console.error("[ERROR] Approval failed. Record not found or transition invalid.");
      process.exit(1);
    }

    console.log("[SUCCESS] Regulation status updated to APPROVED.");
    console.log(`[INFO] Reviewer: ${result.reviewerId}`);
    console.log(`[INFO] Approved At: ${result.approvedAt}`);

    // Verify Audit Log
    console.log("[VERIFY] Checking forensic audit ledger...");
    const [latestAudit] = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.action, "REGULATORY_APPROVAL"))
      .orderBy(desc(auditLogs.createdAt))
      .limit(1);

    if (latestAudit && latestAudit.resourceId === targetId) {
      console.log("[SUCCESS] Forensic audit log entry found and verified.");
      console.log(`[INFO] Audit Event ID: ${latestAudit.id}`);
      console.log(`[INFO] Action: ${latestAudit.action}`);
      console.log(`[INFO] Resource Name: ${latestAudit.resourceName}`);
      console.log(`[INFO] Details: ${JSON.stringify(latestAudit.details)}`);
    } else {
      console.error("[ERROR] Forensic audit log entry missing or mismatched.");
      process.exit(1);
    }

    console.log("\n[FINAL] End-to-end Regulatory Ingestion Lifecycle: SUCCESSFUL");
    process.exit(0);
  } catch (error) {
    console.error(`[ERROR] Verification execution failed: ${error}`);
    process.exit(1);
  }
}

verifyApproval();
