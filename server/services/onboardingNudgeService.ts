/**
 * Onboarding Nudge Service
 *
 * Calculates onboarding progress based on:
 * - Count of policies created
 * - Count of evidence items collected
 * - Count of vendors registered
 * - Computes milestones from actual data
 */

import { db } from "../db";
import { eq, sql, count } from "drizzle-orm";
import { policies, evidenceItems, vendorRegistry, auditFindings } from "@shared/schema";

export interface OnboardingNudge {
  id: string;
  type: "tip" | "warning" | "success" | "info";
  category:
    | "getting_started"
    | "program_setup"
    | "documentation"
    | "evidence"
    | "vendor_management";
  title: string;
  message: string;
  action?: {
    label: string;
    url: string;
  };
  dismissable: boolean;
  priority: number;
  condition: string;
}

export interface OnboardingProgress {
  overallProgress: number;
  completedSteps: string[];
  nextSteps: OnboardingNudge[];
  milestones: {
    programCreated: boolean;
    policiesGenerated: boolean;
    evidenceCollected: boolean;
    vendorsAdded: boolean;
    firstAuditReady: boolean;
  };
}

interface CountResult {
  policyCount: number;
  evidenceCount: number;
  vendorCount: number;
  publishedPolicyCount: number;
  activeEvidenceCount: number;
  approvedVendorCount: number;
  openFindingsCount: number;
}

export class OnboardingNudgeService {
  async getProgress(orgId: number): Promise<OnboardingProgress> {
    const orgIdStr = String(orgId);
    const counts = await this.getCounts(orgIdStr);

    const milestones = this.calculateMilestones(counts);
    const completedSteps = this.getCompletedSteps(milestones);
    const overallProgress = this.calculateOverallProgress(milestones);
    const nextSteps = await this.generateNextSteps(counts, milestones);

    return {
      overallProgress,
      completedSteps,
      nextSteps,
      milestones,
    };
  }

  async getNudges(orgId: number): Promise<OnboardingNudge[]> {
    const orgIdStr = String(orgId);
    const counts = await this.getCounts(orgIdStr);
    const milestones = this.calculateMilestones(counts);

    return this.generateNextSteps(counts, milestones);
  }

  private async getCounts(orgIdStr: string): Promise<CountResult> {
    const [
      policyResult,
      evidenceResult,
      vendorResult,
      publishedPolicyResult,
      activeEvidenceResult,
      approvedVendorResult,
      openFindingsResult,
    ] = await Promise.all([
      db.select({ count: count() }).from(policies).where(eq(policies.orgProfileId, orgIdStr)),
      db
        .select({ count: count() })
        .from(evidenceItems)
        .where(eq(evidenceItems.orgProfileId, orgIdStr)),
      db.select({ count: count() }).from(vendorRegistry),
      db
        .select({ count: count() })
        .from(policies)
        .where(sql`${policies.orgProfileId} = ${orgIdStr} AND ${policies.status} = 'published'`),
      db
        .select({ count: count() })
        .from(evidenceItems)
        .where(
          sql`${evidenceItems.orgProfileId} = ${orgIdStr} AND ${evidenceItems.status} = 'active'`,
        ),
      db
        .select({ count: count() })
        .from(vendorRegistry)
        .where(eq(vendorRegistry.status, "approved")),
      db
        .select({ count: count() })
        .from(auditFindings)
        .where(sql`${auditFindings.status} NOT IN ('verified_closed', 'risk_accepted')`),
    ]);

    return {
      policyCount: policyResult[0]?.count || 0,
      evidenceCount: evidenceResult[0]?.count || 0,
      vendorCount: vendorResult[0]?.count || 0,
      publishedPolicyCount: publishedPolicyResult[0]?.count || 0,
      activeEvidenceCount: activeEvidenceResult[0]?.count || 0,
      approvedVendorCount: approvedVendorResult[0]?.count || 0,
      openFindingsCount: openFindingsResult[0]?.count || 0,
    };
  }

  private calculateMilestones(counts: CountResult) {
    return {
      programCreated: counts.policyCount > 0 || counts.evidenceCount > 0,
      policiesGenerated: counts.publishedPolicyCount >= 3,
      evidenceCollected: counts.activeEvidenceCount >= 5,
      vendorsAdded: counts.approvedVendorCount >= 1,
      firstAuditReady:
        counts.publishedPolicyCount >= 5 &&
        counts.activeEvidenceCount >= 10 &&
        counts.openFindingsCount === 0,
    };
  }

  private getCompletedSteps(milestones: OnboardingProgress["milestones"]): string[] {
    const steps: string[] = [];

    if (milestones.programCreated) steps.push("program_created");
    if (milestones.policiesGenerated) steps.push("policies_generated");
    if (milestones.evidenceCollected) steps.push("evidence_collected");
    if (milestones.vendorsAdded) steps.push("vendors_added");
    if (milestones.firstAuditReady) steps.push("audit_ready");

    return steps;
  }

  private calculateOverallProgress(milestones: OnboardingProgress["milestones"]): number {
    const weights = {
      programCreated: 10,
      policiesGenerated: 25,
      evidenceCollected: 25,
      vendorsAdded: 15,
      firstAuditReady: 25,
    };

    let progress = 0;
    for (const [key, completed] of Object.entries(milestones)) {
      if (completed) {
        progress += weights[key as keyof typeof weights] || 0;
      }
    }

    return Math.min(100, progress);
  }

  private async generateNextSteps(
    counts: CountResult,
    milestones: OnboardingProgress["milestones"],
  ): Promise<OnboardingNudge[]> {
    const nudges: OnboardingNudge[] = [];

    if (!milestones.programCreated) {
      nudges.push({
        id: "nudge-start-program",
        type: "tip",
        category: "getting_started",
        title: "Start Your Privacy Program",
        message:
          "Begin by creating your first policy or uploading evidence to establish your compliance foundation.",
        action: {
          label: "Create Policy",
          url: "/policies",
        },
        dismissable: false,
        priority: 1,
        condition: "no_policies_or_evidence",
      });
    }

    if (milestones.programCreated && !milestones.policiesGenerated) {
      nudges.push({
        id: "nudge-create-policies",
        type: "info",
        category: "documentation",
        title: "Expand Your Policy Library",
        message: `You have ${counts.publishedPolicyCount} published policies. Create at least 3 to establish core governance.`,
        action: {
          label: "View Policies",
          url: "/policies",
        },
        dismissable: true,
        priority: 2,
        condition: "less_than_3_published_policies",
      });
    }

    if (!milestones.evidenceCollected) {
      const neededEvidence = 5 - counts.activeEvidenceCount;
      nudges.push({
        id: "nudge-collect-evidence",
        type: "info",
        category: "evidence",
        title: "Build Your Evidence Library",
        message: `Upload ${neededEvidence} more evidence item(s) to demonstrate compliance controls.`,
        action: {
          label: "Upload Evidence",
          url: "/evidence-library",
        },
        dismissable: true,
        priority: 3,
        condition: "less_than_5_active_evidence",
      });
    }

    if (!milestones.vendorsAdded) {
      nudges.push({
        id: "nudge-add-vendors",
        type: "info",
        category: "vendor_management",
        title: "Register Your Vendors",
        message:
          "Document third-party vendors that process data on your behalf to track compliance requirements.",
        action: {
          label: "Add Vendor",
          url: "/vendor-management",
        },
        dismissable: true,
        priority: 4,
        condition: "no_approved_vendors",
      });
    }

    if (milestones.policiesGenerated && milestones.evidenceCollected && milestones.vendorsAdded) {
      if (counts.openFindingsCount > 0) {
        nudges.push({
          id: "nudge-resolve-findings",
          type: "warning",
          category: "program_setup",
          title: "Resolve Open Audit Findings",
          message: `Address ${counts.openFindingsCount} open finding(s) to achieve audit readiness.`,
          action: {
            label: "View Findings",
            url: "/audit-findings",
          },
          dismissable: false,
          priority: 1,
          condition: "has_open_findings",
        });
      } else if (!milestones.firstAuditReady) {
        nudges.push({
          id: "nudge-complete-program",
          type: "tip",
          category: "program_setup",
          title: "Almost Audit Ready!",
          message:
            "Continue building your policy library and evidence collection to reach full audit readiness.",
          action: {
            label: "View Dashboard",
            url: "/dashboard",
          },
          dismissable: true,
          priority: 2,
          condition: "close_to_audit_ready",
        });
      }
    }

    if (milestones.firstAuditReady) {
      nudges.push({
        id: "nudge-audit-ready",
        type: "success",
        category: "program_setup",
        title: "Congratulations! You're Audit Ready",
        message:
          "Your compliance program has reached audit readiness. Consider scheduling a pre-audit assessment.",
        action: {
          label: "Audit Center",
          url: "/audit-center",
        },
        dismissable: true,
        priority: 10,
        condition: "audit_ready",
      });
    }

    return nudges.sort((a, b) => a.priority - b.priority);
  }
}

export const onboardingNudgeService = new OnboardingNudgeService();
