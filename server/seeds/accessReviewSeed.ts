/**
 * Access Review Seed Data
 *
 * Seeds access_review_campaigns and access_review_certifications tables
 * with sample data for IAM User Access Reviews feature.
 *
 * Creates both customer portal campaigns (with orgProfileId) and
 * admin portal campaigns (with isAdminPortal: true).
 */

import { db } from "../db";
import {
  accessReviewCampaigns,
  accessReviewCertifications,
  users,
  type InsertAccessReviewCampaign,
} from "@shared/schema";
import { eq, sql } from "drizzle-orm";
import { logger } from "../logger";

const MAIN_ORG_ID = "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca";

type CampaignSeedData = Omit<
  InsertAccessReviewCampaign,
  "id" | "createdAt" | "updatedAt" | "completedAt"
>;

interface CertificationTemplate {
  userName: string;
  currentRole: string;
  department: string;
  daysSinceLastLogin: number;
  isInactive: boolean;
  decision: "pending" | "certified" | "revoked" | "modified" | "escalated";
  newRole: string | null;
  justification: string | null;
  riskLevel: string;
  reviewerName: string | null;
  reviewed: boolean;
  actionExecuted: boolean;
}

const ACCESS_REVIEW_CAMPAIGNS: CampaignSeedData[] = [
  {
    orgProfileId: MAIN_ORG_ID,
    name: "Q4 2025 Quarterly Access Review",
    description:
      "Standard quarterly review of all user access across the organization. Ensures access levels remain appropriate and aligned with current job responsibilities. Required under SOC 2 CC6.1 and ISO 27001 A.5.18.",
    reviewType: "quarterly",
    scope: "all_users",
    scopeFilter: null,
    startDate: new Date("2025-10-01"),
    endDate: new Date("2025-10-31"),
    reminderDays: 7,
    status: "completed",
    totalUsers: 45,
    certifiedCount: 38,
    revokedCount: 4,
    pendingCount: 3,
    createdById: null,
    reviewerId: null,
    isAdminPortal: false,
  },
  {
    orgProfileId: MAIN_ORG_ID,
    name: "Privileged Access Audit",
    description:
      "Critical review of all privileged and administrative access. Focus on service accounts, admin roles, and elevated permissions. Aligned with SOC 2 CC6.3 and MiCA Article 68 governance requirements.",
    reviewType: "ad_hoc",
    scope: "role",
    scopeFilter: { roles: ["admin", "compliance_officer", "dpo", "security_architect"] },
    startDate: new Date("2025-12-01"),
    endDate: new Date("2025-12-15"),
    reminderDays: 3,
    status: "in_progress",
    totalUsers: 12,
    certifiedCount: 6,
    revokedCount: 1,
    pendingCount: 5,
    createdById: null,
    reviewerId: null,
    isAdminPortal: false,
  },
  {
    orgProfileId: MAIN_ORG_ID,
    name: "Annual Access Certification 2026",
    description:
      "Comprehensive annual review required for SOC 2 compliance. All active users must be certified by their managers. Satisfies SOC 2 CC6.1-CC6.3 and DORA Article 9 requirements.",
    reviewType: "annual",
    scope: "all_users",
    scopeFilter: null,
    startDate: new Date("2026-01-15"),
    endDate: new Date("2026-02-15"),
    reminderDays: 14,
    status: "scheduled",
    totalUsers: 0,
    certifiedCount: 0,
    revokedCount: 0,
    pendingCount: 0,
    createdById: null,
    reviewerId: null,
    isAdminPortal: false,
  },
  {
    orgProfileId: null,
    name: "Halogate Platform Staff Access Review - Q1 2026",
    description:
      "Internal review of Halogate platform staff access to admin portal and customer data. Required for compliance with SOC 2 access controls.",
    reviewType: "quarterly",
    scope: "all_users",
    scopeFilter: { staffOnly: true },
    startDate: new Date("2026-01-01"),
    endDate: new Date("2026-01-15"),
    reminderDays: 5,
    status: "in_progress",
    totalUsers: 8,
    certifiedCount: 3,
    revokedCount: 0,
    pendingCount: 5,
    createdById: null,
    reviewerId: null,
    isAdminPortal: true,
  },
  {
    orgProfileId: null,
    name: "Halogate Critical Systems Access Audit",
    description:
      "Emergency audit of access to production databases, KMS, and infrastructure systems following security enhancement.",
    reviewType: "ad_hoc",
    scope: "role",
    scopeFilter: { roles: ["owner", "operator"], systems: ["database", "kms", "infrastructure"] },
    startDate: new Date("2025-12-15"),
    endDate: new Date("2025-12-22"),
    reminderDays: 2,
    status: "completed",
    totalUsers: 4,
    certifiedCount: 3,
    revokedCount: 1,
    pendingCount: 0,
    createdById: null,
    reviewerId: null,
    isAdminPortal: true,
  },
  {
    orgProfileId: MAIN_ORG_ID,
    name: "Inactive Users Review - Engineering",
    description:
      "Review of users with no login activity in the past 90 days. Focus on Engineering department to ensure proper offboarding. SOC 2 CC6.2 requirement for timely access revocation.",
    reviewType: "ad_hoc",
    scope: "department",
    scopeFilter: { department: "Engineering", inactiveDays: 90 },
    startDate: new Date("2025-11-15"),
    endDate: new Date("2025-11-30"),
    reminderDays: 5,
    status: "completed",
    totalUsers: 7,
    certifiedCount: 2,
    revokedCount: 5,
    pendingCount: 0,
    createdById: null,
    reviewerId: null,
    isAdminPortal: false,
  },
];

const CERTIFICATION_TEMPLATES: CertificationTemplate[] = [
  {
    userName: "Alice Johnson",
    currentRole: "compliance_officer",
    department: "Legal & Compliance",
    daysSinceLastLogin: 3,
    isInactive: false,
    decision: "certified",
    newRole: null,
    justification: "Active user with appropriate access level for role",
    riskLevel: "medium",
    reviewerName: "Sarah Miller",
    reviewed: true,
    actionExecuted: true,
  },
  {
    userName: "Bob Smith",
    currentRole: "admin",
    department: "IT",
    daysSinceLastLogin: 2,
    isInactive: false,
    decision: "certified",
    newRole: null,
    justification: "System administrator - privileged access required",
    riskLevel: "high",
    reviewerName: "Sarah Miller",
    reviewed: true,
    actionExecuted: true,
  },
  {
    userName: "Charlie Wilson",
    currentRole: "viewer",
    department: "Marketing",
    daysSinceLastLogin: 108,
    isInactive: true,
    decision: "revoked",
    newRole: null,
    justification: "User inactive for 108 days - access removed per policy",
    riskLevel: "low",
    reviewerName: "Sarah Miller",
    reviewed: true,
    actionExecuted: true,
  },
  {
    userName: "Diana Chen",
    currentRole: "privacy_analyst",
    department: "Legal & Compliance",
    daysSinceLastLogin: 1,
    isInactive: false,
    decision: "modified",
    newRole: "privacy_manager",
    justification: "Promoted to Privacy Manager - access level updated",
    riskLevel: "medium",
    reviewerName: "Sarah Miller",
    reviewed: true,
    actionExecuted: true,
  },
  {
    userName: "Elena Security",
    currentRole: "security_architect",
    department: "Security",
    daysSinceLastLogin: 1,
    isInactive: false,
    decision: "pending",
    newRole: null,
    justification: null,
    riskLevel: "high",
    reviewerName: null,
    reviewed: false,
    actionExecuted: false,
  },
  {
    userName: "Frank Former",
    currentRole: "admin",
    department: "IT Operations",
    daysSinceLastLogin: 112,
    isInactive: true,
    decision: "revoked",
    newRole: null,
    justification: "Former employee - admin access removed immediately",
    riskLevel: "high",
    reviewerName: "CTO Review",
    reviewed: true,
    actionExecuted: true,
  },
  {
    userName: "Grace Operator",
    currentRole: "compliance_officer",
    department: "Platform Operations",
    daysSinceLastLogin: 1,
    isInactive: false,
    decision: "certified",
    newRole: null,
    justification: "Active operations role - access validated",
    riskLevel: "medium",
    reviewerName: "Compliance Officer",
    reviewed: true,
    actionExecuted: true,
  },
  {
    userName: "Henry Support",
    currentRole: "viewer",
    department: "Customer Support",
    daysSinceLastLogin: 1,
    isInactive: false,
    decision: "pending",
    newRole: null,
    justification: null,
    riskLevel: "low",
    reviewerName: null,
    reviewed: false,
    actionExecuted: false,
  },
  {
    userName: "Isabel Engineer",
    currentRole: "viewer",
    department: "Engineering",
    daysSinceLastLogin: 106,
    isInactive: true,
    decision: "revoked",
    newRole: null,
    justification: "Left company - access removed",
    riskLevel: "low",
    reviewerName: "Engineering Manager",
    reviewed: true,
    actionExecuted: true,
  },
  {
    userName: "Jake Escalated",
    currentRole: "admin",
    department: "IT",
    daysSinceLastLogin: 45,
    isInactive: false,
    decision: "escalated",
    newRole: null,
    justification: "Unusual access pattern detected - escalated to security team",
    riskLevel: "high",
    reviewerName: "Security Team",
    reviewed: true,
    actionExecuted: false,
  },
];

export async function seedAccessReviewData(): Promise<{
  campaigns: { seeded: number; skipped: number };
  certifications: { seeded: number; skipped: number };
}> {
  const results = {
    campaigns: { seeded: 0, skipped: 0 },
    certifications: { seeded: 0, skipped: 0 },
  };

  logger.info("[Access Reviews] Starting seed process...");

  const seededCampaigns: Map<string, string> = new Map();

  for (const campaign of ACCESS_REVIEW_CAMPAIGNS) {
    try {
      const existing = await db
        .select()
        .from(accessReviewCampaigns)
        .where(eq(accessReviewCampaigns.name, campaign.name))
        .limit(1);

      if (existing.length === 0) {
        const [inserted] = await db
          .insert(accessReviewCampaigns)
          .values(campaign)
          .returning({ id: accessReviewCampaigns.id });

        if (inserted?.id) {
          seededCampaigns.set(campaign.name, inserted.id);
        }
        results.campaigns.seeded++;
      } else {
        seededCampaigns.set(campaign.name, existing[0].id);
        results.campaigns.skipped++;
      }
    } catch (error: any) {
      logger.error(`[Access Reviews] Failed to seed campaign "${campaign.name}":`, error.message);
    }
  }

  const existingUsers = await db
    .select({ id: users.id, email: users.email, role: users.role })
    .from(users)
    .limit(20);

  if (existingUsers.length === 0) {
    logger.info("[Access Reviews] No users found in database, skipping certifications");
    logger.info(`[Access Reviews] Seed complete:
  - Campaigns: ${results.campaigns.seeded} seeded, ${results.campaigns.skipped} skipped
  - Certifications: ${results.certifications.seeded} seeded, ${results.certifications.skipped} skipped`);
    return results;
  }

  const campaignAssignments: { campaignName: string; templateIndices: number[] }[] = [
    { campaignName: "Q4 2025 Quarterly Access Review", templateIndices: [0, 1, 2, 3] },
    { campaignName: "Privileged Access Audit", templateIndices: [1, 4, 5] },
    { campaignName: "Halogate Platform Staff Access Review - Q1 2026", templateIndices: [6, 7] },
    { campaignName: "Halogate Critical Systems Access Audit", templateIndices: [1, 5] },
    { campaignName: "Inactive Users Review - Engineering", templateIndices: [8, 9] },
  ];

  for (const { campaignName, templateIndices } of campaignAssignments) {
    const campaignId = seededCampaigns.get(campaignName);
    if (!campaignId) continue;

    for (let i = 0; i < templateIndices.length; i++) {
      const templateIndex = templateIndices[i];
      const template = CERTIFICATION_TEMPLATES[templateIndex];
      if (!template) continue;

      const user = existingUsers[i % existingUsers.length];
      const uniqueEmail = `review_${campaignId.substring(0, 8)}_${user.email}`;

      try {
        const existing = await db
          .select()
          .from(accessReviewCertifications)
          .where(eq(accessReviewCertifications.userEmail, uniqueEmail))
          .limit(1);

        if (existing.length === 0) {
          const now = new Date();
          const lastLogin = new Date(
            now.getTime() - template.daysSinceLastLogin * 24 * 60 * 60 * 1000,
          );
          const accountCreated = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);

          await db.insert(accessReviewCertifications).values({
            campaignId,
            userId: user.id,
            userEmail: uniqueEmail,
            userName: template.userName,
            currentRole: template.currentRole,
            department: template.department,
            lastLoginAt: lastLogin,
            daysSinceLastLogin: template.daysSinceLastLogin,
            accountCreatedAt: accountCreated,
            isInactive: template.isInactive,
            decision: template.decision,
            newRole: template.newRole,
            justification: template.justification,
            riskLevel: template.riskLevel,
            reviewerId: template.reviewed ? user.id : null,
            reviewerName: template.reviewerName,
            reviewedAt: template.reviewed
              ? new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
              : null,
            actionExecuted: template.actionExecuted,
            executedAt: template.actionExecuted
              ? new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000)
              : null,
            executedById: template.actionExecuted ? user.id : null,
          });
          results.certifications.seeded++;
        } else {
          results.certifications.skipped++;
        }
      } catch (error: any) {
        logger.error(
          `[Access Reviews] Failed to seed certification for "${template.userName}":`,
          error.message,
        );
      }
    }
  }

  logger.info(`[Access Reviews] Seed complete:
  - Campaigns: ${results.campaigns.seeded} seeded, ${results.campaigns.skipped} skipped
  - Certifications: ${results.certifications.seeded} seeded, ${results.certifications.skipped} skipped`);

  return results;
}

export async function seedAccessReviewDataOnStartup(): Promise<void> {
  try {
    await seedAccessReviewData();
  } catch (error: any) {
    logger.error("[Access Reviews] Startup seed failed:", error.message);
  }
}
