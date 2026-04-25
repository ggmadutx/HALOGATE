import { db } from "../db";
import {
  customerAlerts,
  demoRequests,
  ticketComments,
  supportTickets,
  orgProfiles,
} from "@shared/schema";
import { eq, sql } from "drizzle-orm";
import { logger } from "../logger";

export async function seedAdminPortalData(): Promise<void> {
  logger.info("[Seed] Seeding admin portal data...");

  await seedCustomerAlerts();
  await seedDemoRequests();
  await seedTicketComments();

  logger.info("[Seed] Admin portal data seeding complete.");
}

async function seedCustomerAlerts(): Promise<void> {
  const existingAlerts = await db.select({ count: sql<number>`count(*)` }).from(customerAlerts);
  if (existingAlerts[0]?.count > 0) {
    logger.info(`[Seed] Customer alerts already exist (${existingAlerts[0].count}). Skipping.`);
    return;
  }

  const orgs = await db
    .select({ id: orgProfiles.id, name: orgProfiles.name })
    .from(orgProfiles)
    .limit(10);
  if (orgs.length === 0) {
    logger.info("[Seed] No organizations found. Skipping customer alerts seeding.");
    return;
  }

  const alertTemplates = [
    {
      alertType: "declining_health" as const,
      severity: "critical",
      title: "Compliance Health Score Below Threshold",
      description:
        "Organization health score dropped below 60%. Multiple controls may be out of compliance.",
      triggerValue: "58",
      thresholdValue: "60",
      suggestedAction: "Schedule urgent customer success call to review compliance gaps.",
    },
    {
      alertType: "inactivity" as const,
      severity: "medium",
      title: "Primary Contact Inactive for 14 Days",
      description: "The designated primary contact has not logged in for 14 days.",
      triggerValue: "14 days",
      thresholdValue: "7 days",
      suggestedAction: "Send re-engagement email and verify contact information is current.",
    },
    {
      alertType: "churn_risk" as const,
      severity: "high",
      title: "Subscription Renewal Due in 60 Days",
      description: "Annual subscription expires in 60 days. Initiate renewal conversation.",
      triggerValue: "60 days",
      thresholdValue: "90 days",
      suggestedAction: "Schedule renewal discussion and prepare pricing options.",
    },
    {
      alertType: "onboarding_stuck" as const,
      severity: "high",
      title: "Onboarding Progress Stalled",
      description: "Customer has not completed onboarding steps for 10 days.",
      triggerValue: "10 days",
      thresholdValue: "5 days",
      suggestedAction: "Reach out to customer to offer onboarding assistance.",
    },
    {
      alertType: "feature_underutilization" as const,
      severity: "low",
      title: "Key Feature Underutilized",
      description: "Customer has not used the DSAR automation feature in 30 days.",
      triggerValue: "30 days",
      thresholdValue: "14 days",
      suggestedAction: "Schedule feature training session to demonstrate value.",
    },
    {
      alertType: "support_escalation" as const,
      severity: "critical",
      title: "Multiple Support Tickets Open",
      description: "Customer has 3+ unresolved support tickets. Risk of dissatisfaction.",
      triggerValue: "3 tickets",
      thresholdValue: "2 tickets",
      suggestedAction: "Prioritize ticket resolution and consider CSM outreach.",
    },
    {
      alertType: "declining_health" as const,
      severity: "medium",
      title: "SOC 2 Evidence Collection Gap",
      description: "SOC 2 audit evidence has not been updated for 45 days.",
      triggerValue: "45 days",
      thresholdValue: "30 days",
      suggestedAction: "Review evidence gaps and prioritize automated collection setup.",
    },
    {
      alertType: "churn_risk" as const,
      severity: "high",
      title: "Usage Declining Month-over-Month",
      description: "Platform usage dropped by 40% compared to last month.",
      triggerValue: "-40%",
      thresholdValue: "-25%",
      suggestedAction: "Investigate usage patterns and schedule check-in call.",
    },
    {
      alertType: "inactivity" as const,
      severity: "low",
      title: "No Policy Updates in 60 Days",
      description: "Customer has not updated any compliance policies in 60 days.",
      triggerValue: "60 days",
      thresholdValue: "30 days",
      suggestedAction: "Send reminder about policy review best practices.",
    },
    {
      alertType: "onboarding_stuck" as const,
      severity: "medium",
      title: "Integration Setup Incomplete",
      description: "Customer started but did not complete blockchain integration setup.",
      triggerValue: "7 days",
      thresholdValue: "3 days",
      suggestedAction: "Offer technical assistance for integration completion.",
    },
  ];

  const statuses = ["active", "active", "active", "acknowledged", "resolved"] as const;
  let seeded = 0;

  for (let i = 0; i < alertTemplates.length && i < orgs.length; i++) {
    const template = alertTemplates[i];
    const org = orgs[i % orgs.length];
    const status = statuses[i % statuses.length];

    try {
      await db.insert(customerAlerts).values({
        orgProfileId: org.id,
        alertType: template.alertType,
        status,
        severity: template.severity,
        title: template.title,
        description: template.description,
        triggerValue: template.triggerValue,
        thresholdValue: template.thresholdValue,
        suggestedAction: template.suggestedAction,
        acknowledgedAt: status !== "active" ? new Date() : null,
        resolvedAt: status === "resolved" ? new Date() : null,
        resolutionNotes: status === "resolved" ? "Issue resolved after customer engagement." : null,
      });
      seeded++;
      logger.info(`[Seed] Created customer alert: ${template.title.substring(0, 40)}...`);
    } catch (error: any) {
      logger.error(`[Seed] Failed to create alert: ${error.message}`);
    }
  }

  logger.info(`[Seed] Customer alerts seeded: ${seeded}`);
}

async function seedDemoRequests(): Promise<void> {
  const existingDemos = await db.select({ count: sql<number>`count(*)` }).from(demoRequests);
  if (existingDemos[0]?.count >= 5) {
    logger.info(`[Seed] Demo requests already populated (${existingDemos[0].count}). Skipping.`);
    return;
  }

  const demoTemplates = [
    {
      fullName: "Michael Chen",
      workEmail: "m.chen@defiprotocol.io",
      companyName: "DeFi Protocol Labs",
      companySize: "51-200",
      industry: "DeFi / DEX",
      complianceChallenges: ["MiCA Compliance", "Smart Contract Audits", "Travel Rule"],
      timeline: "3-6 months",
      annualBudget: "$50,000-$100,000",
      timezone: "America/Los_Angeles",
      referralSource: "website",
      message:
        "Need to achieve MiCA compliance for EU expansion. Currently managing compliance in spreadsheets.",
    },
    {
      fullName: "Sarah Williams",
      workEmail: "s.williams@stableco.finance",
      companyName: "StableCo Finance",
      companySize: "201-500",
      industry: "Stablecoin Issuer",
      complianceChallenges: ["Stablecoin Reserves", "ESMA Reporting", "Audit Readiness"],
      timeline: "1-3 months",
      annualBudget: "$100,000-$250,000",
      timezone: "Europe/London",
      referralSource: "linkedin",
      message: "Stablecoin reserve attestation requirements under MiCA. Need automated reporting.",
    },
    {
      fullName: "James Park",
      workEmail: "james@cryptovault.com",
      companyName: "CryptoVault Custody",
      companySize: "11-50",
      industry: "Digital Asset Custody",
      complianceChallenges: ["SOC 2 Automation", "Evidence Collection", "Audit Dashboard"],
      timeline: "1-3 months",
      annualBudget: "$25,000-$50,000",
      timezone: "America/New_York",
      referralSource: "referral",
      message: "SOC 2 Type II certification needed. Looking for automated evidence collection.",
    },
    {
      fullName: "Elena Rodriguez",
      workEmail: "elena@nftmarket.art",
      companyName: "NFT Market Art",
      companySize: "11-50",
      industry: "NFT Marketplace",
      complianceChallenges: ["GDPR", "DSAR Automation", "Consent Management"],
      timeline: "3-6 months",
      annualBudget: "$25,000-$50,000",
      timezone: "Europe/Berlin",
      referralSource: "website",
      message: "GDPR compliance for EU customers. Need DSAR automation and consent management.",
    },
    {
      fullName: "David Thompson",
      workEmail: "d.thompson@daogov.org",
      companyName: "DAO Governance Foundation",
      companySize: "1-10",
      industry: "DAO / Governance",
      complianceChallenges: ["DAO Governance", "Privacy Portal", "Blockchain Integration"],
      timeline: "6+ months",
      annualBudget: "$10,000-$25,000",
      timezone: "UTC",
      referralSource: "twitter",
      message: "Need privacy-preserving governance and compliance tracking for token holders.",
    },
  ];

  let seeded = 0;
  for (const demo of demoTemplates) {
    const exists = await db
      .select({ id: demoRequests.id })
      .from(demoRequests)
      .where(eq(demoRequests.workEmail, demo.workEmail))
      .limit(1);
    if (exists.length > 0) continue;

    try {
      await db.insert(demoRequests).values(demo);
      seeded++;
      logger.info(`[Seed] Created demo request: ${demo.companyName}`);
    } catch (error: any) {
      logger.error(`[Seed] Failed to create demo request: ${error.message}`);
    }
  }

  logger.info(`[Seed] Demo requests seeded: ${seeded}`);
}

async function seedTicketComments(): Promise<void> {
  const existingComments = await db.select({ count: sql<number>`count(*)` }).from(ticketComments);
  if (existingComments[0]?.count > 0) {
    logger.info(`[Seed] Ticket comments already exist (${existingComments[0].count}). Skipping.`);
    return;
  }

  const tickets = await db.select({ id: supportTickets.id }).from(supportTickets).limit(5);
  if (tickets.length === 0) {
    logger.info("[Seed] No support tickets found. Skipping ticket comments seeding.");
    return;
  }

  const commentTemplates = [
    {
      content:
        "Thank you for reaching out. I've reviewed your request and am looking into the configuration options for your MiCA authorization workflow.",
      isInternal: false,
      authorRole: "support",
      authorName: "Support Team",
    },
    {
      content:
        "INTERNAL: Customer is Enterprise tier, prioritize this ticket. Check integration logs for the reported issue.",
      isInternal: true,
      authorRole: "admin",
      authorName: "Admin Team",
    },
    {
      content:
        "I've identified the issue with your DORA resilience testing configuration. The ICT register needs to be updated before running the simulation.",
      isInternal: false,
      authorRole: "support",
      authorName: "Technical Support",
    },
    {
      content:
        "Could you please provide more details about which specific controls are showing as incomplete? A screenshot would be helpful.",
      isInternal: false,
      authorRole: "support",
      authorName: "Support Team",
    },
    {
      content:
        "INTERNAL: Escalated to engineering - potential bug in the Travel Rule transmission module affecting this customer.",
      isInternal: true,
      authorRole: "admin",
      authorName: "Platform Admin",
    },
  ];

  let seeded = 0;
  for (let i = 0; i < tickets.length && i < commentTemplates.length; i++) {
    const ticket = tickets[i];
    const template = commentTemplates[i];

    try {
      await db.insert(ticketComments).values({
        ticketId: ticket.id,
        content: template.content,
        isInternal: template.isInternal,
        authorRole: template.authorRole,
        authorName: template.authorName,
      });
      seeded++;
    } catch (error: any) {
      logger.error(`[Seed] Failed to create ticket comment: ${error.message}`);
    }
  }

  logger.info(`[Seed] Ticket comments seeded: ${seeded}`);
}
