import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Search,
  Play,
  Clock,
  Calendar,
  CalendarDays,
  User,
  Shield,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Timer,
  RefreshCw,
  Eye,
  ChevronRight,
  Activity,
  Target,
  Building2,
  ClipboardList,
  Settings,
  Zap,
  Link2,
  History,
  ListChecks,
  Folder,
  RotateCcw,
  ArrowRight,
  BookOpen,
  Scale,
  Wallet,
  Bell,
  AlertTriangle,
  ShieldCheck,
  Users,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import { format, addDays, subDays, addWeeks, addMonths, addQuarters, addYears } from "date-fns";
import {
  type ProcessRunStatus,
  getProcessRunStatusBadgeVariant,
  getProcessRunStatusLabel,
} from "@shared/status-enums";

type Cadence = "daily" | "weekly" | "bi-weekly" | "monthly" | "quarterly" | "annually" | "on-demand";
type ProcessStatus = "active" | "inactive" | "overdue";
type RunStatus = ProcessRunStatus;

interface ProcessTask {
  id: string;
  name: string;
  description: string;
  estimatedMinutes: number;
  required: boolean;
}

interface EvidenceRequirement {
  id: string;
  name: string;
  description: string;
  type: "document" | "screenshot" | "log" | "attestation";
}

interface FeatureLink {
  id: string;
  name: string;
  path: string;
  icon: typeof Shield;
}

interface ProcessRun {
  id: string;
  startedAt: string;
  completedAt: string | null;
  status: RunStatus;
  completedBy: string;
  tasksCompleted: number;
  totalTasks: number;
  notes: string;
}

interface ComplianceProcess {
  id: string;
  name: string;
  description: string;
  cadence: Cadence;
  status: ProcessStatus;
  lastRunDate: string | null;
  nextDueDate: string;
  owner: {
    id: string;
    name: string;
    avatar?: string;
    initials: string;
  };
  frameworks: string[];
  tasks: ProcessTask[];
  evidenceRequirements: EvidenceRequirement[];
  featureLinks: FeatureLink[];
  automationEnabled: boolean;
  autoReminders: boolean;
  runs: ProcessRun[];
}

const cadenceConfig: Record<Cadence, { label: string; color: string; bgColor: string; icon: typeof Clock }> = {
  daily: { 
    label: "Daily", 
    color: "text-cyan-700 dark:text-cyan-400", 
    bgColor: "bg-cyan-500/10 dark:bg-cyan-500/20 border-cyan-500/30",
    icon: RotateCcw
  },
  weekly: { 
    label: "Weekly", 
    color: "text-blue-700 dark:text-blue-400", 
    bgColor: "bg-blue-500/10 dark:bg-blue-500/20 border-blue-500/30",
    icon: CalendarDays
  },
  "bi-weekly": { 
    label: "Bi-Weekly", 
    color: "text-indigo-700 dark:text-indigo-400", 
    bgColor: "bg-indigo-500/10 dark:bg-indigo-500/20 border-indigo-500/30",
    icon: CalendarDays
  },
  monthly: { 
    label: "Monthly", 
    color: "text-violet-700 dark:text-violet-400", 
    bgColor: "bg-violet-500/10 dark:bg-violet-500/20 border-violet-500/30",
    icon: Calendar
  },
  quarterly: { 
    label: "Quarterly", 
    color: "text-amber-700 dark:text-amber-400", 
    bgColor: "bg-amber-500/10 dark:bg-amber-500/20 border-amber-500/30",
    icon: BarChart3
  },
  annually: { 
    label: "Annually", 
    color: "text-emerald-700 dark:text-emerald-400", 
    bgColor: "bg-emerald-500/10 dark:bg-emerald-500/20 border-emerald-500/30",
    icon: Target
  },
  "on-demand": { 
    label: "On-Demand", 
    color: "text-rose-700 dark:text-rose-400", 
    bgColor: "bg-rose-500/10 dark:bg-rose-500/20 border-rose-500/30",
    icon: Zap
  },
};

const runStatusIconMap: Record<string, typeof CheckCircle2> = {
  completed: CheckCircle2,
  in_progress: RefreshCw,
  failed: XCircle,
  cancelled: AlertCircle,
};

const now = new Date();

const complianceProcesses: ComplianceProcess[] = [
  {
    id: "proc-001",
    name: "Daily Transaction Monitoring Review",
    description: "Review and analyze all blockchain transactions for suspicious patterns, AML violations, and compliance anomalies.",
    cadence: "daily",
    status: "active",
    lastRunDate: subDays(now, 1).toISOString(),
    nextDueDate: addDays(now, 0).toISOString(),
    owner: { id: "user-1", name: "Sarah Chen", initials: "SC" },
    frameworks: ["AML", "FATF", "Travel Rule"],
    tasks: [
      { id: "t1", name: "Review flagged transactions", description: "Analyze all transactions flagged by automated monitoring", estimatedMinutes: 45, required: true },
      { id: "t2", name: "Verify wallet associations", description: "Check wallet addresses against sanctions lists", estimatedMinutes: 30, required: true },
      { id: "t3", name: "Document findings", description: "Record all findings in compliance log", estimatedMinutes: 15, required: true },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Transaction Review Log", description: "Completed review checklist with timestamps", type: "document" },
      { id: "e2", name: "Alert Resolution Screenshots", description: "Evidence of alert investigation", type: "screenshot" },
    ],
    featureLinks: [
      { id: "f1", name: "Blockchain Analytics", path: "/blockchain-analytics", icon: Activity },
      { id: "f2", name: "Travel Rule Gateway", path: "/travel-rule", icon: ArrowRight },
    ],
    automationEnabled: true,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 1).toISOString(), completedAt: subDays(now, 1).toISOString(), status: "completed", completedBy: "Sarah Chen", tasksCompleted: 3, totalTasks: 3, notes: "All clear" },
      { id: "r2", startedAt: subDays(now, 2).toISOString(), completedAt: subDays(now, 2).toISOString(), status: "completed", completedBy: "Sarah Chen", tasksCompleted: 3, totalTasks: 3, notes: "2 flagged transactions escalated" },
    ],
  },
  {
    id: "proc-002",
    name: "Weekly Control Effectiveness Testing",
    description: "Conduct testing of all privacy and security controls to verify they are operating as designed.",
    cadence: "weekly",
    status: "active",
    lastRunDate: subDays(now, 5).toISOString(),
    nextDueDate: addDays(now, 2).toISOString(),
    owner: { id: "user-2", name: "Michael Park", initials: "MP" },
    frameworks: ["SOC 2", "ISO 27001", "NIST CSF"],
    tasks: [
      { id: "t1", name: "Access control verification", description: "Test user access permissions and segregation of duties", estimatedMinutes: 60, required: true },
      { id: "t2", name: "Encryption validation", description: "Verify encryption at rest and in transit", estimatedMinutes: 45, required: true },
      { id: "t3", name: "Log integrity check", description: "Verify audit logs are tamper-proof", estimatedMinutes: 30, required: true },
      { id: "t4", name: "Incident response drill", description: "Quick tabletop exercise for incident procedures", estimatedMinutes: 30, required: false },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Control Test Results", description: "Documented results of each control test", type: "document" },
      { id: "e2", name: "System Logs", description: "Relevant system and audit logs", type: "log" },
    ],
    featureLinks: [
      { id: "f1", name: "RCSA Dashboard", path: "/rcsa", icon: Shield },
      { id: "f2", name: "Audit Center", path: "/audit-center", icon: ClipboardList },
    ],
    automationEnabled: true,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 5).toISOString(), completedAt: subDays(now, 5).toISOString(), status: "completed", completedBy: "Michael Park", tasksCompleted: 4, totalTasks: 4, notes: "All controls passed" },
    ],
  },
  {
    id: "proc-003",
    name: "Weekly Evidence Collection Sync",
    description: "Synchronize and validate evidence collected from automated systems and manual submissions.",
    cadence: "weekly",
    status: "active",
    lastRunDate: subDays(now, 3).toISOString(),
    nextDueDate: addDays(now, 4).toISOString(),
    owner: { id: "user-3", name: "Emily Zhang", initials: "EZ" },
    frameworks: ["SOC 2", "ISO 27001"],
    tasks: [
      { id: "t1", name: "Review automated evidence", description: "Verify evidence collected by automation rules", estimatedMinutes: 30, required: true },
      { id: "t2", name: "Validate evidence quality", description: "Check evidence meets audit requirements", estimatedMinutes: 45, required: true },
      { id: "t3", name: "Update evidence library", description: "Organize and tag new evidence", estimatedMinutes: 20, required: true },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Evidence Sync Report", description: "Summary of evidence status", type: "document" },
    ],
    featureLinks: [
      { id: "f1", name: "Evidence Library", path: "/evidence-library", icon: Folder },
      { id: "f2", name: "Evidence Automation", path: "/evidence-automation", icon: Zap },
    ],
    automationEnabled: true,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 3).toISOString(), completedAt: subDays(now, 3).toISOString(), status: "completed", completedBy: "Emily Zhang", tasksCompleted: 3, totalTasks: 3, notes: "45 evidence items synced" },
    ],
  },
  {
    id: "proc-004",
    name: "Monthly Policy Review Cycle",
    description: "Review and update organizational policies to reflect current regulatory requirements and business practices.",
    cadence: "monthly",
    status: "active",
    lastRunDate: subDays(now, 25).toISOString(),
    nextDueDate: addDays(now, 5).toISOString(),
    owner: { id: "user-4", name: "David Kim", initials: "DK" },
    frameworks: ["GDPR", "CCPA", "ISO 27001"],
    tasks: [
      { id: "t1", name: "Review policy changes", description: "Assess policy documents for required updates", estimatedMinutes: 90, required: true },
      { id: "t2", name: "Regulatory change analysis", description: "Map new regulations to policy requirements", estimatedMinutes: 60, required: true },
      { id: "t3", name: "Stakeholder review", description: "Obtain approval from policy owners", estimatedMinutes: 45, required: true },
      { id: "t4", name: "Version control update", description: "Update policy versions and change log", estimatedMinutes: 20, required: true },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Policy Change Log", description: "Record of all policy modifications", type: "document" },
      { id: "e2", name: "Approval Attestations", description: "Signed approvals from stakeholders", type: "attestation" },
    ],
    featureLinks: [
      { id: "f1", name: "Policies", path: "/policies", icon: FileText },
      { id: "f2", name: "Regulatory Intelligence", path: "/regulatory-intelligence", icon: BookOpen },
    ],
    automationEnabled: false,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 25).toISOString(), completedAt: subDays(now, 24).toISOString(), status: "completed", completedBy: "David Kim", tasksCompleted: 4, totalTasks: 4, notes: "3 policies updated" },
    ],
  },
  {
    id: "proc-005",
    name: "Monthly Training Compliance Check",
    description: "Verify all employees have completed required compliance training and certifications are current.",
    cadence: "monthly",
    status: "active",
    lastRunDate: subDays(now, 20).toISOString(),
    nextDueDate: addDays(now, 10).toISOString(),
    owner: { id: "user-5", name: "Lisa Wang", initials: "LW" },
    frameworks: ["SOC 2", "GDPR", "HIPAA"],
    tasks: [
      { id: "t1", name: "Generate training report", description: "Pull completion rates for all modules", estimatedMinutes: 15, required: true },
      { id: "t2", name: "Identify gaps", description: "Flag overdue training assignments", estimatedMinutes: 20, required: true },
      { id: "t3", name: "Send reminders", description: "Notify employees with incomplete training", estimatedMinutes: 10, required: true },
      { id: "t4", name: "Escalate non-compliance", description: "Report persistent non-compliance to management", estimatedMinutes: 15, required: false },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Training Completion Report", description: "Summary of training status by employee", type: "document" },
    ],
    featureLinks: [
      { id: "f1", name: "Training", path: "/training", icon: BookOpen },
      { id: "f2", name: "Training Admin", path: "/halogate-admin/training-admin", icon: Users },
    ],
    automationEnabled: true,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 20).toISOString(), completedAt: subDays(now, 20).toISOString(), status: "completed", completedBy: "Lisa Wang", tasksCompleted: 3, totalTasks: 4, notes: "98% completion rate" },
    ],
  },
  {
    id: "proc-006",
    name: "Quarterly Risk Assessment",
    description: "Comprehensive assessment of organizational risks, control effectiveness, and risk treatment plans.",
    cadence: "quarterly",
    status: "active",
    lastRunDate: subDays(now, 60).toISOString(),
    nextDueDate: addDays(now, 30).toISOString(),
    owner: { id: "user-6", name: "James Miller", initials: "JM" },
    frameworks: ["ISO 27001", "NIST CSF", "SOC 2"],
    tasks: [
      { id: "t1", name: "Risk identification workshop", description: "Facilitate risk brainstorming with stakeholders", estimatedMinutes: 120, required: true },
      { id: "t2", name: "Risk scoring", description: "Evaluate likelihood and impact of identified risks", estimatedMinutes: 90, required: true },
      { id: "t3", name: "Control mapping", description: "Map controls to identified risks", estimatedMinutes: 60, required: true },
      { id: "t4", name: "Treatment plan development", description: "Create action plans for high-priority risks", estimatedMinutes: 90, required: true },
      { id: "t5", name: "Executive presentation", description: "Present findings to leadership", estimatedMinutes: 45, required: true },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Risk Register", description: "Updated risk register with all assessments", type: "document" },
      { id: "e2", name: "Risk Assessment Report", description: "Executive summary of findings", type: "document" },
      { id: "e3", name: "Treatment Plans", description: "Documented risk treatment strategies", type: "document" },
    ],
    featureLinks: [
      { id: "f1", name: "RCSA Dashboard", path: "/rcsa", icon: Shield },
      { id: "f2", name: "Risk Assessment", path: "/vendor-management?tab=third-party", icon: Target },
    ],
    automationEnabled: false,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 60).toISOString(), completedAt: subDays(now, 55).toISOString(), status: "completed", completedBy: "James Miller", tasksCompleted: 5, totalTasks: 5, notes: "12 new risks identified, 3 critical" },
    ],
  },
  {
    id: "proc-007",
    name: "Quarterly Vendor Security Review",
    description: "Evaluate security posture of third-party vendors and ensure continued compliance with contractual requirements.",
    cadence: "quarterly",
    status: "active",
    lastRunDate: subDays(now, 45).toISOString(),
    nextDueDate: addDays(now, 45).toISOString(),
    owner: { id: "user-7", name: "Anna Lee", initials: "AL" },
    frameworks: ["SOC 2", "ISO 27001", "GDPR"],
    tasks: [
      { id: "t1", name: "Vendor questionnaire distribution", description: "Send updated security questionnaires", estimatedMinutes: 30, required: true },
      { id: "t2", name: "Review vendor responses", description: "Analyze questionnaire responses", estimatedMinutes: 120, required: true },
      { id: "t3", name: "SOC 2 report review", description: "Review vendor SOC 2 reports", estimatedMinutes: 90, required: true },
      { id: "t4", name: "Risk scoring update", description: "Update vendor risk ratings", estimatedMinutes: 45, required: true },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Vendor Assessment Matrix", description: "Completed vendor evaluations", type: "document" },
      { id: "e2", name: "Vendor SOC 2 Reports", description: "Current SOC 2 Type II reports", type: "document" },
    ],
    featureLinks: [
      { id: "f1", name: "Vendor Management", path: "/vendor-management", icon: Building2 },
      { id: "f2", name: "Third-Party Risk", path: "/vendor-management?tab=third-party", icon: AlertTriangle },
    ],
    automationEnabled: true,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 45).toISOString(), completedAt: subDays(now, 40).toISOString(), status: "completed", completedBy: "Anna Lee", tasksCompleted: 4, totalTasks: 4, notes: "24 vendors reviewed" },
    ],
  },
  {
    id: "proc-008",
    name: "Quarterly Smart Contract Audit",
    description: "Security audit of deployed smart contracts to identify vulnerabilities and ensure code integrity.",
    cadence: "quarterly",
    status: "active",
    lastRunDate: subDays(now, 70).toISOString(),
    nextDueDate: addDays(now, 20).toISOString(),
    owner: { id: "user-8", name: "Chris Wong", initials: "CW" },
    frameworks: ["SOC 2", "MiCA"],
    tasks: [
      { id: "t1", name: "Contract inventory review", description: "Update list of all deployed contracts", estimatedMinutes: 30, required: true },
      { id: "t2", name: "Automated vulnerability scan", description: "Run security scanning tools", estimatedMinutes: 60, required: true },
      { id: "t3", name: "Manual code review", description: "Expert review of critical functions", estimatedMinutes: 180, required: true },
      { id: "t4", name: "Remediation planning", description: "Plan fixes for identified issues", estimatedMinutes: 60, required: true },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Audit Report", description: "Full smart contract audit report", type: "document" },
      { id: "e2", name: "Vulnerability Scan Results", description: "Automated scan output", type: "log" },
    ],
    featureLinks: [
      { id: "f1", name: "Smart Contract Audit", path: "/smart-contract-audit", icon: Shield },
      { id: "f2", name: "Protocol Upgrades", path: "/protocol-upgrades", icon: RefreshCw },
    ],
    automationEnabled: false,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 70).toISOString(), completedAt: subDays(now, 65).toISOString(), status: "completed", completedBy: "Chris Wong", tasksCompleted: 4, totalTasks: 4, notes: "2 medium vulnerabilities addressed" },
    ],
  },
  {
    id: "proc-009",
    name: "Annual SOC 2 Readiness Assessment",
    description: "Comprehensive preparation for SOC 2 Type II audit including control testing and evidence collection.",
    cadence: "annually",
    status: "active",
    lastRunDate: subDays(now, 300).toISOString(),
    nextDueDate: addDays(now, 65).toISOString(),
    owner: { id: "user-9", name: "Rachel Green", initials: "RG" },
    frameworks: ["SOC 2"],
    tasks: [
      { id: "t1", name: "Control mapping review", description: "Verify all SOC 2 controls are mapped", estimatedMinutes: 120, required: true },
      { id: "t2", name: "Evidence gap analysis", description: "Identify missing evidence", estimatedMinutes: 180, required: true },
      { id: "t3", name: "Policy alignment check", description: "Ensure policies meet SOC 2 requirements", estimatedMinutes: 90, required: true },
      { id: "t4", name: "Pre-audit testing", description: "Internal testing of all controls", estimatedMinutes: 240, required: true },
      { id: "t5", name: "Auditor coordination", description: "Schedule and prepare for external audit", estimatedMinutes: 60, required: true },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Readiness Assessment Report", description: "Full readiness status", type: "document" },
      { id: "e2", name: "Control Test Results", description: "Results of all control tests", type: "document" },
      { id: "e3", name: "Evidence Package", description: "Complete evidence for audit", type: "document" },
    ],
    featureLinks: [
      { id: "f1", name: "Audit Preparation", path: "/audit-preparation", icon: ClipboardList },
      { id: "f2", name: "RCSA Dashboard", path: "/rcsa", icon: Shield },
    ],
    automationEnabled: false,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 300).toISOString(), completedAt: subDays(now, 280).toISOString(), status: "completed", completedBy: "Rachel Green", tasksCompleted: 5, totalTasks: 5, notes: "Audit passed with no exceptions" },
    ],
  },
  {
    id: "proc-010",
    name: "Annual ISO 27001 Surveillance Audit Prep",
    description: "Preparation activities for ISO 27001 surveillance audit to maintain certification.",
    cadence: "annually",
    status: "active",
    lastRunDate: subDays(now, 350).toISOString(),
    nextDueDate: addDays(now, 15).toISOString(),
    owner: { id: "user-10", name: "Tom Harris", initials: "TH" },
    frameworks: ["ISO 27001"],
    tasks: [
      { id: "t1", name: "ISMS documentation review", description: "Update all ISMS documentation", estimatedMinutes: 180, required: true },
      { id: "t2", name: "Internal audit execution", description: "Conduct internal audit against ISO 27001", estimatedMinutes: 480, required: true },
      { id: "t3", name: "Management review meeting", description: "Conduct required management review", estimatedMinutes: 120, required: true },
      { id: "t4", name: "Corrective action follow-up", description: "Close out open corrective actions", estimatedMinutes: 90, required: true },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Internal Audit Report", description: "Complete internal audit findings", type: "document" },
      { id: "e2", name: "Management Review Minutes", description: "Documented management review", type: "document" },
      { id: "e3", name: "Corrective Action Log", description: "Status of all corrective actions", type: "document" },
    ],
    featureLinks: [
      { id: "f1", name: "Audit Center", path: "/audit-center", icon: ClipboardList },
      { id: "f2", name: "Certification Tracking", path: "/certification-tracking", icon: ShieldCheck },
    ],
    automationEnabled: false,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 350).toISOString(), completedAt: subDays(now, 330).toISOString(), status: "completed", completedBy: "Tom Harris", tasksCompleted: 4, totalTasks: 4, notes: "Certification maintained" },
    ],
  },
  {
    id: "proc-011",
    name: "Annual Privacy Impact Assessment Review",
    description: "Annual review of all privacy impact assessments to ensure they reflect current processing activities.",
    cadence: "annually",
    status: "active",
    lastRunDate: subDays(now, 320).toISOString(),
    nextDueDate: addDays(now, 45).toISOString(),
    owner: { id: "user-4", name: "David Kim", initials: "DK" },
    frameworks: ["GDPR", "CCPA", "LGPD"],
    tasks: [
      { id: "t1", name: "PIA inventory review", description: "Review all existing PIAs", estimatedMinutes: 90, required: true },
      { id: "t2", name: "Processing activity validation", description: "Verify PIAs match current activities", estimatedMinutes: 120, required: true },
      { id: "t3", name: "Risk reassessment", description: "Re-evaluate privacy risks", estimatedMinutes: 90, required: true },
      { id: "t4", name: "Mitigation updates", description: "Update risk mitigation measures", estimatedMinutes: 60, required: true },
    ],
    evidenceRequirements: [
      { id: "e1", name: "PIA Review Summary", description: "Summary of all PIA reviews", type: "document" },
      { id: "e2", name: "Updated PIAs", description: "Revised PIA documents", type: "document" },
    ],
    featureLinks: [
      { id: "f1", name: "DPIA", path: "/dpia", icon: Scale },
      { id: "f2", name: "Privacy Impact", path: "/pia", icon: Shield },
    ],
    automationEnabled: false,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 320).toISOString(), completedAt: subDays(now, 305).toISOString(), status: "completed", completedBy: "David Kim", tasksCompleted: 4, totalTasks: 4, notes: "15 PIAs reviewed and updated" },
    ],
  },
  {
    id: "proc-012",
    name: "On-Demand Incident Response",
    description: "Structured response process for security incidents, data breaches, and compliance violations.",
    cadence: "on-demand",
    status: "active",
    lastRunDate: subDays(now, 15).toISOString(),
    nextDueDate: now.toISOString(),
    owner: { id: "user-6", name: "James Miller", initials: "JM" },
    frameworks: ["GDPR", "SOC 2", "HIPAA"],
    tasks: [
      { id: "t1", name: "Initial triage", description: "Assess incident severity and scope", estimatedMinutes: 30, required: true },
      { id: "t2", name: "Containment", description: "Implement immediate containment measures", estimatedMinutes: 60, required: true },
      { id: "t3", name: "Investigation", description: "Conduct root cause analysis", estimatedMinutes: 120, required: true },
      { id: "t4", name: "Notification assessment", description: "Determine notification requirements", estimatedMinutes: 45, required: true },
      { id: "t5", name: "Remediation", description: "Implement fixes and improvements", estimatedMinutes: 90, required: true },
      { id: "t6", name: "Post-incident review", description: "Document lessons learned", estimatedMinutes: 60, required: true },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Incident Report", description: "Complete incident documentation", type: "document" },
      { id: "e2", name: "Timeline Log", description: "Chronological event log", type: "log" },
      { id: "e3", name: "Root Cause Analysis", description: "RCA document", type: "document" },
    ],
    featureLinks: [
      { id: "f1", name: "Incident Response", path: "/incident-response", icon: AlertTriangle },
      { id: "f2", name: "Breach Management", path: "/breach-management", icon: AlertCircle },
    ],
    automationEnabled: true,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 15).toISOString(), completedAt: subDays(now, 14).toISOString(), status: "completed", completedBy: "James Miller", tasksCompleted: 6, totalTasks: 6, notes: "Minor incident, no breach" },
    ],
  },
  {
    id: "proc-013",
    name: "On-Demand DSAR Processing",
    description: "Process data subject access requests within regulatory timeframes with proper verification and response.",
    cadence: "on-demand",
    status: "active",
    lastRunDate: subDays(now, 3).toISOString(),
    nextDueDate: now.toISOString(),
    owner: { id: "user-3", name: "Emily Zhang", initials: "EZ" },
    frameworks: ["GDPR", "CCPA", "LGPD"],
    tasks: [
      { id: "t1", name: "Identity verification", description: "Verify requestor identity", estimatedMinutes: 15, required: true },
      { id: "t2", name: "Data collection", description: "Gather all relevant personal data", estimatedMinutes: 60, required: true },
      { id: "t3", name: "Third-party check", description: "Check data shared with third parties", estimatedMinutes: 30, required: true },
      { id: "t4", name: "Response preparation", description: "Prepare data subject response", estimatedMinutes: 45, required: true },
      { id: "t5", name: "Quality review", description: "Review response for completeness", estimatedMinutes: 20, required: true },
    ],
    evidenceRequirements: [
      { id: "e1", name: "DSAR Log Entry", description: "Complete request documentation", type: "document" },
      { id: "e2", name: "Identity Verification", description: "Proof of identity verification", type: "document" },
    ],
    featureLinks: [
      { id: "f1", name: "DSAR Management", path: "/dsar", icon: FileText },
      { id: "f2", name: "Data Inventory", path: "/data-inventory", icon: Folder },
    ],
    automationEnabled: true,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 3).toISOString(), completedAt: subDays(now, 2).toISOString(), status: "completed", completedBy: "Emily Zhang", tasksCompleted: 5, totalTasks: 5, notes: "Access request fulfilled" },
      { id: "r2", startedAt: subDays(now, 10).toISOString(), completedAt: subDays(now, 8).toISOString(), status: "completed", completedBy: "Emily Zhang", tasksCompleted: 5, totalTasks: 5, notes: "Deletion request completed" },
    ],
  },
  {
    id: "proc-014",
    name: "Bi-Weekly Regulatory Update Review",
    description: "Review latest regulatory changes and assess impact on compliance program.",
    cadence: "bi-weekly",
    status: "active",
    lastRunDate: subDays(now, 10).toISOString(),
    nextDueDate: addDays(now, 4).toISOString(),
    owner: { id: "user-4", name: "David Kim", initials: "DK" },
    frameworks: ["GDPR", "CCPA", "MiCA", "FATF"],
    tasks: [
      { id: "t1", name: "Regulatory news scan", description: "Review regulatory news sources", estimatedMinutes: 30, required: true },
      { id: "t2", name: "Impact assessment", description: "Assess impact of new regulations", estimatedMinutes: 45, required: true },
      { id: "t3", name: "Action item creation", description: "Create compliance action items", estimatedMinutes: 20, required: false },
      { id: "t4", name: "Team briefing", description: "Update team on relevant changes", estimatedMinutes: 15, required: false },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Regulatory Update Summary", description: "Summary of reviewed updates", type: "document" },
    ],
    featureLinks: [
      { id: "f1", name: "Regulatory Intelligence", path: "/regulatory-intelligence", icon: BookOpen },
      { id: "f2", name: "Regulatory News", path: "/regulatory-news", icon: Bell },
    ],
    automationEnabled: true,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 10).toISOString(), completedAt: subDays(now, 10).toISOString(), status: "completed", completedBy: "David Kim", tasksCompleted: 4, totalTasks: 4, notes: "MiCA update reviewed" },
    ],
  },
  {
    id: "proc-015",
    name: "Monthly Reserve Attestation",
    description: "Verify and attest to cryptocurrency reserve holdings for proof of reserves compliance.",
    cadence: "monthly",
    status: "active",
    lastRunDate: subDays(now, 28).toISOString(),
    nextDueDate: addDays(now, 2).toISOString(),
    owner: { id: "user-8", name: "Chris Wong", initials: "CW" },
    frameworks: ["MiCA", "SOC 2"],
    tasks: [
      { id: "t1", name: "Wallet balance verification", description: "Verify on-chain balances", estimatedMinutes: 30, required: true },
      { id: "t2", name: "Liability reconciliation", description: "Match reserves to customer liabilities", estimatedMinutes: 45, required: true },
      { id: "t3", name: "Third-party verification", description: "Coordinate with attestation provider", estimatedMinutes: 30, required: true },
      { id: "t4", name: "Report generation", description: "Generate proof of reserves report", estimatedMinutes: 20, required: true },
    ],
    evidenceRequirements: [
      { id: "e1", name: "Proof of Reserves Report", description: "Attestation report with Merkle proof", type: "document" },
      { id: "e2", name: "On-Chain Evidence", description: "Screenshots or links to blockchain data", type: "screenshot" },
    ],
    featureLinks: [
      { id: "f1", name: "Proof of Reserves", path: "/proof-of-reserves", icon: Wallet },
      { id: "f2", name: "Stablecoin Reserves", path: "/stablecoin-reserves", icon: Shield },
    ],
    automationEnabled: true,
    autoReminders: true,
    runs: [
      { id: "r1", startedAt: subDays(now, 28).toISOString(), completedAt: subDays(now, 27).toISOString(), status: "completed", completedBy: "Chris Wong", tasksCompleted: 4, totalTasks: 4, notes: "100% reserves verified" },
    ],
  },
];

function CadenceBadge({ cadence }: { cadence: Cadence }) {
  const config = cadenceConfig[cadence];
  const Icon = config.icon;
  return (
    <Badge 
      variant="outline" 
      className={`${config.bgColor} ${config.color} border`}
      data-testid={`badge-cadence-${cadence}`}
    >
      <Icon className="h-3 w-3 mr-1" />
      {config.label}
    </Badge>
  );
}

function RunStatusBadge({ status }: { status: RunStatus }) {
  const Icon = runStatusIconMap[status] || CheckCircle2;
  const variant = getProcessRunStatusBadgeVariant(status);
  const label = getProcessRunStatusLabel(status);
  return (
    <Badge variant={variant}>
      <Icon className="h-3 w-3 mr-1" />
      {label}
    </Badge>
  );
}

function ProcessCard({ 
  process, 
  onViewDetails, 
  onStartRun 
}: { 
  process: ComplianceProcess; 
  onViewDetails: () => void;
  onStartRun: () => void;
}) {
  const isOverdue = new Date(process.nextDueDate) < now && process.cadence !== "on-demand";
  const dueDate = new Date(process.nextDueDate);
  const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  return (
    <Card className="flex flex-col" data-testid={`card-process-${process.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <CadenceBadge cadence={process.cadence} />
          {isOverdue && (
            <Badge variant="destructive" className="text-xs">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Overdue
            </Badge>
          )}
        </div>
        <CardTitle className="text-base mt-2" data-testid={`text-process-name-${process.id}`}>
          {process.name}
        </CardTitle>
        <CardDescription className="text-xs line-clamp-2">
          {process.description}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1 pt-0 space-y-4">
        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarImage src={process.owner.avatar} />
            <AvatarFallback className="text-xs">{process.owner.initials}</AvatarFallback>
          </Avatar>
          <span className="text-xs text-muted-foreground" data-testid={`text-owner-${process.id}`}>
            {process.owner.name}
          </span>
        </div>
        
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground flex items-center gap-1">
              <History className="h-3 w-3" />
              Last Run
            </span>
            <span data-testid={`text-last-run-${process.id}`}>
              {process.lastRunDate ? format(new Date(process.lastRunDate), "MMM d, yyyy") : "Never"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Next Due
            </span>
            <span 
              className={isOverdue ? "text-red-600 dark:text-red-400 font-medium" : ""}
              data-testid={`text-next-due-${process.id}`}
            >
              {process.cadence === "on-demand" 
                ? "As needed" 
                : format(dueDate, "MMM d, yyyy")}
            </span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-1">
          {process.frameworks.slice(0, 3).map((framework) => (
            <Badge 
              key={framework} 
              variant="secondary" 
              className="text-xs"
              data-testid={`badge-framework-${process.id}-${framework}`}
            >
              {framework}
            </Badge>
          ))}
          {process.frameworks.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{process.frameworks.length - 3}
            </Badge>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="pt-4 gap-2 flex-wrap">
        <Button 
          variant="outline" 
          size="sm" 
          className="flex-1"
          onClick={onViewDetails}
          data-testid={`button-view-${process.id}`}
        >
          <Eye className="h-3 w-3 mr-1" />
          Details
        </Button>
        <Button 
          size="sm" 
          className="flex-1"
          onClick={onStartRun}
          data-testid={`button-start-${process.id}`}
        >
          <Play className="h-3 w-3 mr-1" />
          Start Run
        </Button>
      </CardFooter>
    </Card>
  );
}

function ProcessDetailDialog({ 
  process, 
  open, 
  onOpenChange,
  onStartRun
}: { 
  process: ComplianceProcess | null; 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
  onStartRun: () => void;
}) {
  const [activeTab, setActiveTab] = useState("tasks");

  if (!process) return null;

  const completedRuns = process.runs.filter(r => r.status === "completed").length;
  const totalRuns = process.runs.length;
  const completionRate = totalRuns > 0 ? Math.round((completedRuns / totalRuns) * 100) : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col" data-testid="dialog-process-detail">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-1">
              <DialogTitle className="flex items-center gap-2 flex-wrap">
                {process.name}
                <CadenceBadge cadence={process.cadence} />
              </DialogTitle>
              <DialogDescription>{process.description}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4">
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="text-2xl font-bold">{process.tasks.length}</div>
            <div className="text-xs text-muted-foreground">Tasks</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="text-2xl font-bold">{totalRuns}</div>
            <div className="text-xs text-muted-foreground">Total Runs</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="text-2xl font-bold">{completionRate}%</div>
            <div className="text-xs text-muted-foreground">Completion Rate</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="text-2xl font-bold">{process.evidenceRequirements.length}</div>
            <div className="text-xs text-muted-foreground">Evidence Items</div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
          <TabsList className="w-full justify-start flex-wrap">
            <TabsTrigger value="tasks" data-testid="tab-tasks">
              <ListChecks className="h-4 w-4 mr-1" />
              Tasks
            </TabsTrigger>
            <TabsTrigger value="evidence" data-testid="tab-evidence">
              <Folder className="h-4 w-4 mr-1" />
              Evidence
            </TabsTrigger>
            <TabsTrigger value="tools" data-testid="tab-tools">
              <Link2 className="h-4 w-4 mr-1" />
              Tools
            </TabsTrigger>
            <TabsTrigger value="automation" data-testid="tab-automation">
              <Zap className="h-4 w-4 mr-1" />
              Automation
            </TabsTrigger>
            <TabsTrigger value="history" data-testid="tab-history">
              <History className="h-4 w-4 mr-1" />
              History
            </TabsTrigger>
          </TabsList>

          <ScrollArea className="flex-1 mt-4">
            <TabsContent value="tasks" className="mt-0 space-y-3">
              {process.tasks.map((task, index) => (
                <div 
                  key={task.id} 
                  className="flex items-start gap-3 p-3 rounded-lg border bg-card"
                  data-testid={`task-item-${task.id}`}
                >
                  <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-medium shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm">{task.name}</span>
                      {task.required && (
                        <Badge variant="outline" className="text-xs">Required</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{task.description}</p>
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
                    <Timer className="h-3 w-3" />
                    {task.estimatedMinutes}m
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="evidence" className="mt-0 space-y-3">
              {process.evidenceRequirements.map((evidence) => (
                <div 
                  key={evidence.id} 
                  className="flex items-start gap-3 p-3 rounded-lg border bg-card"
                  data-testid={`evidence-item-${evidence.id}`}
                >
                  <div className="p-2 rounded-md bg-muted">
                    {evidence.type === "document" && <FileText className="h-4 w-4" />}
                    {evidence.type === "screenshot" && <Eye className="h-4 w-4" />}
                    {evidence.type === "log" && <Activity className="h-4 w-4" />}
                    {evidence.type === "attestation" && <ShieldCheck className="h-4 w-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm">{evidence.name}</span>
                      <Badge variant="secondary" className="text-xs capitalize">{evidence.type}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{evidence.description}</p>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="tools" className="mt-0 space-y-3">
              <p className="text-sm text-muted-foreground mb-4">
                Quick access to platform tools relevant to this process.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {process.featureLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Button
                      key={link.id}
                      variant="outline"
                      className="justify-start h-auto p-4"
                      onClick={() => window.location.href = link.path}
                      data-testid={`link-tool-${link.id}`}
                    >
                      <Icon className="h-5 w-5 mr-3 shrink-0" />
                      <span className="text-left">{link.name}</span>
                      <ChevronRight className="h-4 w-4 ml-auto shrink-0" />
                    </Button>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="automation" className="mt-0 space-y-4">
              <div className="p-4 rounded-lg border bg-card space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <Label className="font-medium">Automated Execution</Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      Automatically start this process based on schedule
                    </p>
                  </div>
                  <Switch 
                    checked={process.automationEnabled} 
                    data-testid="switch-automation"
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <Label className="font-medium">Reminder Notifications</Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      Send reminders before due date
                    </p>
                  </div>
                  <Switch 
                    checked={process.autoReminders} 
                    data-testid="switch-reminders"
                  />
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label className="font-medium">Reminder Lead Time</Label>
                  <Select defaultValue="3">
                    <SelectTrigger data-testid="select-reminder-lead">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 day before</SelectItem>
                      <SelectItem value="3">3 days before</SelectItem>
                      <SelectItem value="7">1 week before</SelectItem>
                      <SelectItem value="14">2 weeks before</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="history" className="mt-0">
              {process.runs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No process runs yet</p>
                </div>
              ) : (
                <Table data-testid="table-run-history">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Completed By</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {process.runs.map((run) => (
                      <TableRow key={run.id} data-testid={`row-run-${run.id}`}>
                        <TableCell className="text-sm">
                          {format(new Date(run.startedAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          <RunStatusBadge status={run.status} />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress 
                              value={(run.tasksCompleted / run.totalTasks) * 100} 
                              className="w-16 h-2"
                            />
                            <span className="text-xs text-muted-foreground">
                              {run.tasksCompleted}/{run.totalTasks}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{run.completedBy}</TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[150px] truncate">
                          {run.notes}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </TabsContent>
          </ScrollArea>
        </Tabs>

        <DialogFooter className="mt-4 gap-2 flex-wrap">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={onStartRun} data-testid="button-start-run-dialog">
            <Play className="h-4 w-4 mr-2" />
            Start New Run
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function StartRunDialog({ 
  process, 
  open, 
  onOpenChange 
}: { 
  process: ComplianceProcess | null; 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const [assignee, setAssignee] = useState("");

  if (!process) return null;

  const handleStart = () => {
    toast({
      title: "Process Run Started",
      description: `${process.name} has been initiated.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="dialog-start-run">
        <DialogHeader>
          <DialogTitle>Start New Process Run</DialogTitle>
          <DialogDescription>
            Begin a new instance of "{process.name}"
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="p-3 rounded-lg bg-muted/50 space-y-2">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">Process</span>
              <span className="font-medium">{process.name}</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">Tasks</span>
              <span>{process.tasks.length} tasks</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">Est. Duration</span>
              <span>{Math.round(process.tasks.reduce((acc, t) => acc + t.estimatedMinutes, 0) / 60)} hours</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Assign To</Label>
            <Select value={assignee} onValueChange={setAssignee}>
              <SelectTrigger data-testid="select-assignee">
                <SelectValue placeholder="Select assignee" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="self">Myself</SelectItem>
                <SelectItem value="sarah">Sarah Chen</SelectItem>
                <SelectItem value="michael">Michael Park</SelectItem>
                <SelectItem value="emily">Emily Zhang</SelectItem>
                <SelectItem value="david">David Kim</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="gap-2 flex-wrap">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleStart} data-testid="button-confirm-start">
            <Play className="h-4 w-4 mr-2" />
            Start Run
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function ComplianceProcesses() {
  const [searchQuery, setSearchQuery] = useState("");
  const [cadenceFilter, setCadenceFilter] = useState<Cadence | "all">("all");
  const [selectedProcess, setSelectedProcess] = useState<ComplianceProcess | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [startRunDialogOpen, setStartRunDialogOpen] = useState(false);
  const [processToStart, setProcessToStart] = useState<ComplianceProcess | null>(null);

  const filteredProcesses = useMemo(() => {
    return complianceProcesses.filter((process) => {
      const matchesSearch = 
        process.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        process.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        process.frameworks.some(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesCadence = cadenceFilter === "all" || process.cadence === cadenceFilter;
      
      return matchesSearch && matchesCadence;
    });
  }, [searchQuery, cadenceFilter]);

  const processesByCadence = useMemo(() => {
    const groups: Record<string, ComplianceProcess[]> = {
      daily: [],
      weekly: [],
      "bi-weekly": [],
      monthly: [],
      quarterly: [],
      annually: [],
      "on-demand": [],
    };
    
    filteredProcesses.forEach((process) => {
      groups[process.cadence].push(process);
    });
    
    return groups;
  }, [filteredProcesses]);

  const stats = useMemo(() => {
    const overdueCount = complianceProcesses.filter(
      p => new Date(p.nextDueDate) < now && p.cadence !== "on-demand"
    ).length;
    
    const totalRuns = complianceProcesses.reduce((acc, p) => acc + p.runs.length, 0);
    const completedRuns = complianceProcesses.reduce(
      (acc, p) => acc + p.runs.filter(r => r.status === "completed").length, 
      0
    );
    
    return {
      totalProcesses: complianceProcesses.length,
      overdueCount,
      completionRate: totalRuns > 0 ? Math.round((completedRuns / totalRuns) * 100) : 0,
      totalRuns,
    };
  }, []);

  const handleViewDetails = (process: ComplianceProcess) => {
    setSelectedProcess(process);
    setDetailDialogOpen(true);
  };

  const handleStartRun = (process: ComplianceProcess) => {
    setProcessToStart(process);
    setStartRunDialogOpen(true);
  };

  return (
    <div className="flex-1 overflow-auto p-6 space-y-6" data-testid="page-compliance-processes">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">Compliance Processes</h1>
        <p className="text-muted-foreground">
          Manage recurring compliance workflows and track process execution.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="stat-total-processes">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-primary/10">
                <ClipboardList className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalProcesses}</div>
                <div className="text-xs text-muted-foreground">Total Processes</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="stat-overdue">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-red-500/10">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.overdueCount}</div>
                <div className="text-xs text-muted-foreground">Overdue</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="stat-completion-rate">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-green-500/10">
                <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.completionRate}%</div>
                <div className="text-xs text-muted-foreground">Completion Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="stat-total-runs">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-blue-500/10">
                <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalRuns}</div>
                <div className="text-xs text-muted-foreground">Total Runs</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search processes, frameworks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select 
          value={cadenceFilter} 
          onValueChange={(v) => setCadenceFilter(v as Cadence | "all")}
        >
          <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-cadence-filter">
            <SelectValue placeholder="Filter by cadence" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Cadences</SelectItem>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="bi-weekly">Bi-Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
            <SelectItem value="quarterly">Quarterly</SelectItem>
            <SelectItem value="annually">Annually</SelectItem>
            <SelectItem value="on-demand">On-Demand</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {cadenceFilter === "all" ? (
        <div className="space-y-8">
          {Object.entries(processesByCadence).map(([cadence, processes]) => {
            if (processes.length === 0) return null;
            const config = cadenceConfig[cadence as Cadence];
            return (
              <div key={cadence} className="space-y-4">
                <div className="flex items-center gap-2">
                  <config.icon className={`h-5 w-5 ${config.color}`} />
                  <h2 className="text-lg font-medium">{config.label} Processes</h2>
                  <Badge variant="secondary" className="ml-2">{processes.length}</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {processes.map((process) => (
                    <ProcessCard
                      key={process.id}
                      process={process}
                      onViewDetails={() => handleViewDetails(process)}
                      onStartRun={() => handleStartRun(process)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProcesses.map((process) => (
            <ProcessCard
              key={process.id}
              process={process}
              onViewDetails={() => handleViewDetails(process)}
              onStartRun={() => handleStartRun(process)}
            />
          ))}
        </div>
      )}

      {filteredProcesses.length === 0 && (
        <div className="text-center py-12" data-testid="empty-state">
          <ClipboardList className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-medium mb-2">No processes found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filter criteria.
          </p>
        </div>
      )}

      <ProcessDetailDialog
        process={selectedProcess}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        onStartRun={() => {
          setDetailDialogOpen(false);
          if (selectedProcess) {
            handleStartRun(selectedProcess);
          }
        }}
      />

      <StartRunDialog
        process={processToStart}
        open={startRunDialogOpen}
        onOpenChange={setStartRunDialogOpen}
      />
    </div>
  );
}
