/**
 * Compliance Calendar Service
 *
 * Automatically generates compliance deadlines and tracks upcoming events.
 * Integrates with compliance programs to create relevant calendar entries.
 */

import { storage } from "../storage";
import type { InsertComplianceEvent, ComplianceEvent } from "../../shared/schema";
import { logger } from "../logger";

export interface CalendarEvent {
  id?: string;
  title: string;
  description: string;
  dueDate: Date;
  category: string;
  framework: string;
  priority: "critical" | "high" | "medium" | "low";
  recurring: boolean;
  recurrencePattern?: "annual" | "quarterly" | "monthly";
  reminderDays: number[];
  source: "auto" | "manual";
  status?: string;
  eventType?: string;
}

export interface AutoPopulateResult {
  eventsAdded: number;
  eventsByFramework: Record<string, number>;
  nextDeadline: CalendarEvent | null;
  summary: string;
}

/**
 * Compliance framework deadline templates
 */
const FRAMEWORK_DEADLINES = {
  GDPR: [
    {
      title: "GDPR Annual Compliance Review",
      description: "Review and update GDPR compliance documentation, policies, and procedures",
      eventType: "compliance_deadline",
      monthOffset: 0, // January
      recurring: true,
      recurrencePattern: "annual",
      priority: "high",
      reminderDays: [30, 14, 7],
    },
    {
      title: "GDPR Data Protection Impact Assessment Review",
      description: "Review existing DPIAs and conduct new assessments for high-risk processing",
      eventType: "audit",
      monthOffset: 3, // April
      recurring: true,
      recurrencePattern: "annual",
      priority: "medium",
      reminderDays: [30, 7],
    },
    {
      title: "GDPR Training and Awareness Update",
      description: "Conduct annual GDPR training for all employees handling personal data",
      eventType: "training_deadline",
      monthOffset: 6, // July
      recurring: true,
      recurrencePattern: "annual",
      priority: "high",
      reminderDays: [30, 14],
    },
  ],
  SOC2: [
    {
      title: "SOC 2 Annual Audit Planning",
      description: "Begin planning for annual SOC 2 Type II audit engagement",
      eventType: "audit",
      monthOffset: 0, // January
      recurring: true,
      recurrencePattern: "annual",
      priority: "critical",
      reminderDays: [45, 30, 14],
    },
    {
      title: "SOC 2 Control Testing Review",
      description: "Review and test SOC 2 security controls for effectiveness",
      eventType: "audit",
      monthOffset: 3, // April
      recurring: true,
      recurrencePattern: "quarterly",
      priority: "high",
      reminderDays: [30, 7],
    },
    {
      title: "SOC 2 Vendor Risk Assessment",
      description: "Conduct quarterly vendor risk assessments for critical service providers",
      eventType: "vendor_assessment",
      monthOffset: 6, // July
      recurring: true,
      recurrencePattern: "quarterly",
      priority: "medium",
      reminderDays: [30, 14],
    },
  ],
  ISO27001: [
    {
      title: "ISO 27001 Management Review",
      description: "Conduct management review of information security management system (ISMS)",
      eventType: "audit",
      monthOffset: 0, // January
      recurring: true,
      recurrencePattern: "annual",
      priority: "critical",
      reminderDays: [45, 30, 14],
    },
    {
      title: "ISO 27001 Risk Assessment Update",
      description: "Update information security risk assessment and treatment plan",
      eventType: "compliance_deadline",
      monthOffset: 3, // April
      recurring: true,
      recurrencePattern: "annual",
      priority: "high",
      reminderDays: [30, 14],
    },
    {
      title: "ISO 27001 Internal Audit",
      description: "Conduct internal audit of ISMS implementation and effectiveness",
      eventType: "audit",
      monthOffset: 6, // July
      recurring: true,
      recurrencePattern: "annual",
      priority: "high",
      reminderDays: [45, 30, 14],
    },
  ],
  PCI_DSS: [
    {
      title: "PCI DSS Quarterly Network Scan",
      description: "Conduct quarterly vulnerability scans by ASV (Approved Scanning Vendor)",
      eventType: "audit",
      monthOffset: 0, // January (repeats quarterly)
      recurring: true,
      recurrencePattern: "quarterly",
      priority: "critical",
      reminderDays: [30, 14, 7],
    },
    {
      title: "PCI DSS Annual Compliance Validation",
      description: "Complete annual PCI DSS assessment and submit compliance report",
      eventType: "compliance_deadline",
      monthOffset: 1, // February
      recurring: true,
      recurrencePattern: "annual",
      priority: "critical",
      reminderDays: [60, 45, 30, 14],
    },
    {
      title: "PCI DSS Security Awareness Training",
      description: "Conduct mandatory security awareness training for all personnel",
      eventType: "training_deadline",
      monthOffset: 4, // May
      recurring: true,
      recurrencePattern: "annual",
      priority: "high",
      reminderDays: [30, 14],
    },
  ],
  HIPAA: [
    {
      title: "HIPAA Risk Analysis Review",
      description: "Conduct comprehensive risk analysis of PHI handling and security measures",
      eventType: "audit",
      monthOffset: 0, // January
      recurring: true,
      recurrencePattern: "annual",
      priority: "critical",
      reminderDays: [45, 30, 14],
    },
    {
      title: "HIPAA Business Associate Agreement Review",
      description: "Review and update Business Associate Agreements with all vendors",
      eventType: "vendor_assessment",
      monthOffset: 3, // April
      recurring: true,
      recurrencePattern: "annual",
      priority: "high",
      reminderDays: [30, 14],
    },
    {
      title: "HIPAA Workforce Training",
      description: "Conduct mandatory HIPAA privacy and security training for workforce",
      eventType: "training_deadline",
      monthOffset: 6, // July
      recurring: true,
      recurrencePattern: "annual",
      priority: "high",
      reminderDays: [30, 14],
    },
  ],
};

/**
 * Universal compliance deadlines applicable to all organizations
 */
const UNIVERSAL_DEADLINES = [
  {
    title: "Annual Policy Review",
    description: "Review and update all information security and compliance policies",
    eventType: "policy_review",
    monthOffset: 0, // January
    recurring: true,
    recurrencePattern: "annual",
    priority: "high",
    framework: "Universal",
    reminderDays: [30, 14, 7],
  },
  {
    title: "Quarterly Security Training",
    description: "Conduct quarterly security awareness and compliance training",
    eventType: "training_deadline",
    monthOffset: 0, // January (repeats quarterly)
    recurring: true,
    recurrencePattern: "quarterly",
    priority: "medium",
    framework: "Universal",
    reminderDays: [30, 7],
  },
  {
    title: "Incident Response Plan Test",
    description: "Test and validate incident response procedures with tabletop exercise",
    eventType: "audit",
    monthOffset: 6, // July
    recurring: true,
    recurrencePattern: "annual",
    priority: "high",
    framework: "Universal",
    reminderDays: [45, 30, 14],
  },
];

export class ComplianceCalendarService {
  /**
   * Auto-populate calendar with compliance deadlines based on org's programs
   */
  async autoPopulateCalendar(orgId: number): Promise<AutoPopulateResult> {
    try {
      logger.info(`[ComplianceCalendarService] Auto-populating calendar for org ${orgId}`);

      // Get org profile ID (convert to string for schema)
      const orgProfile = await storage.getOrgProfile(orgId);
      if (!orgProfile) {
        throw new Error(`Organization profile not found for org ${orgId}`);
      }

      const orgProfileId = orgProfile.id;
      let eventsAdded = 0;
      const eventsByFramework: Record<string, number> = {};
      const currentYear = new Date().getFullYear();

      // Get existing events to avoid duplicates
      const existingEvents = await storage.getComplianceEvents(orgProfileId);
      const existingTitles = new Set(existingEvents.map((e) => e.title));

      // Helper to create events
      const createEvent = async (template: any, framework: string) => {
        // Skip if already exists
        if (existingTitles.has(template.title)) {
          logger.info(`[ComplianceCalendarService] Skipping duplicate event: ${template.title}`);
          return;
        }

        const startDate = new Date(currentYear, template.monthOffset, 1);

        const eventData: InsertComplianceEvent = {
          orgProfileId,
          title: template.title,
          description: template.description || "",
          eventType: template.eventType as any,
          startDate,
          endDate: null,
          isAllDay: true,
          isRecurring: template.recurring,
          recurrenceRule: template.recurrencePattern || null,
          status: "upcoming",
        };

        await storage.createComplianceEvent(eventData);
        eventsAdded++;
        eventsByFramework[framework] = (eventsByFramework[framework] || 0) + 1;

        // Create reminders
        if (template.reminderDays && template.reminderDays.length > 0) {
          const event = await storage.createComplianceEvent(eventData);
          for (const days of template.reminderDays) {
            const reminderDate = new Date(startDate);
            reminderDate.setDate(reminderDate.getDate() - days);

            await storage.createComplianceReminder({
              eventId: event.id,
              reminderDate,
              reminderType: "email",
              sent: false,
            });
          }
        }
      };

      // Add universal deadlines
      for (const template of UNIVERSAL_DEADLINES) {
        await createEvent(template, template.framework);
      }

      // Add framework-specific deadlines based on org's programs
      // Check which frameworks this org uses
      const programs = await storage.getCompliancePrograms(orgId.toString());
      const activeFrameworks = new Set(programs.map((p) => p.framework?.toUpperCase()));

      for (const [framework, templates] of Object.entries(FRAMEWORK_DEADLINES)) {
        // Only add if org has this framework
        if (activeFrameworks.has(framework)) {
          for (const template of templates) {
            await createEvent({ ...template, framework }, framework);
          }
        }
      }

      // ── Pull real data from linked modules ─────────────────────────────────

      // 1. Lifecycle tasks with due dates
      try {
        const lifecycleTasks = await storage.getLifecycleTasks(orgProfileId);
        const now = new Date();
        for (const task of lifecycleTasks) {
          if (!task.dueDate || task.status === "completed") continue;
          const taskDue = new Date(task.dueDate);
          if (taskDue < now) continue; // skip already-past tasks
          const title = `[Task] ${task.title}`;
          if (!existingTitles.has(title)) {
            await storage.createComplianceEvent({
              orgProfileId,
              title,
              description:
                task.description || `Lifecycle task: ${task.lifecycleStage || "compliance"}`,
              eventType: "compliance_deadline",
              startDate: taskDue,
              endDate: null,
              isAllDay: true,
              isRecurring: false,
              recurrenceRule: null,
              status: "upcoming",
            });
            eventsAdded++;
            eventsByFramework["Lifecycle"] = (eventsByFramework["Lifecycle"] || 0) + 1;
            existingTitles.add(title);
          }
        }
      } catch (err) {
        logger.warn("[ComplianceCalendarService] Could not sync lifecycle tasks:", err);
      }

      // 2. Policy reviews due (1 year after publishedAt)
      try {
        const policies = await storage.getPolicies();
        for (const policy of policies) {
          if (policy.status !== "published" || !policy.publishedAt) continue;
          const reviewDate = new Date(policy.publishedAt);
          reviewDate.setFullYear(reviewDate.getFullYear() + 1);
          if (reviewDate < new Date()) continue; // already overdue, skip
          const title = `[Policy Review] ${policy.name}`;
          if (!existingTitles.has(title)) {
            await storage.createComplianceEvent({
              orgProfileId,
              title,
              description: `Annual review due for policy: ${policy.name}`,
              eventType: "policy_review",
              startDate: reviewDate,
              endDate: null,
              isAllDay: true,
              isRecurring: false,
              recurrenceRule: null,
              status: "upcoming",
            });
            eventsAdded++;
            eventsByFramework["Policies"] = (eventsByFramework["Policies"] || 0) + 1;
            existingTitles.add(title);
          }
        }
      } catch (err) {
        logger.warn("[ComplianceCalendarService] Could not sync policy reviews:", err);
      }

      // 3. DSAR deadlines (30-day SLA from receivedAt)
      try {
        const dsars = await storage.getDsarRequests(orgProfileId);
        const now = new Date();
        for (const dsar of dsars) {
          if (dsar.status === "completed" || dsar.status === "closed") continue;
          if (!dsar.receivedAt) continue;
          const deadline = new Date(dsar.receivedAt);
          deadline.setDate(deadline.getDate() + 30);
          if (deadline < now) continue;
          const title = `[DSAR] ${dsar.type?.toUpperCase() || "Request"} - ${dsar.requestorName || "Unknown"}`;
          if (!existingTitles.has(title)) {
            await storage.createComplianceEvent({
              orgProfileId,
              title,
              description: `DSAR response deadline for ${dsar.requestorName || "data subject"}. Request type: ${dsar.type || "access"}.`,
              eventType: "compliance_deadline",
              startDate: deadline,
              endDate: null,
              isAllDay: true,
              isRecurring: false,
              recurrenceRule: null,
              status: "upcoming",
            });
            eventsAdded++;
            eventsByFramework["DSAR"] = (eventsByFramework["DSAR"] || 0) + 1;
            existingTitles.add(title);
          }
        }
      } catch (err) {
        logger.warn("[ComplianceCalendarService] Could not sync DSAR deadlines:", err);
      }

      // ───────────────────────────────────────────────────────────────────────

      // Get next upcoming deadline
      const upcomingEvents = await this.getUpcomingDeadlines(orgId, 365);
      const nextDeadline = upcomingEvents.length > 0 ? upcomingEvents[0] : null;

      const summary =
        eventsAdded > 0
          ? `Successfully added ${eventsAdded} compliance calendar events across ${Object.keys(eventsByFramework).length} frameworks.`
          : "No new events added. Calendar is already up to date.";

      logger.info(`[ComplianceCalendarService] ${summary}`);

      return {
        eventsAdded,
        eventsByFramework,
        nextDeadline,
        summary,
      };
    } catch (error) {
      logger.error("[ComplianceCalendarService] Error auto-populating calendar:", error);
      throw error;
    }
  }

  /**
   * Get upcoming compliance deadlines
   */
  async getUpcomingDeadlines(orgId: number, daysAhead: number = 30): Promise<CalendarEvent[]> {
    try {
      logger.info(
        `[ComplianceCalendarService] Getting upcoming deadlines for org ${orgId}, ${daysAhead} days ahead`,
      );

      // Get org profile ID
      const orgProfile = await storage.getOrgProfile(orgId);
      if (!orgProfile) {
        logger.warn(`[ComplianceCalendarService] Organization profile not found for org ${orgId}`);
        return [];
      }

      const orgProfileId = orgProfile.id;

      // Get all events for this org
      const allEvents = await storage.getComplianceEvents(orgProfileId);

      // Filter to upcoming events within the date range
      const now = new Date();
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + daysAhead);

      const upcomingEvents = allEvents
        .filter((event) => {
          const eventDate = new Date(event.startDate);
          return eventDate >= now && eventDate <= futureDate && event.status !== "completed";
        })
        .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

      // Convert to CalendarEvent format
      return upcomingEvents.map((event) => ({
        id: event.id,
        title: event.title,
        description: event.description || "",
        dueDate: new Date(event.startDate),
        category: event.eventType,
        framework: this.extractFramework(event.title),
        priority: this.determinePriority(event.eventType),
        recurring: event.isRecurring || false,
        recurrencePattern: event.recurrenceRule as any,
        reminderDays: [], // Would need to query reminders separately if needed
        source: "auto",
        status: event.status || "upcoming",
        eventType: event.eventType,
      }));
    } catch (error) {
      logger.error("[ComplianceCalendarService] Error getting upcoming deadlines:", error);
      return [];
    }
  }

  /**
   * Extract framework name from event title
   */
  private extractFramework(title: string): string {
    const frameworks = ["GDPR", "SOC2", "SOC 2", "ISO27001", "ISO 27001", "PCI DSS", "HIPAA"];
    for (const framework of frameworks) {
      if (title.includes(framework)) {
        return framework;
      }
    }
    return "Universal";
  }

  /**
   * Determine priority based on event type
   */
  private determinePriority(eventType: string): "critical" | "high" | "medium" | "low" {
    switch (eventType) {
      case "compliance_deadline":
        return "critical";
      case "audit":
        return "high";
      case "vendor_assessment":
        return "medium";
      case "training_deadline":
        return "medium";
      case "policy_review":
        return "high";
      case "incident_followup":
        return "high";
      default:
        return "medium";
    }
  }
}

export const complianceCalendarService = new ComplianceCalendarService();
