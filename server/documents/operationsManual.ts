/**
 * Halogate Operations Manual Service
 * 
 * Interactive operations runbook for lean privacy compliance teams.
 * Supports multi-user checklist tracking, on-call rotation, and handoff management.
 * 
 * "We are not firefighters; we are compliance guardians. 
 *  Our job is to prevent privacy incidents, not just respond to them."
 */

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "lead" | "engineer" | "analyst";
  avatarInitials: string;
}

export interface RotationAssignment {
  weekStart: string; // ISO date
  weekEnd: string;
  primary: TeamMember;
  secondary: TeamMember;
  off: TeamMember;
}

export interface ChecklistItem {
  id: string;
  label: string;
  description: string;
  category: "morning_pulse" | "midday_drift" | "end_of_day" | "day1_launch" | "weekly_audit";
  completedBy: string | null; // user email
  completedAt: string | null; // ISO timestamp
  requiredRole: "any" | "primary" | "secondary" | "lead";
}

export interface DailyChecklist {
  date: string; // YYYY-MM-DD
  items: ChecklistItem[];
  handoffMessage: string | null;
  handoffPostedBy: string | null;
  handoffPostedAt: string | null;
  systemStatus: "green" | "yellow" | "red";
  knownIssues: string[];
}

export interface WeeklyAuditReport {
  weekOf: string;
  alertsTotal: number;
  alertsActionable: number;
  alertsNoise: number;
  playbookAdherence: number; // percentage
  teamMorale: "good" | "fair" | "burnout_risk";
  notesFromChair: string;
  completedBy: string | null;
  completedAt: string | null;
}

export interface FireDrillResult {
  id: string;
  scenarioName: string;
  conductedAt: string;
  conductedBy: string;
  participants: string[];
  passed: boolean;
  notes: string;
  improvementsIdentified: string[];
}

// ==================== TEAM ROSTER ====================

const HALOGATE_TEAM: TeamMember[] = [
  { id: "tm-1", name: "Alex Chen", email: "alex.chen@halogate.io", role: "lead", avatarInitials: "AC" },
  { id: "tm-2", name: "Jordan Rivera", email: "jordan.rivera@halogate.io", role: "engineer", avatarInitials: "JR" },
  { id: "tm-3", name: "Sam Patel", email: "sam.patel@halogate.io", role: "analyst", avatarInitials: "SP" },
];

// ==================== CHECKLIST TEMPLATES ====================

const MORNING_PULSE_ITEMS: Omit<ChecklistItem, "completedBy" | "completedAt">[] = [
  {
    id: "mp-1",
    label: "Tenant Health Dashboard Review",
    description: "Open Tenant Health page. Any critical/warning status tenants? Check error rates >5% or latency >500ms. Apply throttle if needed for noisy neighbors.",
    category: "morning_pulse",
    requiredRole: "primary",
  },
  {
    id: "mp-2", 
    label: "DSAR Queue Status",
    description: "Check DSAR Automation page. Any requests within 72 hours of deadline? Escalate overdue requests immediately. GDPR: 30 days, CCPA: 45 days.",
    category: "morning_pulse",
    requiredRole: "primary",
  },
  {
    id: "mp-3",
    label: "Breach Response Check",
    description: "Review Privacy Incidents dashboard. Any unacknowledged breaches? Verify 72-hour notification window compliance for active incidents.",
    category: "morning_pulse",
    requiredRole: "primary",
  },
  {
    id: "mp-4",
    label: "New Client Provisioning",
    description: "Check Client Onboarding queue. Any pending direct sales or partner-referred clients? Verify access provisioning status for new accounts.",
    category: "morning_pulse",
    requiredRole: "primary",
  },
  {
    id: "mp-5",
    label: "Partner Deal Review",
    description: "Review Partner Deals in pipeline. Any deals pending approval >48 hours? Check for stalled provisioning or missing documentation.",
    category: "morning_pulse",
    requiredRole: "any",
  },
  {
    id: "mp-6",
    label: "Regulatory Intelligence Feed",
    description: "Check Regulatory Updates dashboard. Any new regulations or enforcement actions affecting active clients? Flag relevant customers.",
    category: "morning_pulse",
    requiredRole: "any",
  },
];

const MIDDAY_DRIFT_ITEMS: Omit<ChecklistItem, "completedBy" | "completedAt">[] = [
  {
    id: "md-1",
    label: "Consent Analytics Review",
    description: "Check Cookie Consent and Privacy Portal analytics. Any unusual opt-out rate spikes (>15% from baseline)? May indicate news events or UX issues.",
    category: "midday_drift",
    requiredRole: "secondary",
  },
  {
    id: "md-2",
    label: "Integration Health Check",
    description: "Review Integration Hub connectors. Any failed syncs or webhook delivery issues? Check circuit breaker status for external API dependencies.",
    category: "midday_drift",
    requiredRole: "secondary",
  },
  {
    id: "md-3",
    label: "Third-Party Risk Monitoring",
    description: "Check TPRM dashboard for vendor risk score changes. Any vendors with new high-risk findings needing review?",
    category: "midday_drift",
    requiredRole: "secondary",
  },
  {
    id: "md-4",
    label: "AI Agent Activity Review",
    description: "Review autonomous agent logs (Breach Sentinel, Control Drift Monitor). Verify automated actions are within expected parameters.",
    category: "midday_drift",
    requiredRole: "secondary",
  },
];

const END_OF_DAY_ITEMS: Omit<ChecklistItem, "completedBy" | "completedAt">[] = [
  {
    id: "eod-1",
    label: "DSAR Deadline Handoff",
    description: "Document any DSAR requests with deadlines in next 48 hours. Ensure overnight coverage knows priority cases.",
    category: "end_of_day",
    requiredRole: "primary",
  },
  {
    id: "eod-2",
    label: "Active Incident Status",
    description: "Update status on any active privacy incidents or breaches. Document current state for next shift.",
    category: "end_of_day",
    requiredRole: "any",
  },
  {
    id: "eod-3",
    label: "Partner/Client Escalations",
    description: "Review any pending partner or direct client escalations. Document status and next actions needed.",
    category: "end_of_day",
    requiredRole: "any",
  },
  {
    id: "eod-4",
    label: "Compliance Deadline Review",
    description: "Check upcoming regulatory deadlines (next 7 days). Flag any client-specific deadlines requiring preparation.",
    category: "end_of_day",
    requiredRole: "any",
  },
  {
    id: "eod-5",
    label: "System Status Handoff",
    description: "Post end-of-day status summary. Include: tenant health, active incidents, pending escalations, and any known issues.",
    category: "end_of_day",
    requiredRole: "primary",
  },
];

const DAY1_LAUNCH_ITEMS: Omit<ChecklistItem, "completedBy" | "completedAt">[] = [
  {
    id: "d1-1",
    label: "Team Sync & Readiness",
    description: "Confirm all team members present. Verify rollback scripts. Check caffeine levels.",
    category: "day1_launch",
    requiredRole: "lead",
  },
  {
    id: "d1-2",
    label: "Ghost Tenant Test",
    description: "Login as test tenant. Create a policy. Generate a report. Delete test data. Verify full CRUD cycle.",
    category: "day1_launch",
    requiredRole: "any",
  },
  {
    id: "d1-3",
    label: "Privacy Program Generation Test",
    description: "Run automated privacy program generation for test org. Verify all artifacts created correctly.",
    category: "day1_launch",
    requiredRole: "any",
  },
  {
    id: "d1-4",
    label: "Noisy Neighbor Scan",
    description: "Check Top 5 Tenants board. Any tenant consuming >20% capacity? Apply throttle if needed.",
    category: "day1_launch",
    requiredRole: "lead",
  },
  {
    id: "d1-5",
    label: "Support Ticket Sampling",
    description: "Review first 5 support tickets. Categorize: Login issues (Crisis) vs. UI preferences (Noise).",
    category: "day1_launch",
    requiredRole: "any",
  },
  {
    id: "d1-6",
    label: "Sunset Audit",
    description: "Can this run unattended for 8 hours? DLQ empty? Disk <60%? All integrations green?",
    category: "day1_launch",
    requiredRole: "lead",
  },
];

const WEEKLY_AUDIT_ITEMS: Omit<ChecklistItem, "completedBy" | "completedAt">[] = [
  {
    id: "wa-1",
    label: "Alert Review & Noise Cleanup",
    description: "Pull weekly alert report. Calculate actionable vs noise ratio. Delete or tune noisy alerts.",
    category: "weekly_audit",
    requiredRole: "lead",
  },
  {
    id: "wa-2",
    label: "Playbook Adherence Check",
    description: "Did we complete Morning Pulse every day? Any missed days require discussion.",
    category: "weekly_audit",
    requiredRole: "any",
  },
  {
    id: "wa-3",
    label: "Slow Burn Assessment",
    description: "Ask each team member: How are you feeling this week? Adjust next sprint if burnout detected.",
    category: "weekly_audit",
    requiredRole: "lead",
  },
  {
    id: "wa-4",
    label: "Automation Improvement Ideas",
    description: "What manual task was most annoying this week? Can we automate it?",
    category: "weekly_audit",
    requiredRole: "any",
  },
  {
    id: "wa-5",
    label: "Documentation Update",
    description: "Any new procedures learned? Update runbooks. No tribal knowledge allowed.",
    category: "weekly_audit",
    requiredRole: "any",
  },
];

// ==================== SERVICE STATE ====================

class OperationsManualService {
  private dailyChecklists: Map<string, DailyChecklist> = new Map();
  private weeklyAudits: Map<string, WeeklyAuditReport> = new Map();
  private fireDrills: FireDrillResult[] = [];
  private handoffLog: { date: string; message: string; postedBy: string; postedAt: string }[] = [];

  // ==================== TEAM MANAGEMENT ====================

  getTeamRoster(): TeamMember[] {
    return HALOGATE_TEAM;
  }

  getCurrentRotation(): RotationAssignment {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    // Rotate based on week number
    const weekNumber = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000));
    const rotationIndex = weekNumber % 3;

    const rotations = [
      { primary: HALOGATE_TEAM[0], secondary: HALOGATE_TEAM[1], off: HALOGATE_TEAM[2] },
      { primary: HALOGATE_TEAM[1], secondary: HALOGATE_TEAM[2], off: HALOGATE_TEAM[0] },
      { primary: HALOGATE_TEAM[2], secondary: HALOGATE_TEAM[0], off: HALOGATE_TEAM[1] },
    ];

    return {
      weekStart: weekStart.toISOString().split("T")[0],
      weekEnd: weekEnd.toISOString().split("T")[0],
      ...rotations[rotationIndex],
    };
  }

  getRotationSchedule(weeks: number = 6): RotationAssignment[] {
    const schedule: RotationAssignment[] = [];
    const today = new Date();
    
    for (let w = 0; w < weeks; w++) {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay() + (w * 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);

      const weekNumber = Math.floor((weekStart.getTime() - new Date(weekStart.getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000));
      const rotationIndex = weekNumber % 3;

      const rotations = [
        { primary: HALOGATE_TEAM[0], secondary: HALOGATE_TEAM[1], off: HALOGATE_TEAM[2] },
        { primary: HALOGATE_TEAM[1], secondary: HALOGATE_TEAM[2], off: HALOGATE_TEAM[0] },
        { primary: HALOGATE_TEAM[2], secondary: HALOGATE_TEAM[0], off: HALOGATE_TEAM[1] },
      ];

      schedule.push({
        weekStart: weekStart.toISOString().split("T")[0],
        weekEnd: weekEnd.toISOString().split("T")[0],
        ...rotations[rotationIndex],
      });
    }

    return schedule;
  }

  // ==================== DAILY CHECKLISTS ====================

  getDailyChecklist(date: string): DailyChecklist {
    if (!this.dailyChecklists.has(date)) {
      // Create new checklist for the day
      const allItems = [
        ...MORNING_PULSE_ITEMS,
        ...MIDDAY_DRIFT_ITEMS,
        ...END_OF_DAY_ITEMS,
      ].map(item => ({
        ...item,
        completedBy: null,
        completedAt: null,
      }));

      this.dailyChecklists.set(date, {
        date,
        items: allItems,
        handoffMessage: null,
        handoffPostedBy: null,
        handoffPostedAt: null,
        systemStatus: "green",
        knownIssues: [],
      });
    }

    return this.dailyChecklists.get(date)!;
  }

  completeChecklistItem(date: string, itemId: string, userEmail: string): DailyChecklist {
    const checklist = this.getDailyChecklist(date);
    const item = checklist.items.find(i => i.id === itemId);
    
    if (item && !item.completedBy) {
      item.completedBy = userEmail;
      item.completedAt = new Date().toISOString();
    }

    return checklist;
  }

  uncompleteChecklistItem(date: string, itemId: string): DailyChecklist {
    const checklist = this.getDailyChecklist(date);
    const item = checklist.items.find(i => i.id === itemId);
    
    if (item) {
      item.completedBy = null;
      item.completedAt = null;
    }

    return checklist;
  }

  postHandoff(date: string, message: string, userEmail: string, systemStatus: "green" | "yellow" | "red", knownIssues: string[]): DailyChecklist {
    const checklist = this.getDailyChecklist(date);
    checklist.handoffMessage = message;
    checklist.handoffPostedBy = userEmail;
    checklist.handoffPostedAt = new Date().toISOString();
    checklist.systemStatus = systemStatus;
    checklist.knownIssues = knownIssues;

    this.handoffLog.push({
      date,
      message,
      postedBy: userEmail,
      postedAt: checklist.handoffPostedAt,
    });

    return checklist;
  }

  getHandoffHistory(limit: number = 7): { date: string; message: string; postedBy: string; postedAt: string }[] {
    return this.handoffLog.slice(-limit).reverse();
  }

  // ==================== DAY 1 LAUNCH CHECKLIST ====================

  getDay1Checklist(): ChecklistItem[] {
    return DAY1_LAUNCH_ITEMS.map(item => ({
      ...item,
      completedBy: null,
      completedAt: null,
    }));
  }

  // ==================== WEEKLY AUDIT ====================

  getWeeklyAuditTemplate(): WeeklyAuditReport {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekOf = weekStart.toISOString().split("T")[0];

    if (!this.weeklyAudits.has(weekOf)) {
      this.weeklyAudits.set(weekOf, {
        weekOf,
        alertsTotal: 0,
        alertsActionable: 0,
        alertsNoise: 0,
        playbookAdherence: 0,
        teamMorale: "good",
        notesFromChair: "",
        completedBy: null,
        completedAt: null,
      });
    }

    return this.weeklyAudits.get(weekOf)!;
  }

  submitWeeklyAudit(audit: Omit<WeeklyAuditReport, "completedAt">, userEmail: string): WeeklyAuditReport {
    const completed: WeeklyAuditReport = {
      ...audit,
      completedBy: userEmail,
      completedAt: new Date().toISOString(),
    };
    this.weeklyAudits.set(audit.weekOf, completed);
    return completed;
  }

  getWeeklyAuditItems(): ChecklistItem[] {
    return WEEKLY_AUDIT_ITEMS.map(item => ({
      ...item,
      completedBy: null,
      completedAt: null,
    }));
  }

  // ==================== FIRE DRILLS ====================

  getFireDrillScenarios(): { id: string; name: string; description: string; frequency: string }[] {
    return [
      {
        id: "fd-1",
        name: "Bus Factor Test",
        description: "Team Lead is unavailable. Junior engineer must deploy a hotfix using only documentation.",
        frequency: "Monthly",
      },
      {
        id: "fd-2",
        name: "Kill Switch Test",
        description: "Simulate runaway API loop. Use tenant throttling to reduce one tenant to 0 req/sec.",
        frequency: "Monthly",
      },
      {
        id: "fd-3",
        name: "DSAR Surge Drill",
        description: "Simulate 50 simultaneous DSAR requests. Test queue prioritization and automation.",
        frequency: "Quarterly",
      },
      {
        id: "fd-4",
        name: "Data Breach Response",
        description: "Simulate detected unauthorized access. Execute 72-hour GDPR notification timeline.",
        frequency: "Quarterly",
      },
      {
        id: "fd-5",
        name: "Vendor Compromise",
        description: "Third-party integration compromised. Test isolation procedures and data exposure assessment.",
        frequency: "Bi-annually",
      },
    ];
  }

  recordFireDrill(
    scenarioId: string,
    scenarioName: string,
    conductedBy: string,
    participants: string[],
    passed: boolean,
    notes: string,
    improvements: string[]
  ): FireDrillResult {
    const result: FireDrillResult = {
      id: `drill-${Date.now()}`,
      scenarioName,
      conductedAt: new Date().toISOString(),
      conductedBy,
      participants,
      passed,
      notes,
      improvementsIdentified: improvements,
    };
    this.fireDrills.push(result);
    return result;
  }

  getFireDrillHistory(): FireDrillResult[] {
    return [...this.fireDrills].reverse();
  }

  // ==================== GOLDEN RULES ====================

  getGoldenRules(): { id: string; title: string; description: string; icon: string }[] {
    return [
      {
        id: "gr-1",
        title: "Right to Disconnect",
        description: "When you are off-shift, you close your laptop. Resting is a job requirement for maintaining compliance vigilance. The platform handles routine tasks.",
        icon: "moon",
      },
      {
        id: "gr-2",
        title: "Automation Over Heroism",
        description: "If a task requires manual intervention, it is a gap in our automation. We build the automation, not habits around late nights.",
        icon: "shield",
      },
      {
        id: "gr-3",
        title: "Meaningful Alerts Only",
        description: "Every alert must require action. If you get alerted and do nothing, we tune or remove that alert. Zero tolerance for noise.",
        icon: "bell",
      },
      {
        id: "gr-4",
        title: "Flex Time for Incidents",
        description: "If you handle an after-hours incident, take equivalent time off. No approval needed. Burnout compromises compliance quality.",
        icon: "coffee",
      },
      {
        id: "gr-5",
        title: "Privacy First, Always",
        description: "We are compliance guardians. Every decision should ask: Does this protect our customers' data? Does this maintain regulatory trust?",
        icon: "lock",
      },
    ];
  }

  // ==================== STATISTICS ====================

  getOperationsStats(): {
    checklistCompletionRate: number;
    avgHandoffTime: string;
    fireDrillsCompleted: number;
    consecutiveGreenDays: number;
  } {
    // Calculate stats from stored data
    const today = new Date();
    let completedItems = 0;
    let totalItems = 0;
    let greenDays = 0;

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      
      if (this.dailyChecklists.has(dateStr)) {
        const checklist = this.dailyChecklists.get(dateStr)!;
        completedItems += checklist.items.filter(item => item.completedBy).length;
        totalItems += checklist.items.length;
        
        if (checklist.systemStatus === "green") {
          greenDays++;
        }
      }
    }

    return {
      checklistCompletionRate: totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 100,
      avgHandoffTime: "16:45",
      fireDrillsCompleted: this.fireDrills.length,
      consecutiveGreenDays: greenDays,
    };
  }
}

// Singleton instance
export const operationsManualService = new OperationsManualService();

// ==================== PDF EXPORT ====================

import { Router, Request, Response } from "express";
import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import { logger } from "../logger";

const MANUAL_PATH = path.join(process.cwd(), "docs", "operations-manual-v1.0.md");

function parseMarkdownToPDF(markdown: string, doc: InstanceType<typeof PDFDocument>): void {
  const lines = markdown.split("\n");
  let inCodeBlock = false;
  let inTable = false;
  
  for (const line of lines) {
    if (line.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      if (inCodeBlock) {
        doc.font("Courier").fontSize(9);
      } else {
        doc.font("Helvetica").fontSize(11);
      }
      continue;
    }
    
    if (inCodeBlock) {
      doc.text(line, { indent: 20 });
      continue;
    }
    
    if (line.startsWith("# ")) {
      doc.addPage();
      doc.font("Helvetica-Bold").fontSize(24);
      doc.text(line.substring(2), { align: "center" });
      doc.moveDown(2);
      doc.font("Helvetica").fontSize(11);
      continue;
    }
    
    if (line.startsWith("## ")) {
      doc.moveDown();
      doc.font("Helvetica-Bold").fontSize(18);
      doc.text(line.substring(3));
      doc.moveDown(0.5);
      doc.font("Helvetica").fontSize(11);
      continue;
    }
    
    if (line.startsWith("### ")) {
      doc.moveDown(0.5);
      doc.font("Helvetica-Bold").fontSize(14);
      doc.text(line.substring(4));
      doc.moveDown(0.3);
      doc.font("Helvetica").fontSize(11);
      continue;
    }
    
    if (line.startsWith("**") && line.endsWith("**")) {
      doc.font("Helvetica-Bold").fontSize(11);
      doc.text(line.replace(/\*\*/g, ""));
      doc.font("Helvetica").fontSize(11);
      continue;
    }
    
    if (line.startsWith("| ") && line.endsWith(" |")) {
      if (!inTable) {
        inTable = true;
        const headers = line.split("|").filter(c => c.trim()).map(c => c.trim());
        doc.font("Helvetica-Bold").fontSize(10);
        doc.text(headers.join("  |  "), { indent: 10 });
        doc.font("Helvetica").fontSize(10);
        continue;
      }
      if (line.includes("---")) {
        doc.text("-".repeat(60), { indent: 10 });
        continue;
      }
      const cells = line.split("|").filter(c => c.trim()).map(c => c.trim());
      doc.text(cells.join("  |  "), { indent: 10 });
      continue;
    } else if (inTable && !line.startsWith("|")) {
      inTable = false;
      doc.fontSize(11);
      doc.moveDown(0.5);
    }
    
    if (line.startsWith("- ") || line.startsWith("* ")) {
      doc.text("  " + line, { indent: 15 });
      continue;
    }
    
    if (line.match(/^\d+\. /)) {
      doc.text(line, { indent: 15 });
      continue;
    }
    
    if (line.startsWith("> ")) {
      doc.font("Helvetica-Oblique").fontSize(10);
      doc.text(line.substring(2), { indent: 30 });
      doc.font("Helvetica").fontSize(11);
      continue;
    }
    
    if (line === "---") {
      doc.moveDown();
      continue;
    }
    
    if (line.trim() === "") {
      doc.moveDown(0.3);
      continue;
    }
    
    let cleanLine = line
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    
    doc.text(cleanLine);
  }
}

export const operationsManualRouter = Router();

operationsManualRouter.get("/download", async (_req: Request, res: Response) => {
  try {
    if (!fs.existsSync(MANUAL_PATH)) {
      res.status(404).json({ error: "Operations manual not found" });
      return;
    }
    
    const markdown = fs.readFileSync(MANUAL_PATH, "utf-8");
    
    const doc = new PDFDocument({
      size: "LETTER",
      margins: { top: 50, bottom: 50, left: 50, right: 50 },
      info: {
        Title: "Halogate Admin Portal Operations Manual",
        Author: "Halogate Platform Operations",
        Subject: "Operations Manual for Platform Staff",
        Keywords: "halogate, operations, manual, admin, portal",
        CreationDate: new Date(),
      },
    });
    
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="Halogate-Operations-Manual-v1.0.pdf"');
    
    doc.pipe(res);
    
    doc.font("Helvetica-Bold").fontSize(32);
    doc.moveDown(8);
    doc.text("HALOGATE", { align: "center" });
    doc.fontSize(24);
    doc.text("Admin Portal", { align: "center" });
    doc.text("Operations Manual", { align: "center" });
    doc.moveDown(4);
    doc.font("Helvetica").fontSize(14);
    doc.text("Version 1.0", { align: "center" });
    doc.text("December 2025", { align: "center" });
    doc.moveDown(8);
    doc.fontSize(10);
    doc.text("CONFIDENTIAL - Internal Use Only", { align: "center" });
    
    doc.addPage();
    doc.font("Helvetica-Bold").fontSize(18);
    doc.text("Table of Contents", { align: "center" });
    doc.moveDown(2);
    doc.font("Helvetica").fontSize(11);
    
    const tocItems = [
      "1. Introduction",
      "2. Platform Overview",
      "3. Roles and Responsibilities",
      "4. Daily Operations",
      "5. Client Onboarding",
      "6. Team Invitation Management",
      "7. Helpdesk Operations",
      "8. Tenant Health Monitoring",
      "9. Platform Monitoring (Morning Pulse)",
      "10. KMS Management",
      "11. Reseller Partner Operations",
      "12. Customer Assistance Policies",
      "13. Escalation Procedures",
      "14. Incident Response",
      "15. Security Protocols",
      "16. Maintenance Procedures",
      "17. Appendices",
    ];
    
    for (const item of tocItems) {
      doc.text(item, { indent: 30 });
      doc.moveDown(0.5);
    }
    
    parseMarkdownToPDF(markdown, doc);
    
    doc.addPage();
    doc.font("Helvetica-Bold").fontSize(14);
    doc.moveDown(15);
    doc.text("End of Document", { align: "center" });
    doc.moveDown(2);
    doc.font("Helvetica").fontSize(10);
    doc.text("This manual is confidential and intended for Halogate platform staff only.", { align: "center" });
    doc.text("Do not distribute externally.", { align: "center" });
    doc.moveDown(2);
    doc.text(`Generated: ${new Date().toISOString()}`, { align: "center" });
    
    doc.end();
    
    logger.info("[OperationsManual] PDF download requested");
  } catch (error) {
    logger.error("[OperationsManual] Error generating PDF:", error);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});

operationsManualRouter.get("/metadata", (_req: Request, res: Response) => {
  try {
    if (!fs.existsSync(MANUAL_PATH)) {
      res.status(404).json({ error: "Operations manual not found" });
      return;
    }
    
    const stats = fs.statSync(MANUAL_PATH);
    const content = fs.readFileSync(MANUAL_PATH, "utf-8");
    
    const versionMatch = content.match(/\*\*Version:\*\*\s*([^\n]+)/);
    const version = versionMatch ? versionMatch[1].trim() : "1.0";
    
    const dateMatch = content.match(/\*\*Effective Date:\*\*\s*([^\n]+)/);
    const effectiveDate = dateMatch ? dateMatch[1].trim() : "December 2025";
    
    res.json({
      version,
      effectiveDate,
      lastModified: stats.mtime.toISOString(),
      fileName: "Halogate-Operations-Manual-v1.0.pdf",
      sections: 17,
    });
  } catch (error) {
    logger.error("[OperationsManual] Error fetching metadata:", error);
    res.status(500).json({ error: "Failed to fetch metadata" });
  }
});
