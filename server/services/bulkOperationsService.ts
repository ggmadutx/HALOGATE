/**
 * Bulk Operations Service
 * Handles batch processing for admin operations like partner approvals,
 * tenant provisioning, and status updates.
 */

import { storage } from "../storage";
import { provisionOneClick } from "../operations/oneClickProvisioning";
import type { ResellerPartner, ResellerClientSubmission, PortalActivityLog } from "@shared/schema";

export interface BulkOperationResult {
  success: boolean;
  totalProcessed: number;
  successCount: number;
  failureCount: number;
  results: Array<{
    id: string;
    success: boolean;
    message: string;
    error?: string;
  }>;
  operationId: string;
}

async function logBulkOperation(
  action: string,
  resource: string,
  userId: string | undefined,
  metadata: Record<string, any>,
): Promise<PortalActivityLog> {
  return await storage.createPortalActivityLog({
    portalType: "admin",
    userId: userId || null,
    action,
    resource,
    metadata: {
      ...metadata,
      success: true,
    },
    occurredAt: new Date(),
  });
}

export async function bulkApprovePartners(
  partnerIds: string[],
  approvedBy: string,
): Promise<BulkOperationResult> {
  const operationId = `bulk-approve-${Date.now()}`;
  const results: BulkOperationResult["results"] = [];
  let successCount = 0;
  let failureCount = 0;

  for (const partnerId of partnerIds) {
    try {
      const partner = await storage.getResellerPartner(partnerId);
      if (!partner) {
        results.push({
          id: partnerId,
          success: false,
          message: "Partner not found",
          error: "NOT_FOUND",
        });
        failureCount++;
        continue;
      }

      if (partner.isActive) {
        results.push({
          id: partnerId,
          success: false,
          message: "Partner already approved",
          error: "ALREADY_APPROVED",
        });
        failureCount++;
        continue;
      }

      await storage.updateResellerPartner(partnerId, {
        isActive: true,
        updatedAt: new Date(),
      });

      results.push({
        id: partnerId,
        success: true,
        message: `Partner ${partner.companyName} approved successfully`,
      });
      successCount++;
    } catch (error) {
      results.push({
        id: partnerId,
        success: false,
        message: "Failed to approve partner",
        error: error instanceof Error ? error.message : "Unknown error",
      });
      failureCount++;
    }
  }

  await logBulkOperation("bulk_approve_partners", "reseller_partners", approvedBy, {
    operationId,
    totalProcessed: partnerIds.length,
    successCount,
    failureCount,
    partnerIds,
  });

  return {
    success: failureCount === 0,
    totalProcessed: partnerIds.length,
    successCount,
    failureCount,
    results,
    operationId,
  };
}

export async function bulkProvisionTenants(
  submissionIds: string[],
  triggeredBy: string,
): Promise<BulkOperationResult> {
  const operationId = `bulk-provision-${Date.now()}`;
  const results: BulkOperationResult["results"] = [];
  let successCount = 0;
  let failureCount = 0;

  for (const submissionId of submissionIds) {
    try {
      const submission = await storage.getResellerClientSubmission(submissionId);
      if (!submission) {
        results.push({
          id: submissionId,
          success: false,
          message: "Submission not found",
          error: "NOT_FOUND",
        });
        failureCount++;
        continue;
      }

      if (submission.status !== "approved") {
        results.push({
          id: submissionId,
          success: false,
          message: `Submission status is '${submission.status}', must be 'approved' to provision`,
          error: "INVALID_STATUS",
        });
        failureCount++;
        continue;
      }

      if (submission.provisionedOrgId) {
        results.push({
          id: submissionId,
          success: false,
          message: "Tenant already provisioned",
          error: "ALREADY_PROVISIONED",
        });
        failureCount++;
        continue;
      }

      await storage.updateResellerClientSubmission(submissionId, {
        status: "provisioning",
        updatedAt: new Date(),
      });

      const mapCompanySize = (size: string) => {
        const mapping: Record<string, "startup" | "small" | "medium" | "large" | "enterprise"> = {
          "1-10": "startup",
          "11-50": "small",
          "51-200": "medium",
          "201-1000": "large",
          "1000+": "enterprise",
        };
        return mapping[size] || "medium";
      };

      const provisionResult = await provisionOneClick({
        companyName: submission.clientCompanyName,
        industry: submission.clientIndustry || "general",
        companySize: mapCompanySize(submission.clientCompanySize),
        companyType: submission.clientCompanyType,
        regulations: (submission.targetRegulations as string[]) || ["GDPR"],
        userId: triggeredBy,
      });

      if (provisionResult.success) {
        await storage.updateResellerClientSubmission(submissionId, {
          status: "active",
          provisionedOrgId: provisionResult.orgProfileId,
          updatedAt: new Date(),
        });

        results.push({
          id: submissionId,
          success: true,
          message: `Tenant provisioned for ${submission.clientCompanyName}`,
        });
        successCount++;
      } else {
        await storage.updateResellerClientSubmission(submissionId, {
          status: "approved",
          updatedAt: new Date(),
        });

        results.push({
          id: submissionId,
          success: false,
          message: "Provisioning failed",
          error: "PROVISIONING_ERROR",
        });
        failureCount++;
      }
    } catch (error) {
      results.push({
        id: submissionId,
        success: false,
        message: "Failed to provision tenant",
        error: error instanceof Error ? error.message : "Unknown error",
      });
      failureCount++;
    }
  }

  await logBulkOperation("bulk_provision_tenants", "reseller_client_submissions", triggeredBy, {
    operationId,
    totalProcessed: submissionIds.length,
    successCount,
    failureCount,
    submissionIds,
  });

  return {
    success: failureCount === 0,
    totalProcessed: submissionIds.length,
    successCount,
    failureCount,
    results,
    operationId,
  };
}

export type EntityType = "partner" | "submission" | "org_profile";

export async function bulkUpdateStatus(
  entityType: EntityType,
  entityIds: string[],
  newStatus: string,
  updatedBy: string,
): Promise<BulkOperationResult> {
  const operationId = `bulk-status-${Date.now()}`;
  const results: BulkOperationResult["results"] = [];
  let successCount = 0;
  let failureCount = 0;

  for (const entityId of entityIds) {
    try {
      let success = false;
      let entityName = "";

      switch (entityType) {
        case "partner": {
          const partner = await storage.getResellerPartner(entityId);
          if (!partner) {
            throw new Error("Partner not found");
          }
          entityName = partner.companyName;
          if (newStatus === "active") {
            await storage.updateResellerPartner(entityId, {
              isActive: true,
              updatedAt: new Date(),
            });
          } else if (newStatus === "inactive") {
            await storage.updateResellerPartner(entityId, {
              isActive: false,
              updatedAt: new Date(),
            });
          }
          success = true;
          break;
        }

        case "submission": {
          const submission = await storage.getResellerClientSubmission(entityId);
          if (!submission) {
            throw new Error("Submission not found");
          }
          entityName = submission.clientCompanyName;
          await storage.updateResellerClientSubmission(entityId, {
            status: newStatus as any,
            updatedAt: new Date(),
          });
          success = true;
          break;
        }

        case "org_profile": {
          const org = await storage.getOrgProfile(entityId);
          if (!org) {
            throw new Error("Organization not found");
          }
          entityName = org.name;
          await storage.updateOrgProfile(entityId, {
            currentStage: newStatus as any,
            updatedAt: new Date(),
          });
          success = true;
          break;
        }

        default:
          throw new Error(`Unknown entity type: ${entityType}`);
      }

      if (success) {
        results.push({
          id: entityId,
          success: true,
          message: `${entityName} status updated to ${newStatus}`,
        });
        successCount++;
      }
    } catch (error) {
      results.push({
        id: entityId,
        success: false,
        message: "Failed to update status",
        error: error instanceof Error ? error.message : "Unknown error",
      });
      failureCount++;
    }
  }

  await logBulkOperation("bulk_update_status", entityType, updatedBy, {
    operationId,
    entityType,
    newStatus,
    totalProcessed: entityIds.length,
    successCount,
    failureCount,
    entityIds,
  });

  return {
    success: failureCount === 0,
    totalProcessed: entityIds.length,
    successCount,
    failureCount,
    results,
    operationId,
  };
}

export async function getBulkOperationHistory(limit: number = 50): Promise<PortalActivityLog[]> {
  const allLogs = await storage.getPortalActivityLogs();

  const bulkOpsLogs = allLogs
    .filter((log) => log.action.startsWith("bulk_") && log.portalType === "admin")
    .slice(0, limit);

  return bulkOpsLogs;
}
