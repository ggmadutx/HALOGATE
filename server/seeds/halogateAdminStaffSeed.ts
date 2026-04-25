import { db } from "../db";
import { platformStaff, qbrSessions, supportTickets, orgProfiles, users } from "@shared/schema";
import { sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { logger } from "../logger";

/**
 * Halogate Admin Portal Seed - Part 4: Staff & Communications
 *
 * Seeds comprehensive data for:
 * - 15 Platform Staff Members (using platformStaff table)
 * - 80 Client Communications (simulated via supportTickets + comments pattern)
 * - 20 QBR (Quarterly Business Review) Sessions
 * - 50 Customer Satisfaction Survey responses (via supportTickets.satisfactionRating)
 * - 200 Portal Analytics Events (logged to console - table TBD)
 *
 * Uses onConflictDoNothing() for idempotency
 */

// Helper functions
const pickRandom = <T>(arr: readonly T[] | T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number, decimals: number = 2): number =>
  parseFloat((Math.random() * (max - min) + min).toFixed(decimals));

const randomDate = (daysAgo: number, endDaysAgo: number = 0): Date => {
  const now = new Date();
  const start = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  const end = new Date(now.getTime() - endDaysAgo * 24 * 60 * 60 * 1000);
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const generateQuarter = (date: Date): string => {
  const quarter = Math.ceil((date.getMonth() + 1) / 3);
  return `Q${quarter}-${date.getFullYear()}`;
};

// ============================================
// STAFF MEMBERS DATA (15 records)
// Using platformStaff table + extended metadata
// ============================================

interface StaffMember {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "owner" | "operator" | "readonly";
  isActive: boolean;
  lastLoginAt: Date | null;
  createdById: string | null;
  // Extended metadata (stored in future fields or separate table)
  department: string;
  title: string;
  startDate: Date;
  reportingTo: string | null;
  skills: string[];
  workloadCurrent: number;
  status: "active" | "on_leave" | "offboarded";
}

const DEPARTMENTS = [
  "engineering",
  "customer_success",
  "sales",
  "compliance",
  "operations",
] as const;
const SKILLS_BY_DEPARTMENT: Record<string, string[]> = {
  engineering: [
    "TypeScript",
    "React",
    "Node.js",
    "PostgreSQL",
    "AWS",
    "Docker",
    "Kubernetes",
    "CI/CD",
  ],
  customer_success: [
    "Account Management",
    "Onboarding",
    "Training",
    "Retention",
    "Upselling",
    "CRM",
  ],
  sales: [
    "Lead Generation",
    "Demos",
    "Negotiation",
    "Pipeline Management",
    "Salesforce",
    "HubSpot",
  ],
  compliance: [
    "GDPR",
    "CCPA",
    "SOC 2",
    "ISO 27001",
    "Risk Assessment",
    "Audit Prep",
    "MiCA",
    "GENIUS Act",
  ],
  operations: [
    "Process Optimization",
    "Vendor Management",
    "Financial Ops",
    "HR",
    "Legal",
    "Contracts",
  ],
};

const HALOGATE_ORG_ID = "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca";

const STAFF_MEMBERS: StaffMember[] = [
  // Executive Team
  {
    id: "admin_001",
    email: "alex.chen@halogate.io",
    firstName: "Alex",
    lastName: "Chen",
    role: "owner",
    isActive: true,
    lastLoginAt: randomDate(1, 0),
    createdById: null,
    department: "operations",
    title: "CEO",
    startDate: new Date("2023-01-15"),
    reportingTo: null,
    skills: ["Strategy", "Fundraising", "Board Management", "Leadership", "Blockchain"],
    workloadCurrent: 95,
    status: "active",
  },
  {
    id: "admin_002",
    email: "marcus.williams@halogate.io",
    firstName: "Marcus",
    lastName: "Williams",
    role: "owner",
    isActive: true,
    lastLoginAt: randomDate(1, 0),
    createdById: null,
    department: "engineering",
    title: "CTO",
    startDate: new Date("2023-01-15"),
    reportingTo: "alex.chen@halogate.io",
    skills: ["Architecture", "Security", "TypeScript", "PostgreSQL", "AWS", "Leadership"],
    workloadCurrent: 90,
    status: "active",
  },
  // Customer Success
  {
    id: "admin_003",
    email: "priya.patel@halogate.io",
    firstName: "Priya",
    lastName: "Patel",
    role: "operator",
    isActive: true,
    lastLoginAt: randomDate(2, 0),
    createdById: null,
    department: "customer_success",
    title: "Head of Customer Success",
    startDate: new Date("2023-03-01"),
    reportingTo: "alex.chen@halogate.io",
    skills: ["Account Management", "Team Leadership", "Strategy", "Retention", "Upselling"],
    workloadCurrent: 85,
    status: "active",
  },
  {
    id: "admin_004",
    email: "james.thompson@halogate.io",
    firstName: "James",
    lastName: "Thompson",
    role: "operator",
    isActive: true,
    lastLoginAt: randomDate(1, 0),
    createdById: null,
    department: "customer_success",
    title: "Senior CSM",
    startDate: new Date("2023-06-15"),
    reportingTo: "priya.patel@halogate.io",
    skills: ["Account Management", "Onboarding", "Training", "CRM", "Enterprise Clients"],
    workloadCurrent: 78,
    status: "active",
  },
  {
    id: "admin_005",
    email: "elena.kowalski@halogate.io",
    firstName: "Elena",
    lastName: "Kowalski",
    role: "operator",
    isActive: true,
    lastLoginAt: randomDate(1, 0),
    createdById: null,
    department: "customer_success",
    title: "Customer Success Manager",
    startDate: new Date("2024-01-10"),
    reportingTo: "priya.patel@halogate.io",
    skills: ["Account Management", "Onboarding", "Training", "SMB Clients", "Retention"],
    workloadCurrent: 72,
    status: "active",
  },
  // Engineering
  {
    id: "admin_006",
    email: "david.kim@halogate.io",
    firstName: "David",
    lastName: "Kim",
    role: "operator",
    isActive: true,
    lastLoginAt: randomDate(1, 0),
    createdById: null,
    department: "engineering",
    title: "Senior Support Engineer",
    startDate: new Date("2023-09-01"),
    reportingTo: "marcus.williams@halogate.io",
    skills: ["TypeScript", "React", "Node.js", "PostgreSQL", "Debugging", "Customer Support"],
    workloadCurrent: 82,
    status: "active",
  },
  {
    id: "admin_007",
    email: "sarah.johnson@halogate.io",
    firstName: "Sarah",
    lastName: "Johnson",
    role: "operator",
    isActive: true,
    lastLoginAt: randomDate(2, 0),
    createdById: null,
    department: "engineering",
    title: "Support Engineer",
    startDate: new Date("2024-03-15"),
    reportingTo: "david.kim@halogate.io",
    skills: ["TypeScript", "React", "Node.js", "Customer Support", "Documentation"],
    workloadCurrent: 65,
    status: "active",
  },
  {
    id: "admin_008",
    email: "michael.torres@halogate.io",
    firstName: "Michael",
    lastName: "Torres",
    role: "operator",
    isActive: false,
    lastLoginAt: new Date("2025-11-15"),
    createdById: null,
    department: "engineering",
    title: "DevOps Engineer",
    startDate: new Date("2024-02-01"),
    reportingTo: "marcus.williams@halogate.io",
    skills: ["AWS", "Docker", "Kubernetes", "CI/CD", "Terraform", "Monitoring"],
    workloadCurrent: 0,
    status: "on_leave",
  },
  // Sales
  {
    id: "admin_009",
    email: "jennifer.wright@halogate.io",
    firstName: "Jennifer",
    lastName: "Wright",
    role: "operator",
    isActive: true,
    lastLoginAt: randomDate(1, 0),
    createdById: null,
    department: "sales",
    title: "VP of Sales",
    startDate: new Date("2023-08-01"),
    reportingTo: "alex.chen@halogate.io",
    skills: [
      "Enterprise Sales",
      "Team Leadership",
      "Strategy",
      "Pipeline Management",
      "Negotiation",
    ],
    workloadCurrent: 88,
    status: "active",
  },
  {
    id: "admin_010",
    email: "robert.anderson@halogate.io",
    firstName: "Robert",
    lastName: "Anderson",
    role: "operator",
    isActive: true,
    lastLoginAt: randomDate(2, 0),
    createdById: null,
    department: "sales",
    title: "Account Executive",
    startDate: new Date("2024-04-01"),
    reportingTo: "jennifer.wright@halogate.io",
    skills: ["Lead Generation", "Demos", "Negotiation", "Salesforce", "Mid-Market"],
    workloadCurrent: 75,
    status: "active",
  },
  {
    id: "admin_011",
    email: "lisa.martinez@halogate.io",
    firstName: "Lisa",
    lastName: "Martinez",
    role: "readonly",
    isActive: true,
    lastLoginAt: randomDate(3, 0),
    createdById: null,
    department: "sales",
    title: "SDR",
    startDate: new Date("2024-09-01"),
    reportingTo: "jennifer.wright@halogate.io",
    skills: ["Lead Generation", "Cold Outreach", "LinkedIn", "HubSpot", "Qualification"],
    workloadCurrent: 68,
    status: "active",
  },
  // Compliance
  {
    id: "admin_012",
    email: "amanda.lee@halogate.io",
    firstName: "Amanda",
    lastName: "Lee",
    role: "operator",
    isActive: true,
    lastLoginAt: randomDate(1, 0),
    createdById: null,
    department: "compliance",
    title: "Head of Compliance",
    startDate: new Date("2023-05-01"),
    reportingTo: "alex.chen@halogate.io",
    skills: [
      "GDPR",
      "CCPA",
      "SOC 2",
      "ISO 27001",
      "MiCA",
      "GENIUS Act",
      "Risk Assessment",
      "Team Leadership",
    ],
    workloadCurrent: 80,
    status: "active",
  },
  {
    id: "admin_013",
    email: "kevin.brown@halogate.io",
    firstName: "Kevin",
    lastName: "Brown",
    role: "operator",
    isActive: true,
    lastLoginAt: randomDate(2, 0),
    createdById: null,
    department: "compliance",
    title: "Compliance Specialist",
    startDate: new Date("2024-06-01"),
    reportingTo: "amanda.lee@halogate.io",
    skills: ["GDPR", "CCPA", "Audit Prep", "Documentation", "Training Development"],
    workloadCurrent: 70,
    status: "active",
  },
  // Operations
  {
    id: "admin_014",
    email: "rachel.green@halogate.io",
    firstName: "Rachel",
    lastName: "Green",
    role: "operator",
    isActive: true,
    lastLoginAt: randomDate(2, 0),
    createdById: null,
    department: "operations",
    title: "Operations Manager",
    startDate: new Date("2023-11-01"),
    reportingTo: "alex.chen@halogate.io",
    skills: ["Process Optimization", "Vendor Management", "HR", "Contracts", "Financial Ops"],
    workloadCurrent: 73,
    status: "active",
  },
  {
    id: "admin_015",
    email: "thomas.clark@halogate.io",
    firstName: "Thomas",
    lastName: "Clark",
    role: "readonly",
    isActive: false,
    lastLoginAt: new Date("2025-08-30"),
    createdById: null,
    department: "operations",
    title: "Finance Associate",
    startDate: new Date("2024-01-15"),
    reportingTo: "rachel.green@halogate.io",
    skills: ["Financial Reporting", "Budgeting", "Invoicing", "Vendor Payments"],
    workloadCurrent: 0,
    status: "offboarded",
  },
];

// ============================================
// CLIENT COMMUNICATIONS DATA (80 records)
// Simulated as extended ticket/interaction metadata
// ============================================

interface ClientCommunication {
  id: string;
  orgId: string;
  type: "email" | "call" | "meeting" | "ticket" | "chat";
  subject: string;
  summary: string;
  outcome: string;
  sentiment: "positive" | "neutral" | "negative";
  followUpRequired: boolean;
  staffId: string;
  communicationDate: Date;
  nextAction: string | null;
  nextActionDate: Date | null;
  durationMinutes: number;
}

const COMMUNICATION_TYPES = ["email", "call", "meeting", "ticket", "chat"] as const;
const SENTIMENTS = ["positive", "neutral", "negative"] as const;

const COMMUNICATION_TEMPLATES = {
  email: [
    {
      subject: "MiCA Compliance Roadmap Follow-up",
      outcome: "Client confirmed implementation timeline",
    },
    { subject: "Monthly Health Check Summary", outcome: "Sent compliance metrics report" },
    {
      subject: "New Feature Announcement - AI Policy Generation",
      outcome: "Client interested in demo",
    },
    { subject: "GENIUS Act Readiness Assessment Results", outcome: "Scheduled follow-up call" },
    {
      subject: "Training Module Completion Reminder",
      outcome: "Client will complete by end of week",
    },
    { subject: "QBR Scheduling Request", outcome: "QBR scheduled for next quarter" },
    { subject: "Invoice Clarification Response", outcome: "Billing issue resolved" },
    { subject: "Integration Support Documentation", outcome: "Sent API documentation" },
  ],
  call: [
    { subject: "Quarterly Check-in Call", outcome: "Identified upsell opportunity" },
    { subject: "Onboarding Kickoff Call", outcome: "Confirmed implementation plan" },
    { subject: "Technical Support Troubleshooting", outcome: "Issue resolved on call" },
    { subject: "Contract Renewal Discussion", outcome: "Client confirmed renewal" },
    { subject: "Feature Request Discussion", outcome: "Escalated to product team" },
    { subject: "Compliance Strategy Session", outcome: "Aligned on Q1 priorities" },
    { subject: "Executive Sponsor Introduction", outcome: "Built C-suite relationship" },
    { subject: "Risk Assessment Review", outcome: "Client approved recommendations" },
  ],
  meeting: [
    { subject: "QBR Presentation", outcome: "Positive reception, expansion discussed" },
    { subject: "Product Roadmap Review", outcome: "Client feedback incorporated" },
    { subject: "Security Assessment Walkthrough", outcome: "Passed all security requirements" },
    { subject: "Implementation Planning Workshop", outcome: "Defined 90-day rollout plan" },
    {
      subject: "Training Session - DSAR Processing",
      outcome: "Team trained, certification issued",
    },
    { subject: "Executive Business Review", outcome: "Renewed for 3 years" },
    { subject: "Integration Architecture Review", outcome: "Approved technical design" },
    { subject: "Compliance Audit Preparation", outcome: "Ready for external audit" },
  ],
  ticket: [
    { subject: "API Rate Limiting Issue", outcome: "Configuration adjusted" },
    { subject: "Dashboard Loading Slow", outcome: "Performance optimized" },
    { subject: "SSO Integration Not Working", outcome: "Fixed Okta configuration" },
    { subject: "Report Export Failing", outcome: "Bug fixed in next release" },
    { subject: "User Permission Issue", outcome: "Roles reconfigured" },
    { subject: "Data Import Error", outcome: "Provided correct format" },
    { subject: "Training Module Access Problem", outcome: "License activated" },
    { subject: "Webhook Not Firing", outcome: "Endpoint verified and fixed" },
  ],
  chat: [
    { subject: "Quick Question - Policy Templates", outcome: "Pointed to documentation" },
    { subject: "Feature Availability Check", outcome: "Confirmed feature access" },
    { subject: "Billing Question", outcome: "Redirected to billing team" },
    { subject: "Demo Request", outcome: "Scheduled demo call" },
    { subject: "Training Schedule Query", outcome: "Sent training calendar" },
    { subject: "Integration Status Check", outcome: "Provided status update" },
    { subject: "Compliance Question", outcome: "Answered with references" },
    { subject: "Account Access Issue", outcome: "Password reset initiated" },
  ],
};

const NEXT_ACTIONS = [
  "Schedule follow-up call",
  "Send documentation",
  "Escalate to engineering",
  "Prepare proposal",
  "Update account notes",
  "Schedule QBR",
  "Create support ticket",
  "Send invoice",
  "Prepare training materials",
  "Schedule product demo",
  null, // No follow-up needed
];

function generateClientCommunications(
  count: number,
  orgIds: string[],
  staffIds: string[],
): ClientCommunication[] {
  const communications: ClientCommunication[] = [];

  for (let i = 0; i < count; i++) {
    const type = pickRandom(COMMUNICATION_TYPES);
    const template = pickRandom(COMMUNICATION_TEMPLATES[type]);
    const sentiment = pickRandom(SENTIMENTS);
    const followUpRequired = Math.random() > 0.4;
    const communicationDate = randomDate(60, 1);
    const nextAction = followUpRequired ? pickRandom(NEXT_ACTIONS.filter((a) => a !== null)) : null;

    communications.push({
      id: `comm_${nanoid(12)}`,
      orgId: pickRandom(orgIds),
      type,
      subject: template.subject,
      summary: `${type.charAt(0).toUpperCase() + type.slice(1)} communication regarding ${template.subject.toLowerCase()}. ${template.outcome}.`,
      outcome: template.outcome,
      sentiment,
      followUpRequired,
      staffId: pickRandom(staffIds),
      communicationDate,
      nextAction,
      nextActionDate: nextAction
        ? new Date(communicationDate.getTime() + randomInt(1, 14) * 24 * 60 * 60 * 1000)
        : null,
      durationMinutes:
        type === "meeting"
          ? randomInt(30, 90)
          : type === "call"
            ? randomInt(15, 45)
            : randomInt(5, 20),
    });
  }

  return communications;
}

// ============================================
// QBR (QUARTERLY BUSINESS REVIEW) RECORDS (20 records)
// Using qbrSessions table for partner QBRs + extension pattern
// ============================================

interface QbrRecord {
  id: string;
  orgId: string;
  orgName: string;
  quarter: string;
  reviewDate: Date;
  attendees: string[];
  healthScore: number;
  adoptionScore: number;
  satisfactionScore: number;
  keyWins: string[];
  areasForImprovement: string[];
  actionItems: string[];
  status: "scheduled" | "completed" | "rescheduled";
  assignedCsm: string;
  notes: string;
}

const ORG_NAMES = [
  "CryptoVault Exchange",
  "DeFi Nexus Protocol",
  "StableCoin Labs",
  "Fortress Custody",
  "ChainLink Bridge",
  "PayCrypto Solutions",
  "GlobalCoin Exchange",
  "Glacier Custody",
  "Validator Network",
  "RealWorld Assets",
  "BitSecure Exchange",
  "USD Digital Reserve",
];

const QBR_KEY_WINS = [
  "Achieved SOC 2 Type II certification",
  "Reduced DSAR response time by 50%",
  "Successfully onboarded 500+ employees to training",
  "Passed external compliance audit with zero findings",
  "Implemented MiCA readiness controls ahead of deadline",
  "Completed data inventory for all 15 systems",
  "Automated 80% of policy attestations",
  "Achieved 100% training completion rate",
  "Successfully processed 200+ DSARs",
  "Reduced vendor risk assessment time by 60%",
  "Integrated with 5 new data sources",
  "Achieved GENIUS Act Phase 1 compliance",
];

const QBR_IMPROVEMENTS = [
  "Need to improve DSAR response SLA compliance",
  "Training completion rates below target",
  "Integration with legacy systems pending",
  "Vendor risk assessments backlog",
  "Documentation for new controls incomplete",
  "Cross-border transfer mechanisms need review",
  "Incident response playbook needs updating",
  "Data retention policy enforcement gaps",
  "User adoption of new features below target",
  "Executive sponsor engagement low",
];

const QBR_ACTION_ITEMS = [
  "Schedule training for new compliance features",
  "Complete vendor risk assessment backlog by EOQ",
  "Implement automated DSAR routing",
  "Update data processing agreements",
  "Conduct tabletop exercise for incident response",
  "Review and update retention policies",
  "Deploy integration connectors for remaining systems",
  "Schedule executive sponsor briefing",
  "Prepare for SOC 2 Type II renewal audit",
  "Complete MiCA gap assessment",
];

function generateQbrRecords(count: number): QbrRecord[] {
  const records: QbrRecord[] = [];
  const csms = STAFF_MEMBERS.filter(
    (s) => s.department === "customer_success" && s.status === "active",
  );

  for (let i = 0; i < count; i++) {
    const reviewDate = randomDate(180, 0);
    const status =
      reviewDate < new Date() ? (Math.random() > 0.1 ? "completed" : "rescheduled") : "scheduled";
    const orgName = pickRandom(ORG_NAMES);

    records.push({
      id: `qbr_${nanoid(12)}`,
      orgId: `org_${nanoid(8)}`,
      orgName,
      quarter: generateQuarter(reviewDate),
      reviewDate,
      attendees: [
        `${orgName} - Compliance Officer`,
        `${orgName} - CTO`,
        pickRandom(csms).firstName + " " + pickRandom(csms).lastName,
        "Priya Patel (Head of CS)",
      ],
      healthScore: randomInt(65, 98),
      adoptionScore: randomInt(55, 95),
      satisfactionScore: randomInt(70, 100),
      keyWins: [
        pickRandom(QBR_KEY_WINS),
        pickRandom(QBR_KEY_WINS),
        pickRandom(QBR_KEY_WINS),
      ].filter((v, i, a) => a.indexOf(v) === i),
      areasForImprovement: [pickRandom(QBR_IMPROVEMENTS), pickRandom(QBR_IMPROVEMENTS)].filter(
        (v, i, a) => a.indexOf(v) === i,
      ),
      actionItems: [
        pickRandom(QBR_ACTION_ITEMS),
        pickRandom(QBR_ACTION_ITEMS),
        pickRandom(QBR_ACTION_ITEMS),
      ].filter((v, i, a) => a.indexOf(v) === i),
      status,
      assignedCsm: pickRandom(csms).email,
      notes:
        status === "completed"
          ? `QBR completed successfully. Client expressed ${pickRandom(["strong satisfaction", "general satisfaction", "some concerns addressed"])} with progress.`
          : status === "rescheduled"
            ? "Rescheduled due to client scheduling conflict"
            : "",
    });
  }

  return records;
}

// ============================================
// CUSTOMER SATISFACTION SURVEYS (50 records)
// ============================================

interface SatisfactionSurvey {
  id: string;
  orgId: string;
  surveyType: "nps" | "csat" | "ces";
  score: number;
  feedbackText: string;
  submittedAt: Date;
  respondentRole: string;
  respondentEmail: string;
  followUpStatus: "none" | "contacted" | "resolved";
  triggerEvent: string;
}

const SURVEY_TYPES = ["nps", "csat", "ces"] as const;
const RESPONDENT_ROLES = [
  "Compliance Officer",
  "DPO",
  "Privacy Manager",
  "Security Architect",
  "Admin",
  "Executive Sponsor",
  "IT Director",
  "Legal Counsel",
];

const NPS_FEEDBACK: Record<"promoter" | "passive" | "detractor", string[]> = {
  promoter: [
    "Halogate has transformed our compliance program. Highly recommend!",
    "The AI features save us hours every week. Best investment we've made.",
    "Outstanding support team. They go above and beyond.",
    "Made SOC 2 audit prep a breeze. Excellent platform.",
    "The MiCA readiness tools are exactly what we needed.",
    "Love the automation capabilities. Game changer for our team.",
  ],
  passive: [
    "Good platform overall. Some features could be more intuitive.",
    "Solid compliance tooling. Wish the reporting was more flexible.",
    "Generally satisfied. Onboarding took longer than expected.",
    "Useful for our needs. Pricing is on the higher end.",
  ],
  detractor: [
    "Integration issues have been frustrating. Need better support.",
    "UI can be confusing. Training curve is steep.",
    "Had some data sync issues that impacted our audit.",
  ],
};

const CSAT_FEEDBACK: Record<"satisfied" | "neutral" | "unsatisfied", string[]> = {
  satisfied: [
    "Support resolved my issue quickly and professionally.",
    "Training session was excellent. Team is now confident users.",
    "QBR was very helpful in planning our roadmap.",
    "Implementation went smoothly thanks to the onboarding team.",
  ],
  neutral: [
    "Issue was resolved but took longer than expected.",
    "Feature works but could use some improvements.",
    "Documentation was helpful but had some gaps.",
  ],
  unsatisfied: [
    "Response time was too slow for a critical issue.",
    "Feature didn't work as advertised.",
  ],
};

const CES_FEEDBACK: Record<"easy" | "moderate" | "difficult", string[]> = {
  easy: [
    "Very easy to find what I needed.",
    "Self-service options worked great.",
    "Documentation was clear and helpful.",
  ],
  moderate: [
    "Required some support but got there eventually.",
    "Process was straightforward once I understood the flow.",
  ],
  difficult: ["Had to contact support multiple times.", "Process was more complex than expected."],
};

const TRIGGER_EVENTS = [
  "post_ticket_resolution",
  "post_onboarding",
  "post_qbr",
  "post_training",
  "quarterly_pulse",
  "post_feature_launch",
  "contract_renewal",
  "post_integration",
];

function generateSatisfactionSurveys(count: number, orgIds: string[]): SatisfactionSurvey[] {
  const surveys: SatisfactionSurvey[] = [];

  for (let i = 0; i < count; i++) {
    const surveyType = pickRandom(SURVEY_TYPES);
    let score: number;
    let feedbackText: string;

    if (surveyType === "nps") {
      // NPS: 0-10, where 9-10 = promoter, 7-8 = passive, 0-6 = detractor
      score = randomInt(0, 10);
      const category = score >= 9 ? "promoter" : score >= 7 ? "passive" : "detractor";
      feedbackText = pickRandom(NPS_FEEDBACK[category]);
    } else if (surveyType === "csat") {
      // CSAT: 1-5
      score = randomInt(1, 5);
      const category = score >= 4 ? "satisfied" : score === 3 ? "neutral" : "unsatisfied";
      feedbackText = pickRandom(CSAT_FEEDBACK[category]);
    } else {
      // CES: 1-7 (lower is easier)
      score = randomInt(1, 7);
      const category = score <= 2 ? "easy" : score <= 4 ? "moderate" : "difficult";
      feedbackText = pickRandom(CES_FEEDBACK[category]);
    }

    const submittedAt = randomDate(90, 1);
    const needsFollowUp =
      (surveyType === "nps" && score <= 6) ||
      (surveyType === "csat" && score <= 2) ||
      (surveyType === "ces" && score >= 5);

    let followUpStatus: "none" | "contacted" | "resolved" = "none";
    if (needsFollowUp) {
      followUpStatus =
        Math.random() > 0.3 ? (Math.random() > 0.4 ? "resolved" : "contacted") : "none";
    }

    surveys.push({
      id: `survey_${nanoid(12)}`,
      orgId: pickRandom(orgIds),
      surveyType,
      score,
      feedbackText,
      submittedAt,
      respondentRole: pickRandom(RESPONDENT_ROLES),
      respondentEmail: `${pickRandom(["john", "jane", "mike", "sarah", "david", "lisa"])}.${pickRandom(["smith", "jones", "brown", "wilson", "taylor"])}@example.com`,
      followUpStatus,
      triggerEvent: pickRandom(TRIGGER_EVENTS),
    });
  }

  return surveys;
}

// ============================================
// PORTAL ANALYTICS EVENTS (200 records)
// ============================================

interface AnalyticsEvent {
  id: string;
  timestamp: Date;
  orgId: string;
  userId: string;
  eventType: "page_view" | "feature_use" | "export" | "report_generation";
  pagePath: string | null;
  featureName: string | null;
  sessionId: string;
  durationSeconds: number;
  metadata: Record<string, unknown>;
}

const EVENT_TYPES = ["page_view", "feature_use", "export", "report_generation"] as const;

const PAGE_PATHS = [
  "/dashboard",
  "/compliance/controls",
  "/policies",
  "/dsars",
  "/vendors",
  "/training",
  "/reports",
  "/settings",
  "/audit-center",
  "/data-inventory",
  "/incidents",
  "/integrations",
  "/blockchain-hub",
  "/genius-act",
  "/mica-compliance",
  "/qbr-reports",
  "/analytics",
];

const FEATURE_NAMES = [
  "AI Policy Generation",
  "DSAR Automation",
  "Vendor Risk Assessment",
  "Compliance Score Widget",
  "Training Assignment",
  "Report Builder",
  "Data Flow Mapping",
  "Control Assessment",
  "Incident Response",
  "Blockchain Analytics",
  "Integration Connector",
  "Audit Evidence Export",
  "Smart Recommendations",
  "Regulatory Alerts",
  "Policy Comparison",
];

const EXPORT_TYPES = [
  "compliance_report_pdf",
  "audit_evidence_zip",
  "dsar_export_csv",
  "vendor_assessment_pdf",
  "policy_document_docx",
  "training_records_xlsx",
  "control_matrix_xlsx",
  "incident_report_pdf",
  "data_inventory_csv",
];

const REPORT_TYPES = [
  "executive_summary",
  "compliance_dashboard",
  "dsar_metrics",
  "vendor_risk_summary",
  "training_completion",
  "audit_readiness",
  "control_effectiveness",
  "incident_trend",
  "blockchain_activity",
];

function generateAnalyticsEvents(
  count: number,
  orgIds: string[],
  userIds: string[],
): AnalyticsEvent[] {
  const events: AnalyticsEvent[] = [];
  const sessions: Map<string, string> = new Map(); // orgId -> sessionId

  for (let i = 0; i < count; i++) {
    const orgId = pickRandom(orgIds);
    const eventType = pickRandom(EVENT_TYPES);
    const timestamp = randomDate(30, 0);

    // Generate or reuse session ID (sessions last ~30 mins)
    let sessionId = sessions.get(orgId);
    if (!sessionId || Math.random() > 0.7) {
      sessionId = `session_${nanoid(16)}`;
      sessions.set(orgId, sessionId);
    }

    let pagePath: string | null = null;
    let featureName: string | null = null;
    let metadata: Record<string, unknown> = {};

    switch (eventType) {
      case "page_view":
        pagePath = pickRandom(PAGE_PATHS);
        metadata = { referrer: Math.random() > 0.5 ? pickRandom(PAGE_PATHS) : null };
        break;
      case "feature_use":
        featureName = pickRandom(FEATURE_NAMES);
        pagePath = pickRandom(PAGE_PATHS);
        metadata = { completed: Math.random() > 0.2 };
        break;
      case "export":
        featureName = pickRandom(EXPORT_TYPES);
        metadata = { format: featureName.split("_").pop(), fileSize: randomInt(100, 50000) };
        break;
      case "report_generation":
        featureName = pickRandom(REPORT_TYPES);
        metadata = { scheduled: Math.random() > 0.7, recipients: randomInt(1, 5) };
        break;
    }

    events.push({
      id: `event_${nanoid(16)}`,
      timestamp,
      orgId,
      userId: pickRandom(userIds),
      eventType,
      pagePath,
      featureName,
      sessionId,
      durationSeconds: randomInt(5, 300),
      metadata,
    });
  }

  return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

// ============================================
// MAIN SEED FUNCTION
// ============================================

export async function seedHalogateAdminStaff() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🏢 HALOGATE ADMIN PORTAL SEED - PART 4: STAFF & COMMUNICATIONS");
  logger.info("═══════════════════════════════════════════════════════════════");

  try {
    // 0. Seed corresponding records in users table (fundamental for FKs)
    logger.info("\n👤 Seeding corresponding User accounts...");
    const userRecords = STAFF_MEMBERS.map((staff) => ({
      id: staff.id,
      email: staff.email,
      firstName: staff.firstName,
      lastName: staff.lastName,
      role: "halogate_admin" as any, // Use platform role for admin users
      orgProfileId: HALOGATE_ORG_ID,
      status: "active" as any,
    }));

    await db
      .insert(users)
      .values(userRecords)
      .onConflictDoUpdate({
        target: [users.id],
        set: {
          email: sql`EXCLUDED.email`,
          firstName: sql`EXCLUDED.first_name`,
          lastName: sql`EXCLUDED.last_name`,
          role: sql`EXCLUDED.role`,
          orgProfileId: sql`EXCLUDED.org_profile_id`,
          status: sql`EXCLUDED.status`,
        },
      });
    logger.info(`  ✅ Synchronized/Seeded ${userRecords.length} user account records`);

    // 1. Seed Platform Staff (15 records)
    logger.info("\n📋 Seeding Platform Staff (15 records)...");

    const staffRecords = STAFF_MEMBERS.map((staff) => ({
      id: staff.id,
      email: staff.email,
      firstName: staff.firstName,
      lastName: staff.lastName,
      role: staff.role as any,
      isActive: staff.isActive,
      lastLoginAt: staff.lastLoginAt,
      createdById: staff.createdById,
    }));

    await db.insert(platformStaff).values(staffRecords).onConflictDoNothing();
    logger.info(`  ✅ Seeded ${staffRecords.length} platform staff members`);

    // Log extended staff metadata for future table
    logger.info("  📊 Staff by Department:");
    const deptCounts = STAFF_MEMBERS.reduce(
      (acc, s) => {
        acc[s.department] = (acc[s.department] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    Object.entries(deptCounts).forEach(([dept, count]) => {
      logger.info(`      - ${dept}: ${count} staff`);
    });

    // Get org IDs from existing orgProfiles for realistic foreign keys
    const existingOrgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(30);
    const orgIds =
      existingOrgs.length > 0
        ? existingOrgs.map((o) => o.id)
        : Array.from({ length: 30 }, (_, i) => `org_sample_${i + 1}`);

    // Get user IDs from existing users for realistic foreign keys
    const existingUsers = await db.select({ id: users.id }).from(users).limit(50);
    const userIds =
      existingUsers.length > 0
        ? existingUsers.map((u) => u.id)
        : Array.from({ length: 50 }, (_, i) => `user_sample_${i + 1}`);

    const staffIds = STAFF_MEMBERS.filter((s) => s.status === "active").map((s) => s.email);

    // 2. Generate Client Communications (80 records) - Log only, table TBD
    logger.info("\n📧 Generating Client Communications (80 records)...");
    const communications = generateClientCommunications(80, orgIds, staffIds);
    logger.info(`  ℹ️  Generated ${communications.length} communication records`);
    logger.info("  📊 Communications by Type:");
    const commTypeCounts = communications.reduce(
      (acc, c) => {
        acc[c.type] = (acc[c.type] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    Object.entries(commTypeCounts).forEach(([type, count]) => {
      logger.info(`      - ${type}: ${count} records`);
    });
    logger.info("  📊 Communications by Sentiment:");
    const sentimentCounts = communications.reduce(
      (acc, c) => {
        acc[c.sentiment] = (acc[c.sentiment] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    Object.entries(sentimentCounts).forEach(([sentiment, count]) => {
      logger.info(`      - ${sentiment}: ${count} records`);
    });
    logger.info("  ⚠️  Note: client_communications table not yet in schema");
    logger.info("      Data generated and ready for insertion when table is created");

    // 3. Generate QBR Records (20 records)
    logger.info("\n📊 Generating QBR Records (20 records)...");
    const qbrRecords = generateQbrRecords(20);
    logger.info(`  ℹ️  Generated ${qbrRecords.length} QBR records`);
    logger.info("  📊 QBRs by Status:");
    const qbrStatusCounts = qbrRecords.reduce(
      (acc, q) => {
        acc[q.status] = (acc[q.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    Object.entries(qbrStatusCounts).forEach(([status, count]) => {
      logger.info(`      - ${status}: ${count} records`);
    });
    logger.info("  📊 QBRs by Quarter:");
    const quarterCounts = qbrRecords.reduce(
      (acc, q) => {
        acc[q.quarter] = (acc[q.quarter] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    Object.entries(quarterCounts)
      .sort()
      .forEach(([quarter, count]) => {
        logger.info(`      - ${quarter}: ${count} records`);
      });
    logger.info("  ⚠️  Note: org-level QBR table uses qbrSessions (partner-focused)");
    logger.info("      Consider extending schema for client QBRs");

    // 4. Generate Customer Satisfaction Surveys (50 records)
    logger.info("\n⭐ Generating Customer Satisfaction Surveys (50 records)...");
    const surveys = generateSatisfactionSurveys(50, orgIds);
    logger.info(`  ℹ️  Generated ${surveys.length} survey responses`);
    logger.info("  📊 Surveys by Type:");
    const surveyTypeCounts = surveys.reduce(
      (acc, s) => {
        acc[s.surveyType] = (acc[s.surveyType] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    Object.entries(surveyTypeCounts).forEach(([type, count]) => {
      logger.info(`      - ${type.toUpperCase()}: ${count} responses`);
    });

    // Calculate NPS score
    const npsResponses = surveys.filter((s) => s.surveyType === "nps");
    const promoters = npsResponses.filter((s) => s.score >= 9).length;
    const detractors = npsResponses.filter((s) => s.score <= 6).length;
    const npsScore =
      npsResponses.length > 0
        ? Math.round(((promoters - detractors) / npsResponses.length) * 100)
        : 0;
    logger.info(`  📊 NPS Score: ${npsScore} (${promoters} promoters, ${detractors} detractors)`);

    // Calculate CSAT average
    const csatResponses = surveys.filter((s) => s.surveyType === "csat");
    const csatAvg =
      csatResponses.length > 0
        ? (csatResponses.reduce((sum, s) => sum + s.score, 0) / csatResponses.length).toFixed(2)
        : 0;
    logger.info(`  📊 CSAT Average: ${csatAvg}/5`);

    logger.info("  📊 Follow-up Status:");
    const followUpCounts = surveys.reduce(
      (acc, s) => {
        acc[s.followUpStatus] = (acc[s.followUpStatus] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    Object.entries(followUpCounts).forEach(([status, count]) => {
      logger.info(`      - ${status}: ${count} records`);
    });
    logger.info("  ⚠️  Note: satisfaction_surveys table not yet in schema");
    logger.info("      Consider creating dedicated survey response table");

    // 5. Generate Portal Analytics Events (200 records)
    logger.info("\n📈 Generating Portal Analytics Events (200 records)...");
    const analyticsEvents = generateAnalyticsEvents(200, orgIds, userIds);
    logger.info(`  ℹ️  Generated ${analyticsEvents.length} analytics events (past 30 days)`);
    logger.info("  📊 Events by Type:");
    const eventTypeCounts = analyticsEvents.reduce(
      (acc, e) => {
        acc[e.eventType] = (acc[e.eventType] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    Object.entries(eventTypeCounts).forEach(([type, count]) => {
      logger.info(`      - ${type}: ${count} events`);
    });

    // Top pages
    const pageViews = analyticsEvents.filter((e) => e.eventType === "page_view");
    const topPages = pageViews.reduce(
      (acc, e) => {
        if (e.pagePath) {
          acc[e.pagePath] = (acc[e.pagePath] || 0) + 1;
        }
        return acc;
      },
      {} as Record<string, number>,
    );
    const sortedPages = Object.entries(topPages)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    logger.info("  📊 Top 5 Pages:");
    sortedPages.forEach(([page, views]) => {
      logger.info(`      - ${page}: ${views} views`);
    });

    // Unique sessions
    const uniqueSessions = new Set(analyticsEvents.map((e) => e.sessionId)).size;
    logger.info(`  📊 Unique Sessions: ${uniqueSessions}`);
    logger.info("  ⚠️  Note: analytics_events table not yet in schema");
    logger.info("      Consider creating dedicated analytics table");

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ HALOGATE ADMIN STAFF & COMMUNICATIONS SEED COMPLETE");
    logger.info("═══════════════════════════════════════════════════════════════");
    logger.info("  📋 Platform Staff: 15 records inserted");
    logger.info("  📧 Client Communications: 80 records generated (table TBD)");
    logger.info("  📊 QBR Records: 20 records generated (partner table exists)");
    logger.info("  ⭐ Satisfaction Surveys: 50 records generated (table TBD)");
    logger.info("  📈 Analytics Events: 200 records generated (table TBD)");
    logger.info("═══════════════════════════════════════════════════════════════\n");

    // Return generated data for potential use by callers
    return {
      staffMembers: STAFF_MEMBERS,
      communications,
      qbrRecords,
      surveys,
      analyticsEvents,
    };
  } catch (error) {
    logger.error("\n❌ HALOGATE ADMIN STAFF SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}

// Export data generators for reuse
export {
  STAFF_MEMBERS,
  generateClientCommunications,
  generateQbrRecords,
  generateSatisfactionSurveys,
  generateAnalyticsEvents,
};
