/**
 * DSAR Test Data Seeding
 *
 * Creates sample DSAR requests for testing the compliance workflow
 */

import { storage } from "../storage";
import { addDays, subDays } from "date-fns";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export async function seedDsarTestData() {
  logger.info("🔄 Seeding DSAR test data...");

  try {
    // Clear existing DSAR data (development only)
    // In production, never clear real DSAR data!

    // Create sample DSAR requests with different statuses and SLA states
    const now = new Date();
    const testRequests = [
      // 1. Recent access request (on track)
      {
        ticketNumber: `DSAR-2026-${nanoid(6).toUpperCase()}`,
        type: "access" as const,
        status: "pending" as const,
        requesterName: "Alice Johnson",
        requesterEmail: "alice.johnson@example.com",
        walletAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb5",
        description: "I would like to access all my personal data stored by your platform.",
        blockchainDisclosure: true,
        jurisdiction: "gdpr",
        deadlineDate: addDays(now, 25), // 25 days remaining - on track
        slaStatus: "on_track" as const,
        createdAt: subDays(now, 5),
      },
      // 2. Deletion request (at risk - 2 days left)
      {
        ticketNumber: `DSAR-2026-${nanoid(6).toUpperCase()}`,
        type: "erasure" as const,
        status: "in_progress" as const,
        requesterName: "Bob Smith",
        requesterEmail: "bob.smith@example.com",
        walletAddress: "0x1234567890123456789012345678901234567890",
        description: "Please delete all my personal data including transaction history.",
        blockchainDisclosure: true,
        jurisdiction: "gdpr",
        deadlineDate: addDays(now, 2), // 2 days remaining - at risk
        slaStatus: "at_risk" as const,
        assignedTo: undefined, // Will be assigned to user if exists
        createdAt: subDays(now, 28),
      },
      // 3. Overdue access request (breached)
      {
        ticketNumber: `DSAR-2026-${nanoid(6).toUpperCase()}`,
        type: "access" as const,
        status: "in_progress" as const,
        requesterName: "Charlie Brown",
        requesterEmail: "charlie.brown@example.com",
        description: "Request for all personal data related to my account.",
        blockchainDisclosure: false,
        jurisdiction: "gdpr",
        deadlineDate: subDays(now, 5), // 5 days overdue - breached!
        slaStatus: "breached" as const,
        createdAt: subDays(now, 35),
      },
      // 4. Portability request (on track, CCPA)
      {
        ticketNumber: `DSAR-2026-${nanoid(6).toUpperCase()}`,
        type: "portability" as const,
        status: "pending" as const,
        requesterName: "Diana Prince",
        requesterEmail: "diana.prince@example.com",
        description: "I need my data in a machine-readable format for transfer to another service.",
        blockchainDisclosure: false,
        jurisdiction: "ccpa",
        deadlineDate: addDays(now, 40), // 40 days remaining - CCPA is 45 days
        slaStatus: "on_track" as const,
        createdAt: subDays(now, 5),
      },
      // 5. Completed rectification request
      {
        ticketNumber: `DSAR-2026-${nanoid(6).toUpperCase()}`,
        type: "rectification" as const,
        status: "completed" as const,
        requesterName: "Eve Adams",
        requesterEmail: "eve.adams@example.com",
        description: "Please correct my email address in your records.",
        blockchainDisclosure: false,
        jurisdiction: "gdpr",
        deadlineDate: addDays(subDays(now, 10), 30),
        slaStatus: "on_track" as const,
        responseNotes: "Email address has been updated as requested.",
        completedAt: subDays(now, 2),
        responseTime: 8, // Completed in 8 days
        createdAt: subDays(now, 10),
      },
      // 6. Extended deadline request
      {
        ticketNumber: `DSAR-2026-${nanoid(6).toUpperCase()}`,
        type: "access" as const,
        status: "in_progress" as const,
        requesterName: "Frank Wilson",
        requesterEmail: "frank.wilson@example.com",
        walletAddress: "0xABCDEF1234567890ABCDEF1234567890ABCDEF12",
        description: "Comprehensive data access request including all historical transactions.",
        blockchainDisclosure: true,
        jurisdiction: "gdpr",
        isExtended: true,
        extensionReason:
          "Complex request requiring extensive data collection from multiple sources.",
        deadlineDate: addDays(now, 50), // Extended to 60 days total
        slaStatus: "on_track" as const,
        responseNotes: "Extension granted due to complexity. Data collection in progress.",
        createdAt: subDays(now, 10),
      },
      // 7. LGPD request (15 days - at risk)
      {
        ticketNumber: `DSAR-2026-${nanoid(6).toUpperCase()}`,
        type: "access" as const,
        status: "pending" as const,
        requesterName: "Gabriela Silva",
        requesterEmail: "gabriela.silva@example.com",
        description: "Solicito acesso a todos os meus dados pessoais.",
        blockchainDisclosure: false,
        jurisdiction: "lgpd",
        deadlineDate: addDays(now, 3), // LGPD is 15 days - 3 left, at risk
        slaStatus: "at_risk" as const,
        createdAt: subDays(now, 12),
      },
      // 8. Rejected request
      {
        ticketNumber: `DSAR-2026-${nanoid(6).toUpperCase()}`,
        type: "erasure" as const,
        status: "rejected" as const,
        requesterName: "Harold Kim",
        requesterEmail: "harold.kim@example.com",
        description: "Please delete all my data immediately.",
        blockchainDisclosure: false,
        jurisdiction: "gdpr",
        deadlineDate: addDays(subDays(now, 15), 30),
        slaStatus: "on_track" as const,
        responseNotes:
          "Request denied due to legal obligation to retain data for ongoing investigation.",
        completedAt: subDays(now, 5),
        createdAt: subDays(now, 15),
      },
    ];

    // Create all test requests
    for (const request of testRequests) {
      const created = await storage.createDsarRequest(request);
      logger.info(
        `  ✓ Created DSAR: ${created.ticketNumber} (${created.type}, ${created.status}, SLA: ${created.slaStatus})`,
      );
    }

    // Create sample response templates
    const templates = [
      {
        name: "GDPR Access Request - Acknowledgment",
        type: "access" as const,
        content: `Dear {{requester_name}},

We acknowledge receipt of your data subject access request (Ticket: {{ticket_number}}) submitted on {{request_date}}.

Under the General Data Protection Regulation (GDPR), we are required to respond to your request within 30 days. If we need additional time due to the complexity of your request, we will inform you within the initial 30-day period.

We are currently processing your request and will provide you with the requested information as soon as possible.

If you have any questions in the meantime, please don't hesitate to contact us at {{dpo_email}}.

Best regards,
{{dpo_name}}
Data Protection Officer
{{company_name}}`,
        isDefault: true,
        jurisdiction: "gdpr",
      },
      {
        name: "GDPR Deletion Confirmation",
        type: "deletion" as const,
        content: `Dear {{requester_name}},

We are writing to confirm that your request for erasure (Ticket: {{ticket_number}}) has been processed.

In accordance with Article 17 of the GDPR (Right to Erasure), we have deleted your personal data from our systems, except where retention is required by law or for the establishment, exercise, or defense of legal claims.

Data deleted includes:
- Personal identification information
- Transaction history
- Account preferences and settings

Please note: Blockchain transaction records cannot be deleted due to the immutable nature of distributed ledger technology. However, all off-chain data linking your identity to wallet addresses has been removed through our crypto-shredding process.

If you have any questions, please contact us at {{dpo_email}}.

Best regards,
{{dpo_name}}
Data Protection Officer
{{company_name}}`,
        isDefault: false,
        jurisdiction: "gdpr",
      },
      {
        name: "CCPA Access Request Response",
        type: "access" as const,
        content: `Dear {{requester_name}},

Thank you for your request to know what personal information we have collected about you (Ticket: {{ticket_number}}).

Under the California Consumer Privacy Act (CCPA), we are providing you with the following information:

**Categories of Personal Information Collected:**
- Identifiers (name, email, wallet addresses)
- Transaction information
- Internet activity information

**Sources:** Directly from you, from your device, and from blockchain networks.

**Business Purpose:** To provide our services and comply with legal obligations.

Please find attached a comprehensive data package containing all personal information we have collected about you over the past 12 months.

If you have questions about this information or wish to exercise additional rights under the CCPA, please contact us at {{dpo_email}}.

Sincerely,
{{dpo_name}}
Privacy Officer
{{company_name}}`,
        isDefault: true,
        jurisdiction: "ccpa",
      },
    ];

    for (const template of templates) {
      const created = await storage.createDsarResponseTemplate(template);
      logger.info(
        `  ✓ Created template: ${created.name} (${created.type}, ${created.jurisdiction})`,
      );
    }

    logger.info("✅ DSAR test data seeded successfully!");
    logger.info(`
Summary:
- ${testRequests.length} DSAR requests created
- ${templates.length} response templates created
- SLA Status Distribution:
  • On Track: ${testRequests.filter((r) => r.slaStatus === "on_track").length}
  • At Risk: ${testRequests.filter((r) => r.slaStatus === "at_risk").length}
  • Breached: ${testRequests.filter((r) => r.slaStatus === "breached").length}
  • Completed: ${testRequests.filter((r) => r.slaStatus === "completed").length}
  • Extended: ${testRequests.filter((r) => r.slaStatus === "extended").length}
`);

    return {
      success: true,
      requestsCreated: testRequests.length,
      templatesCreated: templates.length,
    };
  } catch (error) {
    logger.error("❌ Error seeding DSAR test data:", error);
    throw error;
  }
}
