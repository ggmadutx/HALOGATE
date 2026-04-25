import type { InsertSlaPolicy, InsertCannedResponse } from "@shared/schema";
import { logger } from "../logger";

export const slaPoliciesSeedData: InsertSlaPolicy[] = [
  {
    name: "Critical - Enterprise",
    description: "SLA policy for critical priority tickets from enterprise customers",
    priority: "critical",
    subscriptionTier: "enterprise",
    responseTimeMinutes: 30,
    resolutionTimeMinutes: 240,
    businessHoursOnly: false,
    isActive: true,
  },
  {
    name: "Critical - Professional",
    description: "SLA policy for critical priority tickets from professional customers",
    priority: "critical",
    subscriptionTier: "professional",
    responseTimeMinutes: 60,
    resolutionTimeMinutes: 480,
    businessHoursOnly: false,
    isActive: true,
  },
  {
    name: "Urgent - Enterprise",
    description: "SLA policy for urgent priority tickets from enterprise customers",
    priority: "urgent",
    subscriptionTier: "enterprise",
    responseTimeMinutes: 60,
    resolutionTimeMinutes: 480,
    businessHoursOnly: false,
    isActive: true,
  },
  {
    name: "Urgent - Professional",
    description: "SLA policy for urgent priority tickets from professional customers",
    priority: "urgent",
    subscriptionTier: "professional",
    responseTimeMinutes: 120,
    resolutionTimeMinutes: 960,
    businessHoursOnly: true,
    isActive: true,
  },
  {
    name: "High - Enterprise",
    description: "SLA policy for high priority tickets from enterprise customers",
    priority: "high",
    subscriptionTier: "enterprise",
    responseTimeMinutes: 120,
    resolutionTimeMinutes: 960,
    businessHoursOnly: true,
    isActive: true,
  },
  {
    name: "High - Professional",
    description: "SLA policy for high priority tickets from professional customers",
    priority: "high",
    subscriptionTier: "professional",
    responseTimeMinutes: 240,
    resolutionTimeMinutes: 1440,
    businessHoursOnly: true,
    isActive: true,
  },
  {
    name: "Medium - All Tiers",
    description: "Standard SLA policy for medium priority tickets",
    priority: "medium",
    subscriptionTier: null,
    responseTimeMinutes: 480,
    resolutionTimeMinutes: 2880,
    businessHoursOnly: true,
    isActive: true,
  },
  {
    name: "Low - All Tiers",
    description: "Standard SLA policy for low priority tickets",
    priority: "low",
    subscriptionTier: null,
    responseTimeMinutes: 1440,
    resolutionTimeMinutes: 10080,
    businessHoursOnly: true,
    isActive: true,
  },
];

export const cannedResponsesSeedData: InsertCannedResponse[] = [
  {
    title: "Initial Response - Technical Issue",
    category: "technical_issue",
    content: `Thank you for contacting Halogate Support.

We've received your technical support request and a member of our team is reviewing the details. We aim to provide a comprehensive response within our SLA timeframe.

In the meantime, please ensure you have:
- Verified you're using the latest version of any integrations
- Checked our documentation at docs.halogate.io
- Reviewed any relevant error messages

We'll be in touch shortly with more information.

Best regards,
Halogate Support Team`,
    isActive: true,
  },
  {
    title: "Initial Response - Billing Inquiry",
    category: "billing_inquiry",
    content: `Thank you for reaching out about your billing question.

We've received your inquiry and our billing team will review it promptly. For security reasons, we may need to verify some account details before making any changes.

Common self-service options:
- View invoices in Settings > Billing
- Update payment method in Settings > Billing > Payment Methods
- Download receipts from your billing history

We'll respond with more details soon.

Best regards,
Halogate Billing Team`,
    isActive: true,
  },
  {
    title: "Initial Response - Feature Request",
    category: "feature_request",
    content: `Thank you for sharing your feature idea with us!

We value customer feedback and use it to guide our product roadmap. Your suggestion has been logged and will be reviewed by our product team.

While we can't guarantee implementation, we carefully consider all requests. If your feature is selected for development, we'll reach out to gather more details.

You can track upcoming features on our public roadmap at roadmap.halogate.io.

Best regards,
Halogate Product Team`,
    isActive: true,
  },
  {
    title: "Request More Information",
    category: "technical_issue",
    content: `Thank you for your patience.

To help us investigate this issue more effectively, could you please provide:
- Steps to reproduce the issue
- Any error messages or screenshots
- Browser and operating system details
- When the issue first occurred

This information will help us resolve your ticket faster.

Best regards,
Halogate Support Team`,
    isActive: true,
  },
  {
    title: "Issue Resolved",
    category: "technical_issue",
    content: `Good news! We've resolved the issue you reported.

Please verify that everything is working as expected on your end. If you encounter any further issues or have questions, simply reply to this ticket.

We'll close this ticket in 48 hours if we don't hear back from you.

Thank you for your patience during this process.

Best regards,
Halogate Support Team`,
    isActive: true,
  },
  {
    title: "Escalation Notice",
    category: "technical_issue",
    content: `Your ticket has been escalated to our senior support team for further investigation.

This escalation ensures your issue receives specialized attention from our most experienced engineers. You can expect an update within the next few hours.

We apologize for any inconvenience and appreciate your patience.

Best regards,
Halogate Support Team`,
    isActive: true,
  },
];

function generateTicketNumber(): string {
  const prefix = "TKT";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}${random}`.substring(0, 15);
}

export interface SupportTicketSeedData {
  ticketNumber: string;
  subject: string;
  description: string;
  category:
    | "technical_issue"
    | "feature_request"
    | "compliance_question"
    | "billing_inquiry"
    | "account_access"
    | "data_request"
    | "integration_help"
    | "training_support"
    | "security_concern"
    | "general_inquiry";
  priority: "low" | "medium" | "high" | "critical" | "urgent";
  status?:
    | "open"
    | "in_progress"
    | "pending_customer"
    | "pending_internal"
    | "escalated"
    | "resolved"
    | "closed"
    | "reopened";
  currentTier?: "tier_1" | "tier_2" | "tier_3" | "management";
  orgProfileId: string;
  createdByUserId: string | null;
  slaResponseDeadline?: Date;
  slaResolutionDeadline?: Date;
  firstResponseAt?: Date;
  resolvedAt?: Date;
  escalatedAt?: Date;
  escalationReason?: string;
  slaBreached?: boolean;
  tags?: string[];
  affectedFeature?: string;
  browserInfo?: string;
  satisfactionRating?: number;
  satisfactionFeedback?: string;
  createdAt?: Date;
}

export function generateSupportTicketsSeedData(
  orgProfileId: string,
  userId: string | null,
): SupportTicketSeedData[] {
  const now = new Date();
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000);
  const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  return [
    {
      ticketNumber: generateTicketNumber(),
      subject: "Unable to generate DPIA report",
      description:
        "When trying to generate a Data Protection Impact Assessment report for our new marketing system, the export fails with a timeout error. This is blocking our compliance review process.",
      category: "technical_issue",
      priority: "high",
      status: "in_progress",
      currentTier: "tier_2",
      orgProfileId,
      createdByUserId: userId,
      slaResponseDeadline: hoursAgo(-4),
      slaResolutionDeadline: hoursAgo(-20),
      firstResponseAt: hoursAgo(2),
      tags: ["dpia", "export", "timeout"],
      affectedFeature: "DPIA Generator",
      createdAt: hoursAgo(6),
    },
    {
      ticketNumber: generateTicketNumber(),
      subject: "Question about GDPR compliance for new data transfer",
      description:
        "We are planning to transfer customer data to a third-party vendor in Brazil. What documentation and legal basis do we need to establish for this transfer under GDPR?",
      category: "compliance_question",
      priority: "medium",
      status: "pending_customer",
      currentTier: "tier_1",
      orgProfileId,
      createdByUserId: userId,
      slaResponseDeadline: hoursAgo(-10),
      slaResolutionDeadline: daysAgo(-2),
      firstResponseAt: daysAgo(1),
      tags: ["gdpr", "data-transfer", "brazil"],
      createdAt: daysAgo(2),
    },
    {
      ticketNumber: generateTicketNumber(),
      subject: "Integration with Salesforce not syncing",
      description:
        "The Salesforce integration was working fine until yesterday. Now it shows 'Connection Error' and data is not syncing. Our sales team needs this for their pipeline reports.",
      category: "integration_help",
      priority: "urgent",
      status: "open",
      currentTier: "tier_1",
      orgProfileId,
      createdByUserId: userId,
      slaResponseDeadline: hoursAgo(-1),
      slaResolutionDeadline: hoursAgo(-6),
      tags: ["salesforce", "integration", "sync-error"],
      affectedFeature: "Integrations Hub",
      browserInfo: "Chrome 120.0, macOS Sonoma",
      createdAt: hoursAgo(2),
    },
    {
      ticketNumber: generateTicketNumber(),
      subject: "Request: Bulk import for data inventory",
      description:
        "We have over 500 data assets to add to our inventory. Is there a way to bulk import from a CSV file? Currently adding them one by one is very time-consuming.",
      category: "feature_request",
      priority: "low",
      status: "open",
      currentTier: "tier_1",
      orgProfileId,
      createdByUserId: userId,
      slaResponseDeadline: daysAgo(-1),
      slaResolutionDeadline: daysAgo(-5),
      tags: ["feature-request", "data-inventory", "bulk-import"],
      affectedFeature: "Data Inventory",
      createdAt: daysAgo(3),
    },
    {
      ticketNumber: generateTicketNumber(),
      subject: "Billing discrepancy on last invoice",
      description:
        "Our November invoice shows charges for 25 users but we only have 20 active users. Please review and adjust the billing accordingly.",
      category: "billing_inquiry",
      priority: "medium",
      status: "resolved",
      currentTier: "tier_1",
      orgProfileId,
      createdByUserId: userId,
      slaResponseDeadline: daysAgo(5),
      slaResolutionDeadline: daysAgo(3),
      firstResponseAt: daysAgo(6),
      resolvedAt: daysAgo(4),
      satisfactionRating: 5,
      satisfactionFeedback: "Quick resolution and credit applied promptly. Thank you!",
      tags: ["billing", "invoice", "user-count"],
      createdAt: daysAgo(7),
    },
    {
      ticketNumber: generateTicketNumber(),
      subject: "Critical: DSAR portal returning 500 errors",
      description:
        "Our public DSAR submission portal is completely down. Data subjects cannot submit requests. This is a critical compliance issue as we have a 30-day response deadline.",
      category: "technical_issue",
      priority: "critical",
      status: "escalated",
      currentTier: "tier_3",
      orgProfileId,
      createdByUserId: userId,
      slaResponseDeadline: hoursAgo(-0.5),
      slaResolutionDeadline: hoursAgo(-3),
      firstResponseAt: hoursAgo(0.25),
      escalatedAt: hoursAgo(0.5),
      escalationReason: "Critical production issue affecting DSAR compliance",
      slaBreached: false,
      tags: ["critical", "dsar", "portal-down", "production"],
      affectedFeature: "DSAR Portal",
      browserInfo: "Firefox 121.0, Windows 11",
      createdAt: hoursAgo(1),
    },
    {
      ticketNumber: generateTicketNumber(),
      subject: "Need help configuring SSO with Okta",
      description:
        "We want to set up single sign-on using our Okta instance. I followed the documentation but getting 'Invalid redirect URI' error. Can someone walk me through the correct configuration?",
      category: "integration_help",
      priority: "medium",
      status: "resolved",
      currentTier: "tier_1",
      orgProfileId,
      createdByUserId: userId,
      slaResponseDeadline: daysAgo(3),
      slaResolutionDeadline: daysAgo(1),
      firstResponseAt: daysAgo(4),
      resolvedAt: daysAgo(2),
      satisfactionRating: 4,
      satisfactionFeedback: "Support was helpful, documentation could be clearer.",
      tags: ["sso", "okta", "configuration"],
      affectedFeature: "Settings - SSO",
      createdAt: daysAgo(5),
    },
    {
      ticketNumber: generateTicketNumber(),
      subject: "Security concern: unusual login activity detected",
      description:
        "We noticed login attempts from IP addresses in countries where we don't have employees. Please investigate if there has been any unauthorized access to our account.",
      category: "security_concern",
      priority: "high",
      status: "in_progress",
      currentTier: "tier_2",
      orgProfileId,
      createdByUserId: userId,
      slaResponseDeadline: hoursAgo(-2),
      slaResolutionDeadline: hoursAgo(-12),
      firstResponseAt: hoursAgo(1),
      tags: ["security", "login", "investigation"],
      affectedFeature: "Access Control",
      createdAt: hoursAgo(4),
    },
  ];
}

export async function seedHelpdeskData(storage: any): Promise<void> {
  logger.info(`[Helpdesk Seeding] Starting helpdesk seed data...`);

  try {
    for (const policy of slaPoliciesSeedData) {
      await storage.createSlaPolicy(policy);
    }
    logger.info(`[Helpdesk Seeding] Created ${slaPoliciesSeedData.length} SLA policies`);

    for (const response of cannedResponsesSeedData) {
      await storage.createCannedResponse(response);
    }
    logger.info(`[Helpdesk Seeding] Created ${cannedResponsesSeedData.length} canned responses`);

    logger.info(`[Helpdesk Seeding] Completed helpdesk seed data`);
  } catch (error) {
    logger.error(`[Helpdesk Seeding] Error seeding helpdesk data:`, error);
    throw error;
  }
}

export async function seedSupportTicketsForOrg(
  orgProfileId: string,
  userId: string | null,
  storage: any,
): Promise<void> {
  logger.info(`[Support Seeding] Starting support ticket seed for org: ${orgProfileId}`);

  try {
    const tickets = generateSupportTicketsSeedData(orgProfileId, userId);

    for (const ticket of tickets) {
      await storage.createSupportTicket(ticket as any);
    }
    logger.info(
      `[Support Seeding] Created ${tickets.length} support tickets for org: ${orgProfileId}`,
    );
  } catch (error) {
    logger.error(`[Support Seeding] Error seeding support tickets for org ${orgProfileId}:`, error);
  }
}

export async function seedSupportTicketsOnStartup(storage: any): Promise<void> {
  logger.info(`[Support Seeding] Checking if support tickets need seeding...`);

  try {
    // Check if tickets already exist (per-org Rule 6 compliance)
    const allOrgs = await storage.getOrgProfiles();
    if (!allOrgs || allOrgs.length === 0) {
      logger.info(`[Support Seeding] No organizations found, skipping ticket seeding`);
      return;
    }
    const existingTickets = (
      await Promise.all(
        allOrgs.map((o: any) => storage.getSupportTickets({ orgProfileId: o.id }).catch(() => [])),
      )
    ).flat();
    if (existingTickets && existingTickets.length > 0) {
      logger.info(
        `[Support Seeding] ${existingTickets.length} tickets already exist, skipping seed`,
      );
      return;
    }

    // Get some orgs with users to seed tickets for
    const orgs = await storage.getOrgProfiles();
    if (!orgs || orgs.length === 0) {
      logger.info(`[Support Seeding] No organizations found, skipping ticket seeding`);
      return;
    }

    // Seed tickets for the first 3 organizations
    let ticketsCreated = 0;
    for (let i = 0; i < Math.min(3, orgs.length); i++) {
      const org = orgs[i];
      const users = await storage.getUsersByOrgProfile(org.id);
      const userId = users && users.length > 0 ? users[0].id : null;

      const tickets = generateSupportTicketsSeedData(org.id, userId);
      for (const ticket of tickets) {
        try {
          await storage.createSupportTicket(ticket as any);
          ticketsCreated++;
        } catch (err) {
          // Ignore duplicate errors, just continue
        }
      }
    }

    logger.info(`[Support Seeding] Created ${ticketsCreated} support tickets across organizations`);
  } catch (error) {
    logger.error(`[Support Seeding] Error seeding support tickets:`, error);
  }
}
