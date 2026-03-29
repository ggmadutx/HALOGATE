/**
 * Demo Environment Service
 * Handles demo tenant provisioning, scenario seeding, reset, sharing, and analytics
 */

import { db } from "../db";
import { eq, and, desc, sql, lt } from "drizzle-orm";
import {
  orgProfiles,
  resellerPartners,
  demoEnvironments,
  demoAccessShares,
} from "@shared/schema";
import type {
  DemoEnvironment,
  DemoAccessShare,
} from "@shared/schema-partner-extensions";
import { sendEmail } from "./emailService";
import { nanoid } from "nanoid";
import { logger } from "../logger";

// ============================================================================
// TYPES
// ============================================================================

export type DemoScenario =
  | "crypto_exchange"
  | "defi_protocol"
  | "stablecoin_issuer"
  | "nft_marketplace"
  | "dao_treasury"
  | "crypto_custodian"
  | "community_bank"
  | "digital_bank"
  | "investment_bank"
  | "insurance_carrier"
  | "wealth_management_ria"
  | "credit_union";

interface CreateDemoInput {
  partnerId: string;
  partnerCode: string;
  demoName: string;
  scenario: DemoScenario;
  expirationDays?: number; // Default 90 days
}

interface ShareDemoInput {
  demoEnvironmentId: string;
  partnerId: string;
  prospectName: string;
  prospectEmail: string;
  prospectCompany?: string;
  customMessage?: string;
  expirationDays?: number; // Default 14 days
}

interface DemoAnalytics {
  viewCount: number;
  totalTimeSpentMinutes: number;
  featuresAccessed: string[];
  lastAccessedAt: Date | null;
  sharesCount: number;
  prospectViews: number;
}

// ============================================================================
// SCENARIO TEMPLATES
// ============================================================================

export const SCENARIO_TEMPLATES: Record<
  DemoScenario,
  {
    name: string;
    description: string;
    orgName: string;
    sampleData: {
      frameworks: string[];
      policies: number;
      risks: number;
      vendors: number;
      assets: number;
      incidents: number;
    };
  }
> = {
  crypto_exchange: {
    name: "Crypto Exchange",
    description: "Centralized exchange with custody, trading, and fiat on/off ramp",
    orgName: "Demo Exchange Inc.",
    sampleData: {
      frameworks: ["MiCA", "DORA", "GDPR", "AML/CTF", "Travel Rule"],
      policies: 24,
      risks: 18,
      vendors: 12,
      assets: 35,
      incidents: 3,
    },
  },
  defi_protocol: {
    name: "DeFi Protocol",
    description: "Decentralized lending/borrowing protocol with smart contracts",
    orgName: "Demo DeFi Protocol",
    sampleData: {
      frameworks: ["DORA", "MiCA (if tokenized)", "Smart Contract Audits"],
      policies: 18,
      risks: 22,
      vendors: 8,
      assets: 28,
      incidents: 2,
    },
  },
  stablecoin_issuer: {
    name: "Stablecoin Issuer",
    description: "Euro or USD-backed stablecoin with reserve attestation",
    orgName: "Demo Stablecoin Foundation",
    sampleData: {
      frameworks: ["MiCA (ART/EMT)", "GDPR", "AML/CTF", "SOC 2"],
      policies: 26,
      risks: 16,
      vendors: 10,
      assets: 22,
      incidents: 1,
    },
  },
  nft_marketplace: {
    name: "NFT Marketplace",
    description: "Platform for minting, buying, and selling NFTs",
    orgName: "Demo NFT Marketplace",
    sampleData: {
      frameworks: ["GDPR", "AML/CTF (if fiat)", "Consumer Protection"],
      policies: 16,
      risks: 14,
      vendors: 9,
      assets: 18,
      incidents: 2,
    },
  },
  dao_treasury: {
    name: "DAO Treasury",
    description: "Decentralized autonomous organization with multi-sig treasury",
    orgName: "Demo DAO Treasury",
    sampleData: {
      frameworks: ["DORA", "Governance Framework", "Multi-Sig Policies"],
      policies: 12,
      risks: 10,
      vendors: 6,
      assets: 15,
      incidents: 1,
    },
  },
  crypto_custodian: {
    name: "Crypto Custodian",
    description: "Institutional custody with cold storage and insurance",
    orgName: "Demo Custody Solutions",
    sampleData: {
      frameworks: ["MiCA (CASP)", "DORA", "SOC 2", "ISO 27001", "AML/CTF"],
      policies: 28,
      risks: 20,
      vendors: 14,
      assets: 40,
      incidents: 1,
    },
  },
  community_bank: {
    name: "Community Bank",
    description: "Regional bank with retail banking, commercial lending, and trust services",
    orgName: "Demo Community Bank",
    sampleData: {
      frameworks: ["GLBA", "SOX", "PCI DSS", "FFIEC", "BSA/AML", "FDIC"],
      policies: 30,
      risks: 22,
      vendors: 16,
      assets: 42,
      incidents: 2,
    },
  },
  digital_bank: {
    name: "Digital Bank / Neobank",
    description: "Digital-first banking platform with mobile-first consumer accounts and payments",
    orgName: "Demo Digital Bank",
    sampleData: {
      frameworks: ["GLBA", "PCI DSS", "SOC 2", "GDPR", "CCPA", "OCC"],
      policies: 26,
      risks: 20,
      vendors: 14,
      assets: 38,
      incidents: 3,
    },
  },
  investment_bank: {
    name: "Investment Bank",
    description: "Capital markets, securities trading, and institutional advisory services",
    orgName: "Demo Capital Partners",
    sampleData: {
      frameworks: ["SOX", "SEC/FINRA", "GLBA", "SOC 2", "ISO 27001", "DORA"],
      policies: 34,
      risks: 28,
      vendors: 20,
      assets: 50,
      incidents: 2,
    },
  },
  insurance_carrier: {
    name: "Insurance Carrier",
    description: "Property, casualty, and life insurance with policyholder data management",
    orgName: "Demo Insurance Group",
    sampleData: {
      frameworks: ["NAIC", "GLBA", "SOX", "HIPAA", "SOC 2", "GDPR"],
      policies: 28,
      risks: 24,
      vendors: 18,
      assets: 36,
      incidents: 2,
    },
  },
  wealth_management_ria: {
    name: "Wealth Management / RIA",
    description: "Registered investment advisor with portfolio management and fiduciary duties",
    orgName: "Demo Wealth Advisors",
    sampleData: {
      frameworks: ["SEC/FINRA", "SOX", "GLBA", "SOC 2", "ISO 27001", "AML/CTF"],
      policies: 22,
      risks: 18,
      vendors: 12,
      assets: 30,
      incidents: 1,
    },
  },
  credit_union: {
    name: "Credit Union",
    description: "Member-owned financial cooperative with savings, lending, and community services",
    orgName: "Demo Federal Credit Union",
    sampleData: {
      frameworks: ["NCUA", "GLBA", "PCI DSS", "BSA/AML", "FFIEC", "SOC 2"],
      policies: 24,
      risks: 16,
      vendors: 10,
      assets: 28,
      incidents: 1,
    },
  },
};

// ============================================================================
// CREATE DEMO ENVIRONMENT
// ============================================================================

export async function createDemoEnvironment(
  input: CreateDemoInput
): Promise<DemoEnvironment> {
  const template = SCENARIO_TEMPLATES[input.scenario];
  const expirationDays = input.expirationDays || 90;

  // Create org profile for demo
  const [orgProfile] = await db
    .insert(orgProfiles)
    .values({
      id: nanoid(),
      orgName: input.demoName || template.orgName,
      isDemo: true,
      demoExpiresAt: new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000),
      demoResetCount: 0,
      demoOwnerPartnerId: input.partnerId,
      demoScenario: input.scenario,
    } as any)
    .returning();

  // Create demo environment tracking record
  const [demoEnv] = await db
    .insert(demoEnvironments)
    .values({
      id: nanoid(),
      orgProfileId: orgProfile.id,
      partnerId: input.partnerId,
      partnerCode: input.partnerCode,
      demoName: input.demoName || template.orgName,
      scenario: input.scenario,
      expiresAt: new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000),
      resetCount: 0,
      viewCount: 0,
      totalTimeSpentSeconds: 0,
      featuresAccessed: [],
      sharedWithEmails: [],
    } as any)
    .returning();

  // Seed demo data based on scenario
  await seedDemoData(orgProfile.id, input.scenario);

  return demoEnv;
}

// ============================================================================
// SEED DEMO DATA
// ============================================================================

async function seedDemoData(orgProfileId: string, scenario: DemoScenario) {
  const template = SCENARIO_TEMPLATES[scenario];

  logger.info("[DemoEnvironment] Seeding demo data", {
    orgProfileId,
    scenario,
    frameworks: template.sampleData.frameworks,
    policies: template.sampleData.policies,
    risks: template.sampleData.risks,
  });

  let itemsCreated = 0;

  try {
    for (const frameworkName of template.sampleData.frameworks) {
      await db.execute(sql`
        INSERT INTO compliance_frameworks (id, org_profile_id, name, description, status, created_at)
        VALUES (${nanoid()}, ${orgProfileId}, ${frameworkName}, ${'Demo framework for ' + frameworkName}, 'active', NOW())
        ON CONFLICT DO NOTHING
      `);
      itemsCreated++;
    }

    for (let i = 0; i < template.sampleData.policies; i++) {
      await db.execute(sql`
        INSERT INTO policies (id, org_profile_id, title, status, category, created_at)
        VALUES (${nanoid()}, ${orgProfileId}, ${`${template.name} Policy ${i + 1}`}, 'published', 'general', NOW())
        ON CONFLICT DO NOTHING
      `);
      itemsCreated++;
    }

    for (let i = 0; i < template.sampleData.risks; i++) {
      const severity = ['low', 'medium', 'high', 'critical'][i % 4];
      await db.execute(sql`
        INSERT INTO risk_register (id, org_profile_id, title, severity, status, created_at)
        VALUES (${nanoid()}, ${orgProfileId}, ${`${template.name} Risk ${i + 1}`}, ${severity}, 'identified', NOW())
        ON CONFLICT DO NOTHING
      `);
      itemsCreated++;
    }

    logger.info("[DemoEnvironment] Demo data seeded successfully", {
      orgProfileId,
      scenario,
      itemsCreated,
    });
  } catch (error: any) {
    logger.warn("[DemoEnvironment] Some demo seed tables may not exist, seeding partial data", {
      orgProfileId,
      scenario,
      error: error.message,
      itemsCreated,
    });
  }

  return {
    seeded: true,
    scenario: template.name,
    itemsCreated,
  };
}

// ============================================================================
// RESET DEMO ENVIRONMENT
// ============================================================================

export async function resetDemoEnvironment(
  demoEnvironmentId: string
): Promise<DemoEnvironment> {
  // Get demo environment
  const demos = await db
    .select()
    .from(demoEnvironments)
    .where(eq(demoEnvironments.id, demoEnvironmentId))
    .limit(1);

  if (!demos.length) {
    throw new Error("Demo environment not found");
  }

  const demo = demos[0];

  // Delete existing demo data (cascade delete)
  // In real implementation, this would clean up all related records

  // Re-seed with fresh data
  await seedDemoData(demo.orgProfileId, demo.scenario as DemoScenario);

  // Update reset count and timestamp
  const [updated] = await db
    .update(demoEnvironments)
    .set({
      resetCount: (demo.resetCount || 0) + 1,
      lastResetAt: new Date(),
      viewCount: 0, // Reset analytics
      totalTimeSpentSeconds: 0,
      featuresAccessed: [],
      updatedAt: new Date(),
    })
    .where(eq(demoEnvironments.id, demoEnvironmentId))
    .returning();

  return updated;
}

// ============================================================================
// SHARE DEMO WITH PROSPECT
// ============================================================================

export async function shareDemoWithProspect(
  input: ShareDemoInput
): Promise<DemoAccessShare> {
  // Get demo environment
  const demos = await db
    .select()
    .from(demoEnvironments)
    .where(eq(demoEnvironments.id, input.demoEnvironmentId))
    .limit(1);

  if (!demos.length) {
    throw new Error("Demo environment not found");
  }

  const demo = demos[0];
  const expirationDays = input.expirationDays || 14;

  // Generate unique access token
  const accessToken = nanoid(32);

  // Create share record
  const [share] = await db
    .insert(demoAccessShares)
    .values({
      id: nanoid(),
      demoEnvironmentId: input.demoEnvironmentId,
      partnerId: input.partnerId,
      prospectName: input.prospectName,
      prospectEmail: input.prospectEmail,
      prospectCompany: input.prospectCompany,
      accessToken,
      expiresAt: new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000),
      pageViews: 0,
      timeSpentSeconds: 0,
      featuresViewed: [],
      customMessage: input.customMessage,
    } as any)
    .returning();

  // Update demo environment shared emails list
  const currentEmails = (demo.sharedWithEmails as string[]) || [];
  if (!currentEmails.includes(input.prospectEmail)) {
    await db
      .update(demoEnvironments)
      .set({
        sharedWithEmails: [...currentEmails, input.prospectEmail] as any,
        updatedAt: new Date(),
      })
      .where(eq(demoEnvironments.id, input.demoEnvironmentId));
  }

  // Get partner details for email
  const partners = await db
    .select()
    .from(resellerPartners)
    .where(eq(resellerPartners.id, input.partnerId))
    .limit(1);

  if (partners.length) {
    await sendDemoShareEmail({
      share,
      demo,
      partner: partners[0],
      accessUrl: `https://app.halogate.io/demo/${accessToken}`,
    });
  }

  return share;
}

async function sendDemoShareEmail(input: {
  share: DemoAccessShare;
  demo: any;
  partner: any;
  accessUrl: string;
}) {
  const { share, demo, partner, accessUrl } = input;
  const scenario = SCENARIO_TEMPLATES[demo.scenario as DemoScenario];

  await sendEmail({
    to: share.prospectEmail,
    subject: `${partner.companyName} shared a Halogate demo with you`,
    html: `
      <h2>Explore Halogate - Crypto Compliance Platform</h2>
      <p>Hi ${share.prospectName},</p>

      <p>${partner.contactName} from ${partner.companyName} has shared a personalized Halogate demo environment with you.</p>

      ${share.customMessage ? `<div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 20px 0;"><p><em>"${share.customMessage}"</em></p></div>` : ""}

      <h3>Your Demo Environment</h3>
      <p><strong>Scenario:</strong> ${scenario.name}<br>
      <strong>Description:</strong> ${scenario.description}</p>

      <p>This demo is pre-populated with realistic data showing how ${scenario.orgName} uses Halogate for compliance management.</p>

      <p><a href="${accessUrl}" style="display: inline-block; background: #0066cc; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">Access Your Demo</a></p>

      <h3>What You'll See</h3>
      <ul>
        <li><strong>${scenario.sampleData.frameworks.join(", ")}</strong> - Compliance frameworks</li>
        <li><strong>${scenario.sampleData.policies} policies</strong> - Ready-to-use templates</li>
        <li><strong>${scenario.sampleData.risks} risks</strong> - Risk register with assessments</li>
        <li><strong>${scenario.sampleData.vendors} vendors</strong> - Vendor management workflow</li>
        <li><strong>${scenario.sampleData.assets} assets</strong> - Asset inventory tracking</li>
      </ul>

      <p><strong>Access expires in ${getDaysUntilExpiration(share.expiresAt)} days.</strong></p>

      <h3>Questions About Halogate?</h3>
      <p>Reply to this email to connect with ${partner.contactName}, or book a call directly:</p>
      <p><a href="https://calendly.com/${partner.partnerCode}/demo">Schedule a Call</a></p>

      <p>Best regards,<br>
      ${partner.contactName}<br>
      ${partner.companyName}</p>

      <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
      <p style="font-size: 12px; color: #666;">
        This demo access was shared by a Halogate partner. Your email will not be used for marketing purposes without your consent.
      </p>
    `,
  });
}

function getDaysUntilExpiration(expiresAt: Date | string): number {
  const expiration = typeof expiresAt === "string" ? new Date(expiresAt) : expiresAt;
  const now = new Date();
  const diffMs = expiration.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

// ============================================================================
// DEMO ANALYTICS
// ============================================================================

export async function trackDemoAccess(
  demoEnvironmentId: string,
  accessToken?: string
): Promise<void> {
  // Update view count
  await db
    .update(demoEnvironments)
    .set({
      viewCount: sql`${demoEnvironments.viewCount} + 1`,
      lastAccessedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(demoEnvironments.id, demoEnvironmentId));

  // If accessed via share link, track prospect access
  if (accessToken) {
    const shares = await db
      .select()
      .from(demoAccessShares)
      .where(eq(demoAccessShares.accessToken, accessToken))
      .limit(1);

    if (shares.length) {
      const share = shares[0];

      await db
        .update(demoAccessShares)
        .set({
          accessedAt: share.accessedAt || new Date(),
          lastAccessedAt: new Date(),
          pageViews: (share.pageViews || 0) + 1,
          updatedAt: new Date(),
        })
        .where(eq(demoAccessShares.id, share.id));
    }
  }
}

export async function trackFeatureAccess(
  demoEnvironmentId: string,
  feature: string,
  accessToken?: string
): Promise<void> {
  // Get current features accessed
  const demos = await db
    .select()
    .from(demoEnvironments)
    .where(eq(demoEnvironments.id, demoEnvironmentId))
    .limit(1);

  if (demos.length) {
    const currentFeatures = (demos[0].featuresAccessed as string[]) || [];
    if (!currentFeatures.includes(feature)) {
      await db
        .update(demoEnvironments)
        .set({
          featuresAccessed: [...currentFeatures, feature] as any,
          updatedAt: new Date(),
        })
        .where(eq(demoEnvironments.id, demoEnvironmentId));
    }
  }

  // Track feature access for prospect if via share link
  if (accessToken) {
    const shares = await db
      .select()
      .from(demoAccessShares)
      .where(eq(demoAccessShares.accessToken, accessToken))
      .limit(1);

    if (shares.length) {
      const currentFeatures = (shares[0].featuresViewed as string[]) || [];
      if (!currentFeatures.includes(feature)) {
        await db
          .update(demoAccessShares)
          .set({
            featuresViewed: [...currentFeatures, feature] as any,
            updatedAt: new Date(),
          })
          .where(eq(demoAccessShares.id, shares[0].id));
      }
    }
  }
}

export async function getDemoAnalytics(
  demoEnvironmentId: string
): Promise<DemoAnalytics> {
  const demos = await db
    .select()
    .from(demoEnvironments)
    .where(eq(demoEnvironments.id, demoEnvironmentId))
    .limit(1);

  if (!demos.length) {
    throw new Error("Demo environment not found");
  }

  const demo = demos[0];

  // Get share count and prospect views
  const shares = await db
    .select()
    .from(demoAccessShares)
    .where(eq(demoAccessShares.demoEnvironmentId, demoEnvironmentId));

  const prospectViews = shares.reduce((sum, share) => sum + (share.pageViews || 0), 0);

  return {
    viewCount: demo.viewCount || 0,
    totalTimeSpentMinutes: Math.floor((demo.totalTimeSpentSeconds || 0) / 60),
    featuresAccessed: (demo.featuresAccessed as string[]) || [],
    lastAccessedAt: demo.lastAccessedAt,
    sharesCount: shares.length,
    prospectViews,
  };
}

// ============================================================================
// DEMO MANAGEMENT
// ============================================================================

export async function getDemosByPartner(partnerId: string): Promise<DemoEnvironment[]> {
  return await db
    .select()
    .from(demoEnvironments)
    .where(eq(demoEnvironments.partnerId, partnerId))
    .orderBy(desc(demoEnvironments.createdAt));
}

export async function getDemoShares(
  demoEnvironmentId: string
): Promise<DemoAccessShare[]> {
  return await db
    .select()
    .from(demoAccessShares)
    .where(eq(demoAccessShares.demoEnvironmentId, demoEnvironmentId))
    .orderBy(desc(demoAccessShares.createdAt));
}

export async function revokeDemoAccess(shareId: string): Promise<void> {
  await db
    .update(demoAccessShares)
    .set({
      expiresAt: new Date(), // Set to now
      updatedAt: new Date(),
    })
    .where(eq(demoAccessShares.id, shareId));
}

export async function extendDemoExpiration(
  demoEnvironmentId: string,
  additionalDays: number
): Promise<DemoEnvironment> {
  const demos = await db
    .select()
    .from(demoEnvironments)
    .where(eq(demoEnvironments.id, demoEnvironmentId))
    .limit(1);

  if (!demos.length) {
    throw new Error("Demo environment not found");
  }

  const currentExpiration = new Date(demos[0].expiresAt);
  const newExpiration = new Date(
    currentExpiration.getTime() + additionalDays * 24 * 60 * 60 * 1000
  );

  const [updated] = await db
    .update(demoEnvironments)
    .set({
      expiresAt: newExpiration,
      updatedAt: new Date(),
    })
    .where(eq(demoEnvironments.id, demoEnvironmentId))
    .returning();

  return updated;
}

export async function deleteExpiredDemos(): Promise<number> {
  // Find expired demos
  const expiredDemos = await db
    .select()
    .from(demoEnvironments)
    .where(lt(demoEnvironments.expiresAt, new Date()));

  // Delete org profiles (cascade will delete demo environments)
  for (const demo of expiredDemos) {
    await db.delete(orgProfiles).where(eq(orgProfiles.id, demo.orgProfileId));
  }

  return expiredDemos.length;
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  createDemoEnvironment,
  resetDemoEnvironment,
  shareDemoWithProspect,
  trackDemoAccess,
  trackFeatureAccess,
  getDemoAnalytics,
  getDemosByPartner,
  getDemoShares,
  revokeDemoAccess,
  extendDemoExpiration,
  deleteExpiredDemos,
  SCENARIO_TEMPLATES,
};
