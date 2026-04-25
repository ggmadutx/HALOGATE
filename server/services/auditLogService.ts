import crypto from "crypto";
import { db } from "../db";
import { auditLogs } from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";
import { BigQueryOffloadService } from "./bigQueryOffloadService";
import { getTenantContext } from "../lib/asyncTenantContext";

export interface AuditLogEntry {
  orgProfileId?: number | string;
  userId?: string;
  userName?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  resourceName?: string;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
  severity?: "info" | "warning" | "critical";
  beforeState?: any;
  afterState?: any;
}

export interface MutationLogParams {
  req: any;
  action: string;
  resourceType: string;
  resourceId?: string;
  resourceName?: string;
  beforeState?: any;
  afterState?: any;
  severity?: "info" | "warning" | "critical";
}

export class AuditLogService {
  static computeHash(entry: any): string {
    const data = `${entry.action}${entry.resourceType}${entry.resourceId || ""}${entry.userId || ""}${entry.timestamp || ""}${JSON.stringify(entry.details || {})}${entry.previousHash || ""}${JSON.stringify(entry.beforeState || null)}${JSON.stringify(entry.afterState || null)}${entry.orgProfileId || ""}`;
    return crypto.createHash("sha256").update(data).digest("hex");
  }

  static async getRetentionExpiry(): Promise<Date> {
    const expiry = new Date();
    expiry.setFullYear(expiry.getFullYear() + 3);
    return expiry;
  }

  static async log(entry: AuditLogEntry): Promise<string> {
    try {
      const now = new Date();
      const retentionExpiresAt = await AuditLogService.getRetentionExpiry();

      const resolvedOrgId =
        entry.orgProfileId != null
          ? String(entry.orgProfileId)
          : getTenantContext()?.organizationId;
      const orgProfileId = resolvedOrgId || null;

      let previousHash: string | null = null;
      let insertedId: string | number;

      await db.transaction(async (tx) => {
        if (orgProfileId != null) {
          // Rule 3: Advisory locking around hash-chain writes.
          // Use orgProfileId to scope the lock to prevent cross-tenant lock contention.
          // We hash the string orgProfileId to a 64-bit integer for the lock.
          const lockId = crypto
            .createHash("sha256")
            .update(`audit_lock_${orgProfileId}`)
            .digest()
            .readBigInt64BE();

          await tx.execute(sql`SELECT pg_advisory_xact_lock(${lockId})`);

          const [lastEntry] = await tx
            .select({ integrityHash: auditLogs.integrityHash })
            .from(auditLogs)
            .where(eq(auditLogs.orgProfileId, orgProfileId))
            .orderBy(desc(auditLogs.createdAt))
            .limit(1);
          if (lastEntry?.integrityHash) {
            previousHash = lastEntry.integrityHash;
          }
        }

        const hashInput = {
          action: entry.action,
          resourceType: entry.resourceType,
          resourceId: entry.resourceId,
          userId: entry.userId,
          timestamp: now.toISOString(),
          details: entry.details,
          previousHash,
          beforeState: entry.beforeState,
          afterState: entry.afterState,
          orgProfileId,
        };
        const integrityHash = AuditLogService.computeHash(hashInput);

        const [inserted] = await tx
          .insert(auditLogs)
          .values({
            orgProfileId,
            userId: entry.userId || null,
            userName: entry.userName || null,
            action: entry.action,
            resourceType: entry.resourceType,
            resourceId: entry.resourceId || null,
            resourceName: entry.resourceName || null,
            details: entry.details || null,
            ipAddress: entry.ipAddress || null,
            userAgent: entry.userAgent || null,
            beforeState: entry.beforeState || null,
            afterState: entry.afterState || null,
            severity: entry.severity || "info",
            integrityHash,
            previousHash,
            retentionExpiresAt,
          })
          .returning({ id: auditLogs.id });

        insertedId = inserted.id;
      });

      return String(insertedId!);

      // Asynchronously offload to BigQuery if configured
      if (orgProfileId) {
        BigQueryOffloadService.streamLog(String(orgProfileId), {
          ...entry,
          integrityHash,
          previousHash,
        }).catch((err) =>
          logger.error(`[AuditLogService] BigQuery offload background error: ${err.message}`),
        );
      }

      return inserted.id;
    } catch (error: any) {
      logger.error(`[AuditLog] Failed to create audit log entry: ${error.message}`, {
        action: entry.action,
        resourceType: entry.resourceType,
      });
      throw error;
    }
  }

  static async logMutation(params: MutationLogParams): Promise<string> {
    const user = params.req?.user;
    const claims = user?.claims || user;

    const userId = claims?.id || claims?.sub || undefined;
    const userName = claims?.firstName
      ? `${claims.firstName}${claims.lastName ? " " + claims.lastName : ""}`
      : claims?.email || undefined;
    const orgProfileId = claims?.orgProfileId || undefined;

    const ipAddress =
      params.req?.ip ||
      (params.req?.headers?.["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
      undefined;
    const userAgent = params.req?.headers?.["user-agent"] || undefined;

    return AuditLogService.log({
      orgProfileId,
      userId,
      userName,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId,
      resourceName: params.resourceName,
      details: {
        ...(params.beforeState ? { beforeState: params.beforeState } : {}),
        ...(params.afterState ? { afterState: params.afterState } : {}),
      },
      ipAddress,
      userAgent,
      severity: params.severity || "info",
      beforeState: params.beforeState,
      afterState: params.afterState,
    });
  }

  static async verifyChainIntegrity(
    orgProfileId?: string,
    limit: number = 100,
  ): Promise<{ valid: boolean; entriesChecked: number; brokenAt?: string; details?: string }> {
    try {
      const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
      if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

      const orgId = resolvedOrgId;
      const entries = await db
        .select()
        .from(auditLogs)
        .where(eq(auditLogs.orgProfileId, orgId))
        .orderBy(desc(auditLogs.createdAt))
        .limit(limit);

      if (entries.length === 0) {
        return {
          valid: true,
          entriesChecked: 0,
          details: "No audit log entries found for this organization.",
        };
      }

      for (let i = entries.length - 1; i >= 0; i--) {
        const current = entries[i];

        const recomputedHashInput = {
          action: current.action,
          resourceType: current.resourceType,
          resourceId: current.resourceId,
          userId: current.userId,
          timestamp: current.createdAt.toISOString(),
          details: current.details,
          previousHash: current.previousHash,
          beforeState: current.beforeState,
          afterState: current.afterState,
          orgProfileId: current.orgProfileId,
        };

        const recomputedHash = AuditLogService.computeHash(recomputedHashInput);

        if (recomputedHash !== current.integrityHash) {
          return {
            valid: false,
            entriesChecked: entries.length - i,
            brokenAt: current.id,
            details: `Integrity hash mismatch at entry ${current.id} (action: ${current.action}, resource: ${current.resourceType}). The stored hash does not match the recomputed hash, indicating possible tampering.`,
          };
        }

        if (i < entries.length - 1) {
          const olderEntry = entries[i + 1];
          if (current.previousHash && current.previousHash !== olderEntry.integrityHash) {
            return {
              valid: false,
              entriesChecked: entries.length - i,
              brokenAt: current.id,
              details: `Chain link broken at entry ${current.id} (action: ${current.action}). The previousHash does not match the integrity hash of the preceding entry ${olderEntry.id}, indicating a gap or tampering in the audit chain.`,
            };
          }
        }
      }

      return {
        valid: true,
        entriesChecked: entries.length,
        details: `All ${entries.length} entries verified successfully. The hash chain is intact.`,
      };
    } catch (error: any) {
      logger.error(`[AuditLog] Chain integrity verification failed: ${error.message}`, {
        orgProfileId,
      });
      throw error;
    }
  }

  static async getChainVerificationReport(orgProfileId?: string): Promise<{
    reportId: string;
    generatedAt: string;
    orgProfileId: string;
    chainStatus: "INTACT" | "BROKEN" | "EMPTY";
    entriesChecked: number;
    brokenAt?: string;
    details: string;
    summary: string;
    recommendations?: string[];
  }> {
    const reportId = crypto.randomUUID();
    const generatedAt = new Date().toISOString();

    try {
      const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
      if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");

      const result = await AuditLogService.verifyChainIntegrity(resolvedOrgId);

      let chainStatus: "INTACT" | "BROKEN" | "EMPTY";
      let summary: string;
      let recommendations: string[] | undefined;

      if (result.entriesChecked === 0) {
        chainStatus = "EMPTY";
        summary =
          "No audit log entries exist for this organization. The audit chain has not been initialized.";
        recommendations = [
          "Ensure audit logging is enabled for all critical operations.",
          "Verify that the organization profile ID is correctly configured.",
        ];
      } else if (result.valid) {
        chainStatus = "INTACT";
        summary = `Audit chain integrity verification passed. ${result.entriesChecked} entries were examined and all cryptographic hash links are valid. No evidence of tampering or unauthorized modification was detected.`;
      } else {
        chainStatus = "BROKEN";
        summary = `Audit chain integrity verification FAILED. A break was detected after checking ${result.entriesChecked} entries. This may indicate unauthorized modification, data corruption, or system error.`;
        recommendations = [
          "Immediately investigate the flagged entry and surrounding records.",
          "Review system access logs for unauthorized database modifications.",
          "Preserve a forensic copy of the current audit log state.",
          "Engage your incident response team per your data integrity policy.",
          "Consider restoring from a verified backup if tampering is confirmed.",
        ];
      }

      return {
        reportId,
        generatedAt,
        orgProfileId: resolvedOrgId,
        chainStatus,
        entriesChecked: result.entriesChecked,
        ...(result.brokenAt ? { brokenAt: result.brokenAt } : {}),
        details: result.details || "",
        summary,
        ...(recommendations ? { recommendations } : {}),
      };
    } catch (error: any) {
      logger.error(`[AuditLog] Chain verification report generation failed: ${error.message}`, {
        orgProfileId,
      });
      return {
        reportId,
        generatedAt,
        orgProfileId: orgProfileId || getTenantContext()?.organizationId || "unknown",
        chainStatus: "BROKEN",
        entriesChecked: 0,
        details: `Verification could not be completed due to an error: ${error.message}`,
        summary:
          "Audit chain verification encountered an error and could not be completed. This should be treated as a potential integrity concern.",
        recommendations: [
          "Investigate the underlying error preventing verification.",
          "Check database connectivity and audit log table accessibility.",
          "Retry verification after resolving the reported error.",
        ],
      };
    }
  }
}
