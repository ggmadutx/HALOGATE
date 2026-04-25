import { nanoid } from "nanoid";

export interface QBRSection {
  title: string;
  metrics: {
    label: string;
    value: string;
    trend?: "up" | "down" | "stable";
    trendValue?: string;
  }[];
}

export interface QBRReport {
  id: string;
  clientId: string;
  clientName: string;
  quarter: string;
  year: number;
  generatedAt: string;
  generatedBy: string;
  sections: {
    performanceReliability: QBRSection;
    securityCompliance: QBRSection;
    valueAddRoadmap: QBRSection;
  };
  status: "draft" | "sent" | "viewed";
  sentAt?: string;
  viewedAt?: string;
}

export interface SurveyQuestion {
  id: string;
  type: "rating" | "text" | "boolean";
  question: string;
  category: string;
}

export interface SurveyResponse {
  questionId: string;
  value: string | number | boolean;
  submittedAt: string;
}

export interface PostOnboardingSurvey {
  id: string;
  clientId: string;
  clientName: string;
  scheduledFor: string;
  sentAt?: string;
  respondedAt?: string;
  status: "scheduled" | "sent" | "completed" | "expired";
  questions: SurveyQuestion[];
  responses?: SurveyResponse[];
  feedbackSummary?: string;
  automationTicketCreated?: boolean;
}

export interface CommunicationReminder {
  id: string;
  clientId: string;
  clientName: string;
  type: "qbr" | "survey" | "check_in" | "renewal";
  scheduledFor: string;
  status: "pending" | "sent" | "dismissed";
  createdAt: string;
  metadata: Record<string, unknown>;
}

export interface AutomationTicket {
  id: string;
  sourceType: "qbr" | "survey";
  sourceId: string;
  clientId: string;
  clientName: string;
  ticketType: "performance" | "onboarding_automation" | "feature_request" | "support";
  title: string;
  description: string;
  priority: "low" | "medium" | "high" | "critical";
  status: "open" | "in_progress" | "resolved" | "closed";
  createdAt: string;
  resolvedAt?: string;
}

const surveyQuestions: SurveyQuestion[] = [
  {
    id: "q1_migration",
    type: "rating",
    question: "On a scale of 1-5, how seamless was the data migration process?",
    category: "Technical Ease",
  },
  {
    id: "q2_support",
    type: "boolean",
    question:
      "Did our 'How to Report a Bug' guide provide clear expectations for support response times?",
    category: "Support Clarity",
  },
  {
    id: "q3_performance",
    type: "rating",
    question: "Does the application speed meet your team's day-to-day requirements? (1-5)",
    category: "Performance",
  },
  {
    id: "q4_automation",
    type: "text",
    question: "If we could automate one part of your weekly workflow, what would it be?",
    category: "The One Thing",
  },
];

class ClientCommunicationsService {
  private qbrReports: Map<string, QBRReport> = new Map();
  private surveys: Map<string, PostOnboardingSurvey> = new Map();
  private reminders: Map<string, CommunicationReminder> = new Map();
  private tickets: Map<string, AutomationTicket> = new Map();

  constructor() {
    this.seedDemoData();
  }

  private seedDemoData(): void {
    const now = new Date();
    const currentQuarter = `Q${Math.ceil((now.getMonth() + 1) / 3)}`;
    const currentYear = now.getFullYear();

    const demoQBR: QBRReport = {
      id: "qbr-001",
      clientId: "onb-001",
      clientName: "TechVault Solutions",
      quarter: currentQuarter,
      year: currentYear,
      generatedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      generatedBy: "Platform Admin",
      sections: {
        performanceReliability: {
          title: "Performance & Reliability",
          metrics: [
            { label: "Uptime Percentage", value: "99.98%", trend: "stable" },
            {
              label: "SLA Compliance",
              value: "100% P1 incidents within 2-hour window",
              trend: "stable",
            },
            {
              label: "Average Response Time",
              value: "145ms",
              trend: "up",
              trendValue: "5% improvement from last quarter",
            },
          ],
        },
        securityCompliance: {
          title: "Security & Compliance",
          metrics: [
            { label: "Data Isolation Audit", value: "Zero cross-tenant data leaks detected" },
            { label: "Encryption Status", value: "100% encrypted with dedicated KMS key" },
            { label: "Regulatory Updates", value: "System hardened for NIS2 compliance" },
          ],
        },
        valueAddRoadmap: {
          title: "Value-Add & Roadmap",
          metrics: [
            {
              label: "Resource Efficiency",
              value: "Batch processing optimized - 20% faster job completion",
            },
            {
              label: "Looking Ahead",
              value: "Next quarter: Enhanced DR speeds and EU AI Act compliance tools",
            },
          ],
        },
      },
      status: "sent",
      sentAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    };

    const demoQBR2: QBRReport = {
      id: "qbr-002",
      clientId: "onb-002",
      clientName: "SecureCorp Industries",
      quarter: currentQuarter,
      year: currentYear,
      generatedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      generatedBy: "Platform Admin",
      sections: {
        performanceReliability: {
          title: "Performance & Reliability",
          metrics: [
            {
              label: "Uptime Percentage",
              value: "99.99%",
              trend: "up",
              trendValue: "0.01% improvement",
            },
            {
              label: "SLA Compliance",
              value: "100% P1/P2 incidents within SLA windows",
              trend: "stable",
            },
            {
              label: "Average Response Time",
              value: "82ms",
              trend: "up",
              trendValue: "12% improvement from last quarter",
            },
          ],
        },
        securityCompliance: {
          title: "Security & Compliance",
          metrics: [
            { label: "Data Isolation Audit", value: "Zero unauthorized access attempts" },
            { label: "Encryption Status", value: "AES-256 + dedicated HSM integration" },
            { label: "Regulatory Updates", value: "DORA compliance validated and certified" },
          ],
        },
        valueAddRoadmap: {
          title: "Value-Add & Roadmap",
          metrics: [
            { label: "Resource Efficiency", value: "Query optimization reduced DB load by 35%" },
            {
              label: "Looking Ahead",
              value: "Next quarter: Geo-redundancy expansion and real-time threat feeds",
            },
          ],
        },
      },
      status: "draft",
    };

    // Additional QBR reports for comprehensive demo data
    const demoQBR3: QBRReport = {
      id: "qbr-003",
      clientId: "onb-004",
      clientName: "FinanceFirst Holdings",
      quarter: currentQuarter,
      year: currentYear,
      generatedAt: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      generatedBy: "Platform Admin",
      sections: {
        performanceReliability: {
          title: "Performance & Reliability",
          metrics: [
            { label: "Uptime Percentage", value: "99.95%", trend: "stable" },
            {
              label: "SLA Compliance",
              value: "100% of incidents within SLA windows",
              trend: "stable",
            },
            {
              label: "Average Response Time",
              value: "98ms",
              trend: "up",
              trendValue: "8% improvement",
            },
          ],
        },
        securityCompliance: {
          title: "Security & Compliance",
          metrics: [
            { label: "Data Isolation Audit", value: "Zero cross-tenant data leaks detected" },
            { label: "Encryption Status", value: "AES-256 encryption with customer-managed keys" },
            { label: "Regulatory Updates", value: "SOC 2 Type II attestation renewed" },
          ],
        },
        valueAddRoadmap: {
          title: "Value-Add & Roadmap",
          metrics: [
            { label: "Resource Efficiency", value: "Automated reporting saves 12 hours/month" },
            {
              label: "Looking Ahead",
              value: "Next quarter: Advanced analytics dashboard and API v3",
            },
          ],
        },
      },
      status: "viewed",
      sentAt: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000).toISOString(),
      viewedAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    };

    const demoQBR4: QBRReport = {
      id: "qbr-004",
      clientId: "onb-005",
      clientName: "GlobalHealth Systems",
      quarter: currentQuarter,
      year: currentYear,
      generatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      generatedBy: "Platform Admin",
      sections: {
        performanceReliability: {
          title: "Performance & Reliability",
          metrics: [
            {
              label: "Uptime Percentage",
              value: "99.97%",
              trend: "up",
              trendValue: "0.02% improvement",
            },
            { label: "SLA Compliance", value: "100% P1-P3 incidents within SLA", trend: "stable" },
            {
              label: "Average Response Time",
              value: "75ms",
              trend: "up",
              trendValue: "15% faster than SLA target",
            },
          ],
        },
        securityCompliance: {
          title: "Security & Compliance",
          metrics: [
            { label: "HIPAA Compliance", value: "Full compliance maintained - zero findings" },
            { label: "Encryption Status", value: "AES-256 + HIPAA-compliant key management" },
            { label: "Regulatory Updates", value: "Prepared for HIPAA 2025 updates" },
          ],
        },
        valueAddRoadmap: {
          title: "Value-Add & Roadmap",
          metrics: [
            { label: "Resource Efficiency", value: "PHI processing reduced by 40%" },
            {
              label: "Looking Ahead",
              value: "Next quarter: Enhanced BAA management and audit automation",
            },
          ],
        },
      },
      status: "draft",
    };

    this.qbrReports.set(demoQBR.id, demoQBR);
    this.qbrReports.set(demoQBR2.id, demoQBR2);
    this.qbrReports.set(demoQBR3.id, demoQBR3);
    this.qbrReports.set(demoQBR4.id, demoQBR4);

    const goLiveDate = new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000);
    const surveyScheduled = new Date(goLiveDate.getTime() + 14 * 24 * 60 * 60 * 1000);

    const demoSurvey: PostOnboardingSurvey = {
      id: "survey-001",
      clientId: "onb-001",
      clientName: "TechVault Solutions",
      scheduledFor: surveyScheduled.toISOString(),
      sentAt: surveyScheduled.toISOString(),
      respondedAt: new Date(surveyScheduled.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      status: "completed",
      questions: surveyQuestions,
      responses: [
        { questionId: "q1_migration", value: 4, submittedAt: new Date().toISOString() },
        { questionId: "q2_support", value: true, submittedAt: new Date().toISOString() },
        { questionId: "q3_performance", value: 5, submittedAt: new Date().toISOString() },
        {
          questionId: "q4_automation",
          value: "Automated weekly compliance report generation would save us 3 hours",
          submittedAt: new Date().toISOString(),
        },
      ],
      feedbackSummary:
        "Client satisfied with migration (4/5) and performance (5/5). Requested automation for weekly compliance reports.",
      automationTicketCreated: true,
    };

    const pendingSurvey: PostOnboardingSurvey = {
      id: "survey-002",
      clientId: "onb-003",
      clientName: "CloudNine Banking",
      scheduledFor: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      status: "scheduled",
      questions: surveyQuestions,
    };

    // Additional surveys for comprehensive demo data
    const demoSurvey3: PostOnboardingSurvey = {
      id: "survey-003",
      clientId: "onb-004",
      clientName: "FinanceFirst Holdings",
      scheduledFor: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      sentAt: new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000).toISOString(),
      respondedAt: new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000).toISOString(),
      status: "completed",
      questions: surveyQuestions,
      responses: [
        { questionId: "q1_migration", value: 5, submittedAt: new Date().toISOString() },
        { questionId: "q2_support", value: true, submittedAt: new Date().toISOString() },
        { questionId: "q3_performance", value: 5, submittedAt: new Date().toISOString() },
        {
          questionId: "q4_automation",
          value: "Real-time compliance dashboard would be valuable for our board meetings",
          submittedAt: new Date().toISOString(),
        },
      ],
      feedbackSummary:
        "Excellent feedback - migration (5/5) and performance (5/5). Feature request for real-time compliance dashboard.",
      automationTicketCreated: true,
    };

    const demoSurvey4: PostOnboardingSurvey = {
      id: "survey-004",
      clientId: "onb-005",
      clientName: "GlobalHealth Systems",
      scheduledFor: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      sentAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      status: "sent",
      questions: surveyQuestions,
    };

    this.surveys.set(demoSurvey.id, demoSurvey);
    this.surveys.set(pendingSurvey.id, pendingSurvey);
    this.surveys.set(demoSurvey3.id, demoSurvey3);
    this.surveys.set(demoSurvey4.id, demoSurvey4);

    const reminder1: CommunicationReminder = {
      id: "rem-001",
      clientId: "onb-002",
      clientName: "SecureCorp Industries",
      type: "qbr",
      scheduledFor: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      status: "pending",
      createdAt: now.toISOString(),
      metadata: { quarter: currentQuarter, year: currentYear },
    };

    const reminder2: CommunicationReminder = {
      id: "rem-002",
      clientId: "onb-003",
      clientName: "CloudNine Banking",
      type: "survey",
      scheduledFor: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      status: "pending",
      createdAt: now.toISOString(),
      metadata: { daysAfterGoLive: 14 },
    };

    const reminder3: CommunicationReminder = {
      id: "rem-003",
      clientId: "onb-001",
      clientName: "TechVault Solutions",
      type: "renewal",
      scheduledFor: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000).toISOString(),
      status: "pending",
      createdAt: now.toISOString(),
      metadata: {
        contractEndDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString(),
      },
    };

    // Additional reminders for comprehensive demo data
    const reminder4: CommunicationReminder = {
      id: "rem-004",
      clientId: "onb-004",
      clientName: "FinanceFirst Holdings",
      type: "check_in",
      scheduledFor: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: "pending",
      createdAt: now.toISOString(),
      metadata: { reason: "90-day health check", accountManager: "Sarah Chen" },
    };

    const reminder5: CommunicationReminder = {
      id: "rem-005",
      clientId: "onb-005",
      clientName: "GlobalHealth Systems",
      type: "qbr",
      scheduledFor: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      status: "pending",
      createdAt: now.toISOString(),
      metadata: {
        quarter: currentQuarter,
        year: currentYear,
        executiveSponsor: "Dr. Michael Torres",
      },
    };

    const reminder6: CommunicationReminder = {
      id: "rem-006",
      clientId: "onb-002",
      clientName: "SecureCorp Industries",
      type: "renewal",
      scheduledFor: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: "pending",
      createdAt: now.toISOString(),
      metadata: {
        contractEndDate: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000).toISOString(),
        renewalValue: "$45,000",
      },
    };

    this.reminders.set(reminder1.id, reminder1);
    this.reminders.set(reminder2.id, reminder2);
    this.reminders.set(reminder3.id, reminder3);
    this.reminders.set(reminder4.id, reminder4);
    this.reminders.set(reminder5.id, reminder5);
    this.reminders.set(reminder6.id, reminder6);

    const demoTicket: AutomationTicket = {
      id: "ticket-001",
      sourceType: "survey",
      sourceId: "survey-001",
      clientId: "onb-001",
      clientName: "TechVault Solutions",
      ticketType: "feature_request",
      title: "Automate Weekly Compliance Report Generation",
      description:
        "Client requested automation for weekly compliance reports. Currently taking 3 hours of manual effort. Investigate report scheduling and auto-generation.",
      priority: "medium",
      status: "open",
      createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    };

    // Additional tickets for comprehensive demo data
    const demoTicket2: AutomationTicket = {
      id: "ticket-002",
      sourceType: "survey",
      sourceId: "survey-003",
      clientId: "onb-004",
      clientName: "FinanceFirst Holdings",
      ticketType: "feature_request",
      title: "Real-time Compliance Dashboard for Board Meetings",
      description:
        "Client requested real-time compliance dashboard for executive board presentations. Consider adding export-to-PDF and scheduled email delivery features.",
      priority: "low",
      status: "open",
      createdAt: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    };

    const demoTicket3: AutomationTicket = {
      id: "ticket-003",
      sourceType: "qbr",
      sourceId: "qbr-002",
      clientId: "onb-002",
      clientName: "SecureCorp Industries",
      ticketType: "performance",
      title: "Investigate API Response Time Variance",
      description:
        "QBR review identified occasional response time spikes during peak hours. Investigate infrastructure scaling and caching optimization.",
      priority: "high",
      status: "in_progress",
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    };

    const demoTicket4: AutomationTicket = {
      id: "ticket-004",
      sourceType: "qbr",
      sourceId: "qbr-001",
      clientId: "onb-001",
      clientName: "TechVault Solutions",
      ticketType: "support",
      title: "Enhanced EU AI Act Compliance Tools",
      description:
        "Client interested in early access to EU AI Act compliance tools mentioned in QBR roadmap. Schedule demo and gather requirements.",
      priority: "medium",
      status: "resolved",
      createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      resolvedAt: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    };

    const demoTicket5: AutomationTicket = {
      id: "ticket-005",
      sourceType: "survey",
      sourceId: "survey-001",
      clientId: "onb-001",
      clientName: "TechVault Solutions",
      ticketType: "onboarding_automation",
      title: "Streamline Data Import Process",
      description:
        "Based on onboarding feedback, investigate ways to further automate the data import and validation process for faster go-live.",
      priority: "medium",
      status: "closed",
      createdAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      resolvedAt: new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    };

    this.tickets.set(demoTicket.id, demoTicket);
    this.tickets.set(demoTicket2.id, demoTicket2);
    this.tickets.set(demoTicket3.id, demoTicket3);
    this.tickets.set(demoTicket4.id, demoTicket4);
    this.tickets.set(demoTicket5.id, demoTicket5);
  }

  getAllQBRReports(): QBRReport[] {
    return Array.from(this.qbrReports.values()).sort(
      (a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime(),
    );
  }

  getQBRReport(id: string): QBRReport | undefined {
    return this.qbrReports.get(id);
  }

  generateQBRReport(
    clientId: string,
    clientName: string,
    performanceData?: Partial<QBRReport["sections"]>,
  ): QBRReport {
    const now = new Date();
    const currentQuarter = `Q${Math.ceil((now.getMonth() + 1) / 3)}`;

    const defaultSections: QBRReport["sections"] = {
      performanceReliability: {
        title: "Performance & Reliability",
        metrics: [
          { label: "Uptime Percentage", value: "99.95%", trend: "stable" },
          {
            label: "SLA Compliance",
            value: "100% of incidents within SLA windows",
            trend: "stable",
          },
          { label: "Average Response Time", value: "150ms", trend: "stable" },
        ],
      },
      securityCompliance: {
        title: "Security & Compliance",
        metrics: [
          { label: "Data Isolation Audit", value: "Zero cross-tenant data leaks detected" },
          { label: "Encryption Status", value: "100% encrypted with dedicated KMS key" },
          {
            label: "Regulatory Updates",
            value: "System compliant with all applicable regulations",
          },
        ],
      },
      valueAddRoadmap: {
        title: "Value-Add & Roadmap",
        metrics: [
          { label: "Resource Efficiency", value: "Standard optimization applied" },
          { label: "Looking Ahead", value: "Continued focus on performance and compliance" },
        ],
      },
    };

    const report: QBRReport = {
      id: `qbr-${nanoid(6)}`,
      clientId,
      clientName,
      quarter: currentQuarter,
      year: now.getFullYear(),
      generatedAt: now.toISOString(),
      generatedBy: "Platform Admin",
      sections: performanceData ? { ...defaultSections, ...performanceData } : defaultSections,
      status: "draft",
    };

    this.qbrReports.set(report.id, report);

    this.analyzeQBRForIssues(report);

    return report;
  }

  private analyzeQBRForIssues(report: QBRReport): void {
    const performanceMetrics = report.sections.performanceReliability.metrics;

    for (const metric of performanceMetrics) {
      if (metric.trend === "down") {
        this.createAutomationTicket({
          sourceType: "qbr",
          sourceId: report.id,
          clientId: report.clientId,
          clientName: report.clientName,
          ticketType: "performance",
          title: `Performance Degradation: ${metric.label}`,
          description: `QBR analysis detected ${metric.label} trending down. Current value: ${metric.value}. ${metric.trendValue || ""}`,
          priority: "high",
        });
      }

      const uptimeMatch = metric.label.toLowerCase().includes("uptime") && metric.value;
      if (uptimeMatch) {
        const uptimeValue = parseFloat(metric.value.replace("%", ""));
        if (!isNaN(uptimeValue) && uptimeValue < 99.5) {
          this.createAutomationTicket({
            sourceType: "qbr",
            sourceId: report.id,
            clientId: report.clientId,
            clientName: report.clientName,
            ticketType: "performance",
            title: `Low Uptime Alert: ${report.clientName}`,
            description: `Uptime at ${metric.value} is below 99.5% threshold. Investigate infrastructure issues.`,
            priority: uptimeValue < 99 ? "critical" : "high",
          });
        }
      }
    }
  }

  updateQBRStatus(id: string, status: QBRReport["status"]): QBRReport | undefined {
    const report = this.qbrReports.get(id);
    if (!report) return undefined;

    report.status = status;
    if (status === "sent") {
      report.sentAt = new Date().toISOString();
    } else if (status === "viewed") {
      report.viewedAt = new Date().toISOString();
    }

    this.qbrReports.set(id, report);
    return report;
  }

  getAllSurveys(): PostOnboardingSurvey[] {
    return Array.from(this.surveys.values()).sort(
      (a, b) => new Date(b.scheduledFor).getTime() - new Date(a.scheduledFor).getTime(),
    );
  }

  getSurvey(id: string): PostOnboardingSurvey | undefined {
    return this.surveys.get(id);
  }

  scheduleSurvey(clientId: string, clientName: string, goLiveDate: Date): PostOnboardingSurvey {
    const scheduledFor = new Date(goLiveDate.getTime() + 14 * 24 * 60 * 60 * 1000);

    const survey: PostOnboardingSurvey = {
      id: `survey-${nanoid(6)}`,
      clientId,
      clientName,
      scheduledFor: scheduledFor.toISOString(),
      status: "scheduled",
      questions: surveyQuestions,
    };

    this.surveys.set(survey.id, survey);

    this.createReminder({
      clientId,
      clientName,
      type: "survey",
      scheduledFor: scheduledFor.toISOString(),
      metadata: { surveyId: survey.id, daysAfterGoLive: 14 },
    });

    return survey;
  }

  sendSurvey(id: string): PostOnboardingSurvey | undefined {
    const survey = this.surveys.get(id);
    if (!survey) return undefined;

    survey.status = "sent";
    survey.sentAt = new Date().toISOString();
    this.surveys.set(id, survey);
    return survey;
  }

  submitSurveyResponse(id: string, responses: SurveyResponse[]): PostOnboardingSurvey | undefined {
    const survey = this.surveys.get(id);
    if (!survey) return undefined;

    survey.status = "completed";
    survey.respondedAt = new Date().toISOString();
    survey.responses = responses;

    const migrationRating = responses.find((r) => r.questionId === "q1_migration")?.value as number;
    const performanceRating = responses.find((r) => r.questionId === "q3_performance")
      ?.value as number;
    const automationRequest = responses.find((r) => r.questionId === "q4_automation")
      ?.value as string;

    survey.feedbackSummary = `Migration: ${migrationRating}/5, Performance: ${performanceRating}/5. ${automationRequest ? `Automation request: ${automationRequest}` : "No automation request."}`;

    if (migrationRating && migrationRating < 3) {
      this.createAutomationTicket({
        sourceType: "survey",
        sourceId: id,
        clientId: survey.clientId,
        clientName: survey.clientName,
        ticketType: "onboarding_automation",
        title: `Improve Onboarding Experience for ${survey.clientName}`,
        description: `Client rated migration experience ${migrationRating}/5. Investigate and improve onboarding automation.`,
        priority: migrationRating === 1 ? "high" : "medium",
      });
      survey.automationTicketCreated = true;
    }

    if (automationRequest && automationRequest.length > 10) {
      this.createAutomationTicket({
        sourceType: "survey",
        sourceId: id,
        clientId: survey.clientId,
        clientName: survey.clientName,
        ticketType: "feature_request",
        title: `Automation Request: ${survey.clientName}`,
        description: automationRequest,
        priority: "low",
      });
      survey.automationTicketCreated = true;
    }

    this.surveys.set(id, survey);
    return survey;
  }

  getAllReminders(): CommunicationReminder[] {
    return Array.from(this.reminders.values()).sort(
      (a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime(),
    );
  }

  getPendingReminders(): CommunicationReminder[] {
    const now = new Date();
    return this.getAllReminders().filter(
      (r) => r.status === "pending" && new Date(r.scheduledFor) <= now,
    );
  }

  getUpcomingReminders(): CommunicationReminder[] {
    const now = new Date();
    return this.getAllReminders().filter(
      (r) => r.status === "pending" && new Date(r.scheduledFor) > now,
    );
  }

  createReminder(
    data: Omit<CommunicationReminder, "id" | "status" | "createdAt">,
  ): CommunicationReminder {
    const reminder: CommunicationReminder = {
      id: `rem-${nanoid(6)}`,
      ...data,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    this.reminders.set(reminder.id, reminder);
    return reminder;
  }

  updateReminderStatus(
    id: string,
    status: CommunicationReminder["status"],
  ): CommunicationReminder | undefined {
    const reminder = this.reminders.get(id);
    if (!reminder) return undefined;

    reminder.status = status;
    this.reminders.set(id, reminder);
    return reminder;
  }

  scheduleQBRReminder(clientId: string, clientName: string): CommunicationReminder {
    const now = new Date();
    const currentMonth = now.getMonth();
    let nextQBRMonth: number;

    if (currentMonth < 3) nextQBRMonth = 3;
    else if (currentMonth < 6) nextQBRMonth = 6;
    else if (currentMonth < 9) nextQBRMonth = 9;
    else nextQBRMonth = 0;

    const nextQBRYear = nextQBRMonth === 0 ? now.getFullYear() + 1 : now.getFullYear();
    const scheduledFor = new Date(nextQBRYear, nextQBRMonth, 1);

    return this.createReminder({
      clientId,
      clientName,
      type: "qbr",
      scheduledFor: scheduledFor.toISOString(),
      metadata: {
        quarter: `Q${Math.ceil((nextQBRMonth + 1) / 3)}`,
        year: nextQBRYear,
      },
    });
  }

  getAllTickets(): AutomationTicket[] {
    return Array.from(this.tickets.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  getOpenTickets(): AutomationTicket[] {
    return this.getAllTickets().filter((t) => t.status === "open" || t.status === "in_progress");
  }

  createAutomationTicket(
    data: Omit<AutomationTicket, "id" | "status" | "createdAt">,
  ): AutomationTicket {
    const ticket: AutomationTicket = {
      id: `ticket-${nanoid(6)}`,
      ...data,
      status: "open",
      createdAt: new Date().toISOString(),
    };

    this.tickets.set(ticket.id, ticket);
    return ticket;
  }

  updateTicketStatus(id: string, status: AutomationTicket["status"]): AutomationTicket | undefined {
    const ticket = this.tickets.get(id);
    if (!ticket) return undefined;

    ticket.status = status;
    if (status === "resolved" || status === "closed") {
      ticket.resolvedAt = new Date().toISOString();
    }

    this.tickets.set(id, ticket);
    return ticket;
  }

  createTicketFromQBR(
    qbrId: string,
    issue: {
      ticketType: AutomationTicket["ticketType"];
      title: string;
      description: string;
      priority: AutomationTicket["priority"];
    },
  ): AutomationTicket | undefined {
    const qbr = this.qbrReports.get(qbrId);
    if (!qbr) return undefined;

    return this.createAutomationTicket({
      sourceType: "qbr",
      sourceId: qbrId,
      clientId: qbr.clientId,
      clientName: qbr.clientName,
      ...issue,
    });
  }

  getStats(): {
    totalQBRs: number;
    sentQBRs: number;
    draftQBRs: number;
    totalSurveys: number;
    completedSurveys: number;
    pendingSurveys: number;
    avgMigrationRating: number;
    avgPerformanceRating: number;
    pendingReminders: number;
    openTickets: number;
  } {
    const qbrs = this.getAllQBRReports();
    const surveys = this.getAllSurveys();
    const completedSurveys = surveys.filter((s) => s.status === "completed");

    let migrationSum = 0;
    let migrationCount = 0;
    let performanceSum = 0;
    let performanceCount = 0;

    completedSurveys.forEach((s) => {
      const migrationResponse = s.responses?.find((r) => r.questionId === "q1_migration");
      const performanceResponse = s.responses?.find((r) => r.questionId === "q3_performance");

      if (migrationResponse && typeof migrationResponse.value === "number") {
        migrationSum += migrationResponse.value;
        migrationCount++;
      }
      if (performanceResponse && typeof performanceResponse.value === "number") {
        performanceSum += performanceResponse.value;
        performanceCount++;
      }
    });

    return {
      totalQBRs: qbrs.length,
      sentQBRs: qbrs.filter((q) => q.status === "sent" || q.status === "viewed").length,
      draftQBRs: qbrs.filter((q) => q.status === "draft").length,
      totalSurveys: surveys.length,
      completedSurveys: completedSurveys.length,
      pendingSurveys: surveys.filter((s) => s.status === "scheduled" || s.status === "sent").length,
      avgMigrationRating:
        migrationCount > 0 ? Math.round((migrationSum / migrationCount) * 10) / 10 : 0,
      avgPerformanceRating:
        performanceCount > 0 ? Math.round((performanceSum / performanceCount) * 10) / 10 : 0,
      pendingReminders: this.getPendingReminders().length,
      openTickets: this.getOpenTickets().length,
    };
  }

  generateQBRPDFContent(id: string): string | undefined {
    const report = this.qbrReports.get(id);
    if (!report) return undefined;

    return `
QUARTERLY BUSINESS REVIEW
${report.clientName}
${report.quarter} ${report.year}

Generated: ${new Date(report.generatedAt).toLocaleDateString()}
Prepared by: Halogate Platform Team

================================================================================

SECTION 1: PERFORMANCE & RELIABILITY
--------------------------------------------------------------------------------
${report.sections.performanceReliability.metrics
  .map((m) => `${m.label}: ${m.value}${m.trendValue ? ` (${m.trendValue})` : ""}`)
  .join("\n")}

SECTION 2: SECURITY & COMPLIANCE
--------------------------------------------------------------------------------
${report.sections.securityCompliance.metrics.map((m) => `${m.label}: ${m.value}`).join("\n")}

SECTION 3: VALUE-ADD & ROADMAP
--------------------------------------------------------------------------------
${report.sections.valueAddRoadmap.metrics.map((m) => `${m.label}: ${m.value}`).join("\n")}

================================================================================

Thank you for your continued partnership.
For questions, contact your dedicated account manager or support@halogate.io

Prepared by Halogate - Enterprise Privacy Compliance Platform
    `.trim();
  }
}

export const clientCommunicationsService = new ClientCommunicationsService();
