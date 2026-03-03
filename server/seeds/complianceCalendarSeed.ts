/**
 * Comprehensive Compliance Calendar Seed
 * 
 * Seeds regulatory deadlines and compliance tasks for the customer portal
 * Covers: MiCA, DORA, GDPR, SOC 2, ISO 27001, and GENIUS Act frameworks
 * 
 * Task Types:
 * - compliance_deadline: Regulatory deadlines
 * - audit: Audit milestones
 * - policy_review: Policy reviews and board reports
 * - training_deadline: Training renewals
 * - vendor_assessment: Risk assessments
 * - custom: Board reports and other custom events
 */

import { db } from "../db";
import { complianceEvents, complianceReminders, type InsertComplianceEvent } from "@shared/schema";
import { addMonths, addDays } from "date-fns";
import { logger } from "../logger";

const baseDate = new Date("2026-01-20");

interface ComplianceCalendarEntry extends Omit<InsertComplianceEvent, 'id'> {
  framework?: string;
  priority?: 'high' | 'medium' | 'low';
  reminderDaysBefore?: number[];
}

const complianceCalendarEntries: ComplianceCalendarEntry[] = [
  // ============================================
  // MiCA COMPLIANCE MILESTONES
  // ============================================
  {
    title: "MiCA CASP Authorization Application Deadline",
    description: "[Priority: HIGH] [Framework: MiCA] Final deadline to submit Crypto-Asset Service Provider authorization application to competent authority. Applications must include governance arrangements, business plan, and AML procedures.",
    eventType: "compliance_deadline",
    startDate: new Date("2026-03-31"),
    isAllDay: true,
    isRecurring: false,
    relatedEntityType: "mica",
    status: "upcoming",
    framework: "MiCA",
    priority: "high",
    reminderDaysBefore: [90, 60, 30, 14, 7],
  },
  {
    title: "MiCA Full Application - CASPs",
    description: "[Priority: HIGH] [Framework: MiCA] Markets in Crypto-Assets Regulation becomes fully applicable to all Crypto-Asset Service Providers. Unauthorized operations become illegal in the EU.",
    eventType: "compliance_deadline",
    startDate: new Date("2026-06-30"),
    isAllDay: true,
    isRecurring: false,
    relatedEntityType: "mica",
    status: "upcoming",
    framework: "MiCA",
    priority: "high",
    reminderDaysBefore: [180, 90, 60, 30, 14],
  },
  {
    title: "MiCA Quarterly Prudential Reporting",
    description: "[Priority: MEDIUM] [Framework: MiCA] Submit quarterly prudential requirements report including own funds calculation, asset segregation verification, and client asset protection measures.",
    eventType: "compliance_deadline",
    startDate: new Date("2026-04-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=QUARTERLY",
    relatedEntityType: "mica",
    status: "upcoming",
    framework: "MiCA",
    priority: "medium",
    reminderDaysBefore: [14, 7, 3],
  },
  {
    title: "MiCA White Paper Review - Existing Tokens",
    description: "[Priority: MEDIUM] [Framework: MiCA] Review and update crypto-asset white papers for all tokens to ensure MiCA Article 6 compliance including risk disclosures and issuer information.",
    eventType: "policy_review",
    startDate: new Date("2026-02-28"),
    isAllDay: true,
    isRecurring: false,
    relatedEntityType: "mica",
    status: "upcoming",
    framework: "MiCA",
    priority: "medium",
    reminderDaysBefore: [30, 14, 7],
  },
  {
    title: "MiCA Stablecoin Reserve Attestation",
    description: "[Priority: HIGH] [Framework: MiCA] Monthly reserve attestation for asset-referenced tokens (ARTs) and e-money tokens (EMTs). Ensure 1:1 backing verification by approved auditor.",
    eventType: "audit",
    startDate: new Date("2026-02-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=MONTHLY",
    relatedEntityType: "mica",
    status: "upcoming",
    framework: "MiCA",
    priority: "high",
    reminderDaysBefore: [7, 3],
  },

  // ============================================
  // DORA COMPLIANCE DEADLINES
  // ============================================
  {
    title: "DORA ICT Risk Management Framework Review",
    description: "[Priority: HIGH] [Framework: DORA] Annual review of ICT risk management framework including risk identification, protection measures, detection mechanisms, and recovery procedures per Article 6.",
    eventType: "policy_review",
    startDate: new Date("2026-03-01"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "dora",
    status: "upcoming",
    framework: "DORA",
    priority: "high",
    reminderDaysBefore: [30, 14, 7],
  },
  {
    title: "DORA Third-Party ICT Provider Register Update",
    description: "[Priority: MEDIUM] [Framework: DORA] Quarterly update of the register of third-party ICT service providers. Include contractual arrangements, criticality assessments, and concentration risk analysis.",
    eventType: "compliance_deadline",
    startDate: new Date("2026-04-01"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=QUARTERLY",
    relatedEntityType: "dora",
    status: "upcoming",
    framework: "DORA",
    priority: "medium",
    reminderDaysBefore: [14, 7],
  },
  {
    title: "DORA Digital Operational Resilience Testing",
    description: "[Priority: HIGH] [Framework: DORA] Annual digital operational resilience testing program including vulnerability assessments, network security tests, and scenario-based testing per Article 24.",
    eventType: "audit",
    startDate: new Date("2026-05-01"),
    endDate: new Date("2026-05-31"),
    isAllDay: false,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "dora",
    status: "upcoming",
    framework: "DORA",
    priority: "high",
    reminderDaysBefore: [60, 30, 14],
  },
  {
    title: "DORA Threat-Led Penetration Testing (TLPT)",
    description: "[Priority: HIGH] [Framework: DORA] Execute threat-led penetration testing for critical systems per Article 26. Engage approved TIBER-EU qualified provider for testing.",
    eventType: "audit",
    startDate: new Date("2026-09-15"),
    endDate: new Date("2026-10-15"),
    isAllDay: false,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY;INTERVAL=3",
    relatedEntityType: "dora",
    status: "upcoming",
    framework: "DORA",
    priority: "high",
    reminderDaysBefore: [90, 60, 30],
  },
  {
    title: "DORA ICT Incident Reporting Drill",
    description: "[Priority: MEDIUM] [Framework: DORA] Tabletop exercise to test ICT incident classification and reporting procedures. Validate 4-hour initial notification and 72-hour intermediate report workflows.",
    eventType: "training_deadline",
    startDate: new Date("2026-06-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY;INTERVAL=6;BYMONTH=6,12",
    relatedEntityType: "dora",
    status: "upcoming",
    framework: "DORA",
    priority: "medium",
    reminderDaysBefore: [30, 14, 7],
  },

  // ============================================
  // GDPR RECURRING TASKS
  // ============================================
  {
    title: "GDPR Annual DPO Report to Board",
    description: "[Priority: HIGH] [Framework: GDPR] Data Protection Officer presents annual report to Board of Directors covering DSAR metrics, breach incidents, training completion, and regulatory developments.",
    eventType: "custom",
    startDate: new Date("2026-03-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "gdpr",
    status: "upcoming",
    framework: "GDPR",
    priority: "high",
    reminderDaysBefore: [30, 14, 7],
  },
  {
    title: "GDPR Data Mapping Refresh",
    description: "[Priority: MEDIUM] [Framework: GDPR] Annual refresh of data mapping documentation including data flows, processing activities, and third-party data sharing. Update RoPA accordingly.",
    eventType: "policy_review",
    startDate: new Date("2026-04-01"),
    endDate: new Date("2026-04-30"),
    isAllDay: false,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "gdpr",
    status: "upcoming",
    framework: "GDPR",
    priority: "medium",
    reminderDaysBefore: [30, 14],
  },
  {
    title: "GDPR Privacy Notice Annual Review",
    description: "[Priority: MEDIUM] [Framework: GDPR] Review and update external privacy notices and internal privacy policies to reflect current processing activities and legal basis documentation.",
    eventType: "policy_review",
    startDate: new Date("2026-02-01"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "gdpr",
    status: "upcoming",
    framework: "GDPR",
    priority: "medium",
    reminderDaysBefore: [30, 14, 7],
  },
  {
    title: "GDPR DPIA Review - High Risk Processing",
    description: "[Priority: HIGH] [Framework: GDPR] Annual review of Data Protection Impact Assessments for high-risk processing activities including blockchain analytics, wallet screening, and KYC processing.",
    eventType: "vendor_assessment",
    startDate: new Date("2026-05-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "gdpr",
    status: "upcoming",
    framework: "GDPR",
    priority: "high",
    reminderDaysBefore: [30, 14, 7],
  },
  {
    title: "GDPR Training Renewal - All Staff",
    description: "[Priority: MEDIUM] [Framework: GDPR] Annual mandatory privacy and data protection awareness training for all employees. Target 100% completion within 30 days.",
    eventType: "training_deadline",
    startDate: new Date("2026-01-31"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "gdpr",
    status: "upcoming",
    framework: "GDPR",
    priority: "medium",
    reminderDaysBefore: [30, 14, 7],
  },

  // ============================================
  // SOC 2 AUDIT PREPARATION MILESTONES
  // ============================================
  {
    title: "SOC 2 Type II Evidence Collection Start",
    description: "[Priority: HIGH] [Framework: SOC 2] Begin evidence collection for SOC 2 Type II audit. Coordinate with all control owners to gather documentation for security, availability, and confidentiality controls.",
    eventType: "audit",
    startDate: new Date("2026-01-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "soc2",
    status: "upcoming",
    framework: "SOC 2",
    priority: "high",
    reminderDaysBefore: [14, 7, 3],
  },
  {
    title: "SOC 2 Type II Audit Fieldwork",
    description: "[Priority: HIGH] [Framework: SOC 2] External auditor conducts SOC 2 Type II fieldwork. Ensure all control owners are available for walkthroughs and testing.",
    eventType: "audit",
    startDate: new Date("2026-02-15"),
    endDate: new Date("2026-03-15"),
    isAllDay: false,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "soc2",
    status: "upcoming",
    framework: "SOC 2",
    priority: "high",
    reminderDaysBefore: [30, 14, 7],
  },
  {
    title: "SOC 2 Report Issuance Review",
    description: "[Priority: HIGH] [Framework: SOC 2] Review draft SOC 2 Type II report for accuracy. Address any control deviations or exceptions identified during audit.",
    eventType: "audit",
    startDate: new Date("2026-04-30"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "soc2",
    status: "upcoming",
    framework: "SOC 2",
    priority: "high",
    reminderDaysBefore: [14, 7],
  },
  {
    title: "SOC 2 Control Gap Remediation Review",
    description: "[Priority: MEDIUM] [Framework: SOC 2] Quarterly review of SOC 2 control implementations and gap remediation status. Track progress on any identified control improvements.",
    eventType: "policy_review",
    startDate: new Date("2026-07-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=QUARTERLY",
    relatedEntityType: "soc2",
    status: "upcoming",
    framework: "SOC 2",
    priority: "medium",
    reminderDaysBefore: [14, 7],
  },

  // ============================================
  // ISO 27001 SURVEILLANCE AUDIT DATES
  // ============================================
  {
    title: "ISO 27001 Surveillance Audit",
    description: "[Priority: HIGH] [Framework: ISO 27001] Annual surveillance audit by certification body. Prepare ISMS documentation, control evidence, and management review records.",
    eventType: "audit",
    startDate: new Date("2026-07-20"),
    endDate: new Date("2026-07-22"),
    isAllDay: false,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "iso27001",
    status: "upcoming",
    framework: "ISO 27001",
    priority: "high",
    reminderDaysBefore: [60, 30, 14, 7],
  },
  {
    title: "ISO 27001 Internal Audit",
    description: "[Priority: MEDIUM] [Framework: ISO 27001] Annual internal ISMS audit covering all Annex A controls and core ISMS processes. Identify nonconformities and improvement opportunities.",
    eventType: "audit",
    startDate: new Date("2026-05-01"),
    endDate: new Date("2026-05-15"),
    isAllDay: false,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "iso27001",
    status: "upcoming",
    framework: "ISO 27001",
    priority: "medium",
    reminderDaysBefore: [30, 14, 7],
  },
  {
    title: "ISO 27001 Management Review",
    description: "[Priority: HIGH] [Framework: ISO 27001] Annual ISMS management review covering security objectives, risk treatment effectiveness, audit findings, and continuous improvement initiatives.",
    eventType: "policy_review",
    startDate: new Date("2026-06-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "iso27001",
    status: "upcoming",
    framework: "ISO 27001",
    priority: "high",
    reminderDaysBefore: [30, 14, 7],
  },
  {
    title: "ISO 27001 Risk Assessment Update",
    description: "[Priority: MEDIUM] [Framework: ISO 27001] Annual information security risk assessment update. Review threat landscape, vulnerabilities, and risk treatment plans.",
    eventType: "vendor_assessment",
    startDate: new Date("2026-04-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "iso27001",
    status: "upcoming",
    framework: "ISO 27001",
    priority: "medium",
    reminderDaysBefore: [30, 14, 7],
  },

  // ============================================
  // GENIUS ACT STABLECOIN COMPLIANCE
  // ============================================
  {
    title: "GENIUS Act Reserve Disclosure Report",
    description: "[Priority: HIGH] [Framework: GENIUS Act] Monthly reserve composition and attestation report for payment stablecoins under GENIUS Act Section 4. Include cash equivalents, Treasury holdings, and repo agreements.",
    eventType: "compliance_deadline",
    startDate: new Date("2026-02-28"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=MONTHLY",
    relatedEntityType: "genius_act",
    status: "upcoming",
    framework: "GENIUS Act",
    priority: "high",
    reminderDaysBefore: [7, 3],
  },
  {
    title: "GENIUS Act Redemption Rights Review",
    description: "[Priority: MEDIUM] [Framework: GENIUS Act] Quarterly review of stablecoin redemption procedures ensuring 1:1 USD redemption capability within required timeframes.",
    eventType: "policy_review",
    startDate: new Date("2026-03-31"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=QUARTERLY",
    relatedEntityType: "genius_act",
    status: "upcoming",
    framework: "GENIUS Act",
    priority: "medium",
    reminderDaysBefore: [14, 7],
  },
  {
    title: "GENIUS Act Issuer Registration Review",
    description: "[Priority: HIGH] [Framework: GENIUS Act] Annual review of stablecoin issuer registration status with appropriate federal or state regulator. Ensure ongoing compliance with licensing requirements.",
    eventType: "compliance_deadline",
    startDate: new Date("2026-08-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "genius_act",
    status: "upcoming",
    framework: "GENIUS Act",
    priority: "high",
    reminderDaysBefore: [60, 30, 14],
  },

  // ============================================
  // BOARD REPORTS & RISK ASSESSMENTS
  // ============================================
  {
    title: "Q1 Board Compliance Report",
    description: "[Priority: HIGH] [Framework: Multi-Framework] Quarterly compliance and privacy program status report to Board. Cover KPIs across MiCA, DORA, GDPR, and incident metrics.",
    eventType: "custom",
    startDate: new Date("2026-04-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=QUARTERLY",
    relatedEntityType: "board_report",
    status: "upcoming",
    framework: "Multi-Framework",
    priority: "high",
    reminderDaysBefore: [14, 7, 3],
  },
  {
    title: "Enterprise Risk Assessment Review",
    description: "[Priority: HIGH] [Framework: Multi-Framework] Semi-annual enterprise risk assessment covering operational, regulatory, cyber, and third-party risks. Update risk register and treatment plans.",
    eventType: "vendor_assessment",
    startDate: new Date("2026-06-30"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY;INTERVAL=6;BYMONTH=6,12",
    relatedEntityType: "risk_assessment",
    status: "upcoming",
    framework: "Multi-Framework",
    priority: "high",
    reminderDaysBefore: [30, 14, 7],
  },
  {
    title: "Third-Party Vendor Risk Assessment",
    description: "[Priority: MEDIUM] [Framework: Multi-Framework] Annual review of critical third-party vendors including blockchain analytics providers, custodians, and cloud infrastructure. Update DPAs and security assessments.",
    eventType: "vendor_assessment",
    startDate: new Date("2026-05-01"),
    endDate: new Date("2026-05-31"),
    isAllDay: false,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "vendor_risk",
    status: "upcoming",
    framework: "Multi-Framework",
    priority: "medium",
    reminderDaysBefore: [30, 14, 7],
  },
  {
    title: "Business Continuity Plan Testing",
    description: "[Priority: HIGH] [Framework: DORA/ISO 27001] Annual BCP/DR testing exercise including tabletop scenario and technical recovery test. Document lessons learned and update plans.",
    eventType: "training_deadline",
    startDate: new Date("2026-10-15"),
    isAllDay: true,
    isRecurring: true,
    recurrenceRule: "FREQ=YEARLY",
    relatedEntityType: "bcdr",
    status: "upcoming",
    framework: "DORA/ISO 27001",
    priority: "high",
    reminderDaysBefore: [60, 30, 14, 7],
  },
];

export async function seedComplianceCalendar(): Promise<{
  events: { seeded: number; skipped: number };
  reminders: { seeded: number; skipped: number };
}> {
  logger.info("[ComplianceCalendarSeed] Starting compliance calendar seeding...");
  
  const results = {
    events: { seeded: 0, skipped: 0 },
    reminders: { seeded: 0, skipped: 0 },
  };

  for (const entry of complianceCalendarEntries) {
    try {
      const { framework, priority, reminderDaysBefore, ...eventData } = entry;
      
      const existing = await db.query.complianceEvents.findFirst({
        where: (ce, { and, eq }) => and(
          eq(ce.title, eventData.title),
          eq(ce.startDate, eventData.startDate)
        ),
      });

      if (existing) {
        logger.info(`[ComplianceCalendarSeed] Event already exists: ${eventData.title.substring(0, 50)}...`);
        results.events.skipped++;
        continue;
      }

      const [insertedEvent] = await db.insert(complianceEvents).values(eventData as any).returning();
      logger.info(`[ComplianceCalendarSeed] Created event: ${eventData.title.substring(0, 50)}...`);
      results.events.seeded++;

      if (reminderDaysBefore && reminderDaysBefore.length > 0 && insertedEvent) {
        for (const daysBefore of reminderDaysBefore) {
          try {
            const reminderDate = addDays(new Date(eventData.startDate), -daysBefore);
            
            if (reminderDate > new Date()) {
              await db.insert(complianceReminders).values({
                eventId: insertedEvent.id,
                reminderDate,
                reminderType: "email",
                sent: false,
              });
              results.reminders.seeded++;
            }
          } catch (reminderError) {
            logger.error(`[ComplianceCalendarSeed] Failed to create reminder for ${eventData.title}:`, reminderError);
          }
        }
      }
    } catch (error) {
      logger.error(`[ComplianceCalendarSeed] Failed to seed event: ${entry.title}`, error);
    }
  }

  logger.info("[ComplianceCalendarSeed] Compliance calendar seeding complete.");
  logger.info(`[ComplianceCalendarSeed] Events - Seeded: ${results.events.seeded}, Skipped: ${results.events.skipped}`);
  logger.info(`[ComplianceCalendarSeed] Reminders - Seeded: ${results.reminders.seeded}, Skipped: ${results.reminders.skipped}`);

  return results;
}
