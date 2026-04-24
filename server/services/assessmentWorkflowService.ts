/**
 * AssessmentWorkflowService
 * --------------------------------------------------------------
 * Cross-cutting governance for the customer-portal assessment suite
 * (PIA, DPIA, LIA, TIA, AIIA).
 *
 * Provides a single, audited path for every status transition so that
 * SOC 2 CC7.2, ISO 27001 A.8.15, GDPR Art. 35(7), and FATF R.18
 * evidence requirements are satisfied uniformly.
 *
 * Responsibilities
 *   1. Segregation-of-duties enforcement (creator ≠ approver, role gate)
 *   2. Required-field completeness gating before approval
 *   3. Lock semantics – approved records are immutable until a
 *      "material change" re-opens a new version
 *   4. Append-only status-transition ledger with hash chaining
 *   5. AuditLogService.log delegation (no silent stubs)
 */
import crypto from "crypto";
import { db } from "../db";
import {
  assessmentStatusTransitions,
  type InsertAssessmentStatusTransition,
} from "@shared/schema";
import { and, desc, eq } from "drizzle-orm";
import { AuditLogService } from "./auditLogService";
import { logger } from "../lib/logger";

export type AssessmentType = "pia" | "dpia" | "lia" | "tia" | "aiia";

export type AssessmentStatus =
  | "draft"
  | "in_review"
  | "pending_approval"
  | "pending_dpo_approval"
  | "approved"
  | "approved_with_conditions"
  | "rejected"
  | "requires_consultation"
  | "archived";

export const APPROVAL_ROLES_BY_TYPE: Record<AssessmentType, string[]> = {
  pia: ["dpo", "compliance_officer", "privacy_officer", "admin"],
  dpia: ["dpo", "compliance_officer", "privacy_officer", "admin"],
  lia: ["dpo", "compliance_officer", "privacy_officer", "admin"],
  tia: ["dpo", "compliance_officer", "privacy_officer", "admin"],
  aiia: [
    "dpo",
    "compliance_officer",
    "privacy_officer",
    "ai_governance_officer",
    "admin",
  ],
};

export const REQUIRED_APPROVAL_FIELDS: Record<AssessmentType, string[]> = {
  pia: ["overallRiskLevel", "necessityJustification"],
  dpia: ["overallRisk", "mitigationMeasures"],
  lia: ["overallAssessment", "balancingTestResult", "assessmentOutcome"],
  tia: ["overallRisk", "transferMechanism"],
  aiia: ["riskLevel", "biasMitigationMeasures"],
};

export interface ApprovalContext {
  assessmentType: AssessmentType;
  record: any;
  user: { id: string; role?: string; email?: string; name?: string };
  toStatus: AssessmentStatus;
  reason?: string;
}

export interface WorkflowError extends Error {
  statusCode: number;
  code: string;
}

function workflowError(
  statusCode: number,
  code: string,
  message: string,
): WorkflowError {
  const err = new Error(message) as WorkflowError;
  err.statusCode = statusCode;
  err.code = code;
  return err;
}

export class AssessmentWorkflowService {
  /**
   * Throws if the transition is not allowed.
   * Returns the integrity payload that should be stored on the record
   * when the transition is an approval (caller writes it).
   */
  static enforceApprovalGate(ctx: ApprovalContext): {
    isApproval: boolean;
    integrityHash?: string;
  } {
    const { assessmentType, record, user, toStatus } = ctx;

    if (!record) {
      throw workflowError(404, "RECORD_NOT_FOUND", "Assessment not found");
    }

    // 1. Lock check – approved/locked records can only be modified through
    //    an explicit re-open path, never via a normal update.
    if (record.lockedAt && toStatus !== "archived") {
      throw workflowError(
        409,
        "RECORD_LOCKED",
        "Assessment is locked after approval. Create a new version via material-change re-open.",
      );
    }

    const isApproval =
      toStatus === "approved" || toStatus === "approved_with_conditions";

    if (!isApproval) {
      return { isApproval: false };
    }

    // 2. Role gate
    const allowed = APPROVAL_ROLES_BY_TYPE[assessmentType] || [];
    if (!user.role || !allowed.includes(user.role)) {
      throw workflowError(
        403,
        "INSUFFICIENT_ROLE",
        `Approval requires one of: ${allowed.join(", ")}`,
      );
    }

    // 3. Segregation of duties – creator ≠ approver
    const creatorField = record.createdBy ?? record.assessedBy ?? null;
    if (creatorField && creatorField === user.id) {
      throw workflowError(
        403,
        "SEGREGATION_OF_DUTIES",
        "The creator/assessor of an assessment cannot approve it.",
      );
    }

    // 4. Required-field completeness
    const required = REQUIRED_APPROVAL_FIELDS[assessmentType] || [];
    const missing = required.filter((f) => {
      const v = record[f];
      if (v == null) return true;
      if (typeof v === "string" && v.trim() === "") return true;
      if (Array.isArray(v) && v.length === 0) return true;
      return false;
    });
    if (missing.length > 0) {
      throw workflowError(
        422,
        "INCOMPLETE_FOR_APPROVAL",
        `Cannot approve: missing required fields → ${missing.join(", ")}`,
      );
    }

    // 5. Compute integrity hash over the approval payload
    const hashPayload = {
      assessmentType,
      recordId: record.id,
      orgProfileId: record.orgProfileId,
      toStatus,
      approverUserId: user.id,
      approverRole: user.role,
      approvedAt: new Date().toISOString(),
      snapshot: record,
    };
    const integrityHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(hashPayload))
      .digest("hex");

    return { isApproval: true, integrityHash };
  }

  /**
   * Returns the patch object to merge into the update for an approval.
   */
  static buildApprovalPatch(
    user: { id: string; role?: string },
    integrityHash: string,
    toStatus: AssessmentStatus,
  ) {
    const now = new Date();
    return {
      status: toStatus,
      approvedBy: user.id,
      approvedAt: now,
      approverRoleSnapshot: user.role || null,
      lockedAt: now,
      lockedBy: user.id,
      integrityHash,
      updatedAt: now,
    };
  }

  /**
   * Append an entry to the assessment_status_transitions ledger AND
   * mirror it into the central audit log.  Hash-chained per (org, type, id).
   */
  static async recordTransition(params: {
    orgProfileId?: string | null;
    assessmentType: AssessmentType;
    assessmentId: string;
    fromStatus?: string | null;
    toStatus: string;
    user: { id: string; role?: string; email?: string; name?: string };
    reason?: string;
    metadata?: Record<string, any>;
    req?: any;
  }): Promise<string> {
    const {
      orgProfileId,
      assessmentType,
      assessmentId,
      fromStatus,
      toStatus,
      user,
      reason,
      metadata,
      req,
    } = params;

    // Hash chain – fetch previous transition for this (org, type, id)
    const conditions = [
      eq(assessmentStatusTransitions.assessmentType, assessmentType as any),
      eq(assessmentStatusTransitions.assessmentId, assessmentId),
    ];
    if (orgProfileId) {
      conditions.push(
        eq(assessmentStatusTransitions.orgProfileId, orgProfileId),
      );
    }
    const [last] = await db
      .select({ integrityHash: assessmentStatusTransitions.integrityHash })
      .from(assessmentStatusTransitions)
      .where(and(...conditions))
      .orderBy(desc(assessmentStatusTransitions.createdAt))
      .limit(1);

    const previousHash = last?.integrityHash ?? null;
    const integrityHash = crypto
      .createHash("sha256")
      .update(
        JSON.stringify({
          orgProfileId,
          assessmentType,
          assessmentId,
          fromStatus,
          toStatus,
          actorUserId: user.id,
          actorRole: user.role,
          reason,
          metadata,
          previousHash,
          ts: new Date().toISOString(),
        }),
      )
      .digest("hex");

    const insert: InsertAssessmentStatusTransition = {
      orgProfileId: orgProfileId ?? null,
      assessmentType: assessmentType as any,
      assessmentId,
      fromStatus: fromStatus ?? null,
      toStatus,
      actorUserId: user.id,
      actorRole: user.role ?? null,
      actorEmail: user.email ?? null,
      reason: reason ?? null,
      metadata: metadata ? JSON.stringify(metadata) : null,
      integrityHash,
      previousHash,
    };

    let insertedId: string | undefined;
    try {
      const [row] = await db
        .insert(assessmentStatusTransitions)
        .values(insert)
        .returning({ id: assessmentStatusTransitions.id });
      insertedId = row?.id;
    } catch (err: any) {
      logger.error(
        `[AssessmentWorkflow] Failed to insert transition: ${err.message}`,
      );
    }

    // Mirror to central audit log so the global hash chain also records it
    try {
      await AuditLogService.log({
        orgProfileId: orgProfileId ?? undefined,
        userId: user.id,
        userName: user.name || user.email,
        action: `${assessmentType.toUpperCase()}_${toStatus.toUpperCase()}`,
        resourceType: `assessment.${assessmentType}`,
        resourceId: assessmentId,
        severity: ["approved", "approved_with_conditions", "rejected"].includes(
          toStatus,
        )
          ? "warning"
          : "info",
        details: {
          fromStatus,
          toStatus,
          reason,
          actorRole: user.role,
          transitionId: insertedId,
          transitionHash: integrityHash,
          ...(metadata || {}),
        },
        ipAddress: req?.ip || req?.headers?.["x-forwarded-for"],
        userAgent: req?.headers?.["user-agent"],
      });
    } catch (err: any) {
      logger.error(
        `[AssessmentWorkflow] Failed to mirror to audit log: ${err.message}`,
      );
    }

    return integrityHash;
  }

  /**
   * Convenience wrapper – throws if a record is locked.
   */
  static requireUnlocked(record: any) {
    if (record?.lockedAt) {
      throw workflowError(
        409,
        "RECORD_LOCKED",
        "Assessment is locked after approval. Material-change re-open required.",
      );
    }
  }
}
