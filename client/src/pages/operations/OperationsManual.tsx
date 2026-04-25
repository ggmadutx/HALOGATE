import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { format, addDays } from "date-fns";
const halogateLogoUrl = "/images/halogate-logo.jpg";
import {
  Moon,
  Shield,
  Bell,
  Coffee,
  Lock,
  Sun,
  Sunset,
  Calendar,
  Users,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ClipboardCheck,
  MessageSquare,
  TrendingUp,
  Target,
  ChevronRight,
  Play,
  RefreshCw,
  Download,
  Search,
  BookOpen,
  FileText,
  Printer,
  Zap,
  Server,
  Database,
  Key,
  AlertCircle,
  Phone,
  Mail,
  ExternalLink,
  Copy,
  Check,
  Activity,
  Link,
  UserCog,
  Network,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Settings,
} from "lucide-react";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "lead" | "engineer" | "analyst";
  avatarInitials: string;
}

interface RotationAssignment {
  weekStart: string;
  weekEnd: string;
  primary: TeamMember;
  secondary: TeamMember;
  off: TeamMember;
}

interface ChecklistItem {
  id: string;
  label: string;
  description: string;
  category: string;
  completedBy: string | null;
  completedAt: string | null;
  requiredRole: string;
}

interface DailyChecklist {
  date: string;
  items: ChecklistItem[];
  handoffMessage: string | null;
  handoffPostedBy: string | null;
  handoffPostedAt: string | null;
  systemStatus: "green" | "yellow" | "red";
  knownIssues: string[];
}

interface GoldenRule {
  id: string;
  title: string;
  description: string;
  icon: string;
}

interface FireDrillScenario {
  id: string;
  name: string;
  description: string;
  frequency: string;
}

interface FireDrillResult {
  id: string;
  scenarioName: string;
  conductedAt: string;
  conductedBy: string;
  participants: string[];
  passed: boolean;
  notes: string;
  improvementsIdentified: string[];
}

interface QuickReference {
  id: string;
  title: string;
  category: string;
  content: string;
  icon: typeof Shield;
  commands?: string[];
}

interface Runbook {
  id: string;
  title: string;
  category: string;
  description: string;
  steps: { step: number; action: string; notes?: string }[];
  lastUpdated: string;
}

interface TableHealth {
  tableName: string;
  deadTuples: number;
  liveRows: number;
  deadTupleRatio: number;
  lastAutoVacuum: string | null;
  lastAnalyze: string | null;
  indexBloatPercent: number;
  tableSize: string;
  indexSize: string;
  recommendedActions: string[];
}

interface IndexHealth {
  indexName: string;
  tableName: string;
  sizeHuman: string;
  indexScans: number;
  bloatEstimate: number;
  isUnused: boolean;
  recommendation: string;
}

interface DatabaseHealth {
  summary: {
    totalTables: number;
    tablesNeedingVacuum: number;
    totalIndexes: number;
    indexesNeedingReindex: number;
    unusedIndexes: number;
    overallHealth: "healthy" | "warning" | "critical";
  };
  tables: TableHealth[];
  indexes: IndexHealth[];
  lastCheckedAt: string;
}

interface TenantSLAStatus {
  tenantId: string;
  tenantName: string;
  subscriptionTier: string;
  monthlyUptimeSLA: number;
  currentUptime: number;
  incidentsThisMonth: number;
  creditsIssued: number;
  isBreached: boolean;
}

interface SLAStatus {
  summary: {
    totalTenants: number;
    breachedSLAs: number;
    activeIncidents: number;
    totalCreditsIssued: number;
  };
  tenants: TenantSLAStatus[];
  recentIncidents: any[];
  lastUpdatedAt: string;
}

interface DeploymentState {
  deployment: {
    currentVersion: string;
    previousVersion: string;
    deploymentTime: string;
    schemaVersion: string;
    dataMigrationStatus: string;
    rollbackWindow: number;
    canRollback: boolean;
    rollbackReason: string | null;
    fixForwardRequired: boolean;
    hotfixPending: boolean;
  };
  rollbackCriteria: {
    maxRollbackWindow: number;
    dataWritesThreshold: number;
    schemaChangeType: string;
    requiresVPApproval: boolean;
  };
  riskAssessment: {
    riskLevel: "low" | "medium" | "high" | "critical";
    factors: string[];
    recommendation: string;
  };
}

interface IncidentTemplate {
  id: string;
  name: string;
  timing: string;
  subject: string;
  body: string;
  audience: string;
  variables: string[];
}

const quickReferences: QuickReference[] = [
  {
    id: "escalation",
    title: "Escalation Matrix",
    category: "contacts",
    icon: Phone,
    content: "Priority-based escalation paths for incidents",
    commands: [
      "P1 Critical: Direct message to on-call team member",
      "P2 High: Email ops team + follow up in 15 min",
      "P3 Medium: Create issue in project tracker",
      "P4 Low: Add to next sprint planning",
    ],
  },
  {
    id: "healthcheck",
    title: "Quick Health Check",
    category: "commands",
    icon: Server,
    content: "Essential health check commands",
    commands: [
      "curl -s $PLATFORM_DOMAIN/health",
      "Check platform deployment status in dashboard",
      "Review application logs in centralized logging",
      "Monitor database via infrastructure dashboard",
    ],
  },
  {
    id: "database",
    title: "Database Quick Ref",
    category: "commands",
    icon: Database,
    content: "Common database operations (PostgreSQL)",
    commands: [
      "Access database console for query execution",
      "Check connection pool status in monitoring dashboard",
      "Review automated backups in backup service",
    ],
  },
  {
    id: "secrets",
    title: "Secrets Management",
    category: "security",
    icon: Key,
    content: "Environment variables and secrets",
    commands: [
      "Secrets stored in secure environment variables",
      "Rotate via platform administration dashboard",
      "NEVER log secrets - use environment variables",
    ],
  },
  {
    id: "alerts",
    title: "Alert Response",
    category: "incidents",
    icon: AlertCircle,
    content: "Standard alert response procedures",
    commands: [
      "1. Check platform health dashboard",
      "2. Review recent deployment history",
      "3. Check database connectivity and health",
      "4. Escalate to team lead if >15 min",
    ],
  },
  {
    id: "ecosystem-sync",
    title: "Ecosystem Synchronization",
    category: "architecture",
    icon: Network,
    content: "Event-driven architecture with 26 event types across 8 categories",
    commands: [
      "Components: Events, Health Calculator, Notification Bridge",
      "Components: Activity Logger, Feature Sync, Cross-Portal Events",
      "Health Thresholds: Healthy>=70, At-Risk>=50, Critical<50",
      "Console logs: [PlatformEvent], [HealthCalculator], [NotificationBridge]",
    ],
  },
  {
    id: "staff-management",
    title: "Staff Management (IAM)",
    category: "security",
    icon: UserCog,
    content: "Platform staff access control and lifecycle management",
    commands: [
      "Roles: Owner (full access), Operator (ops), Readonly (view only)",
      "Owner only: canManageStaff, canAccessKMS, canModifySettings",
      "Staff events: created, role_changed, deactivated, reactivated",
      "Self-modification of role is blocked for all users",
    ],
  },
  {
    id: "event-types",
    title: "Platform Event Types",
    category: "architecture",
    icon: Activity,
    content: "26 event types for compliance, policy, consent, and more",
    commands: [
      "DSAR: submitted, completed, overdue",
      "Policy: created, approved, updated",
      "Consent: recorded, withdrawn",
      "Staff: created, role_changed, deactivated, reactivated",
    ],
  },
  {
    id: "role-based-dashboard",
    title: "Role-Based Dashboard",
    category: "architecture",
    icon: UserCog,
    content: "10 user roles with personalized dashboard experiences",
    commands: [
      "Roles: DPO, Compliance Officer, Auditor, Security Architect",
      "Roles: Privacy Manager, Privacy Analyst, Data Steward",
      "Roles: Executive Sponsor, Department Owner, General User",
      "7 presets: privacy_officer, compliance_manager, audit_prep, etc.",
      "Today's Focus widget shows role-specific priority metrics",
    ],
  },
  {
    id: "workflow-modes",
    title: "Workflow Mode Operations",
    category: "architecture",
    icon: Activity,
    content: "5 workflow modes for specialized compliance tasks",
    commands: [
      "Modes: Audit Prep, Incident Response, DSAR Processing",
      "Modes: Policy Review, Vendor Assessment",
      "Desktop: Fixed panel on right side (w-80)",
      "Mobile: Auto-minimizes to FAB trigger button",
      "WorkflowContextPanel provides contextual guidance",
    ],
  },
  {
    id: "mission-control-api",
    title: "Mission Control API",
    category: "commands",
    icon: Server,
    content: "API endpoints for dashboard personalization",
    commands: [
      "GET /api/mission-control/focus - Today's Focus metrics",
      "GET /api/mission-control/workflow-context - Active workflow data",
      "PATCH /api/mission-control/preferences - Save user preferences",
      "Returns role-specific counts: DSARs, incidents, controls, policies",
    ],
  },
  {
    id: "ai-trust-governance",
    title: "AI Trust & Governance",
    category: "architecture",
    icon: Activity,
    content: "AI agent compliance monitoring across 10 frameworks",
    commands: [
      "GET /api/ai-agent-governance/trust-dashboard - Tenant trust metrics",
      "GET /api/ai-agent-governance/trust-dashboard/global - Admin platform-wide view",
      "GET /api/ai-agent-governance/trust-dashboard/partner - Partner cross-client view",
      "Frameworks: GDPR, CCPA, HIPAA, SOC 2, ISO 27001, NIST CSF, MiCA, DORA, ISO 42001, EU AI Act",
      "Trust Score = control coverage (40%) + low-risk ratio (30%) + assessment freshness (30%)",
    ],
  },
];

const runbooks: Runbook[] = [
  {
    id: "tenant-onboarding",
    title: "Tenant Onboarding",
    category: "operations",
    description: "Steps for onboarding a new tenant to the platform",
    lastUpdated: "2025-12-20",
    steps: [
      {
        step: 1,
        action: "Verify tenant contract and compliance requirements",
        notes: "Check for special data residency needs",
      },
      {
        step: 2,
        action: "Create tenant record in admin dashboard",
        notes: "Use standard naming convention: org-{slug}",
      },
      { step: 3, action: "Provision isolated database schema", notes: "Run platform migrations" },
      {
        step: 4,
        action: "Configure tenant-specific encryption keys",
        notes: "Store in secure vault",
      },
      {
        step: 5,
        action: "Verify automated monitoring is active",
        notes: "Check Morning Pulse dashboard",
      },
      {
        step: 6,
        action: "Send welcome email with admin credentials",
        notes: "Use secure credential sharing",
      },
    ],
  },
  {
    id: "incident-response",
    title: "Incident Response Procedure",
    category: "incidents",
    description: "Standard incident response workflow for P1/P2 incidents",
    lastUpdated: "2025-12-22",
    steps: [
      { step: 1, action: "Acknowledge incident and assess severity", notes: "Use severity matrix" },
      { step: 2, action: "Create incident thread and notify team lead" },
      { step: 3, action: "Assign owner and update stakeholders via email" },
      { step: 4, action: "Investigate root cause while containing blast radius" },
      { step: 5, action: "Implement fix and validate resolution" },
      { step: 6, action: "Post-incident review within 48 hours", notes: "Use blameless format" },
    ],
  },
  {
    id: "key-rotation",
    title: "Encryption Key Rotation",
    category: "security",
    description: "Quarterly encryption key rotation procedure",
    lastUpdated: "2025-12-15",
    steps: [
      { step: 1, action: "Schedule maintenance window (off-peak hours)" },
      { step: 2, action: "Generate new keys via Cloud KMS dashboard" },
      {
        step: 3,
        action: "Run key rotation script with --dry-run flag",
        notes: "Verify affected records",
      },
      { step: 4, action: "Execute rotation with dual-key period (24h)" },
      { step: 5, action: "Verify all data accessible with new keys" },
      { step: 6, action: "Archive old keys (do not delete for 90 days)" },
      { step: 7, action: "Update rotation log and notify compliance team" },
    ],
  },
  {
    id: "backup-restore",
    title: "Backup & Restore",
    category: "operations",
    description: "Database backup verification and restore procedures",
    lastUpdated: "2025-12-18",
    steps: [
      { step: 1, action: "Verify backup integrity from automated backup systems" },
      { step: 2, action: "Create instance/branch for restore testing" },
      { step: 3, action: "Run data validation queries on test instance" },
      { step: 4, action: "Document restore time and any issues" },
      { step: 5, action: "Clean up test instance after validation" },
    ],
  },
  {
    id: "dsar-processing",
    title: "DSAR Processing",
    category: "compliance",
    description: "Processing data subject access requests within SLA",
    lastUpdated: "2025-12-21",
    steps: [
      { step: 1, action: "Verify requestor identity", notes: "Minimum 2 verification factors" },
      { step: 2, action: "Log request in DSAR tracking system" },
      { step: 3, action: "Identify all data sources containing subject data" },
      { step: 4, action: "Extract and compile data package" },
      { step: 5, action: "Review for third-party PII that must be redacted" },
      { step: 6, action: "Deliver via secure portal within 30-day SLA" },
      { step: 7, action: "Document completion and archive request" },
    ],
  },
  {
    id: "client-access-provisioning",
    title: "Client Access Provisioning",
    category: "operations",
    description: "Provision platform access for new client users via",
    lastUpdated: "2025-12-25",
    steps: [
      { step: 1, action: "Navigate to Govern > Client Onboarding > Invitations tab" },
      {
        step: 2,
        action: "Click 'Create Invitation' and select the target organization",
        notes: "Organization must exist in system first",
      },
      {
        step: 3,
        action: "Enter user details: email, first name, last name",
        notes: "Email will be used for login identification",
      },
      {
        step: 4,
        action: "Select appropriate role: admin, compliance_officer, auditor, or viewer",
        notes: "Follow principle of least privilege",
      },
      { step: 5, action: "Add optional notes for audit trail purposes" },
      {
        step: 6,
        action: "Submit invitation - system generates 32-character secure token",
        notes: "Token expires in 72 hours by default",
      },
      {
        step: 7,
        action: "Copy invitation link and share via secure channel",
        notes: "Do NOT send via unencrypted email",
      },
      {
        step: 8,
        action: "User receives link, clicks to activate, and authenticates via Platform Auth",
      },
      {
        step: 9,
        action: "Monitor invitation status in dashboard - can revoke or resend as needed",
      },
      { step: 10, action: "Verify user appears in organization member list after acceptance" },
    ],
  },
  {
    id: "staff-management",
    title: "Platform Staff Management",
    category: "admin",
    description: "Managing platform staff accounts, roles, and access (Owner-only",
    lastUpdated: "2025-12-28",
    steps: [
      { step: 1, action: "Navigate to Halogate Admin > Platform > Staff Management" },
      {
        step: 2,
        action: "Review current staff list and their roles (Owner, Operator, Readonly)",
        notes: "Only Owners can manage staff",
      },
      { step: 3, action: "To add staff: Click 'Add Staff Member', enter email and name" },
      {
        step: 4,
        action: "Select appropriate role following principle of least privilege",
        notes: "Operators for daily ops, Readonly for monitoring",
      },
      {
        step: 5,
        action:
          "Staff lifecycle events are automatically logged: created, role_changed, deactivated, reactivated",
      },
      {
        step: 6,
        action: "To deactivate: Click actions menu > Deactivate (cannot deactivate yourself)",
      },
      { step: 7, action: "Deactivated staff cannot access admin portal until reactivated" },
      { step: 8, action: "Review audit trail in activity logs for all staff changes" },
    ],
  },
  {
    id: "ecosystem-monitoring",
    title: "Ecosystem Sync Monitoring",
    category: "admin",
    description: "Monitor the event-driven architecture and troubleshoot synchronization issues",
    lastUpdated: "2025-12-28",
    steps: [
      { step: 2, action: "Check health score calculations via [HealthCalculator] logs" },
      { step: 3, action: "Verify notifications created via [NotificationBridge] logs" },
      { step: 4, action: "Monitor activity logging via [ActivityLogger] entries" },
      {
        step: 5,
        action: "If notifications missing: Check event mapping in notificationBridge.ts",
        notes: "Event may not be mapped",
      },
      {
        step: 6,
        action: "If health score not updating: Verify event type in healthCalculator.ts listeners",
      },
      { step: 7, action: "If activity not appearing: Ensure event type in activityLogger.ts maps" },
      { step: 8, action: "Review 26 event types across 8 categories for complete coverage" },
    ],
  },
  {
    id: "health-score-troubleshooting",
    title: "Health Score Troubleshooting",
    category: "admin",
    description: "Diagnose and resolve organization health score issues",
    lastUpdated: "2025-12-28",
    steps: [
      { step: 1, action: "Check current health score in Tenant Health Monitoring dashboard" },
      {
        step: 2,
        action:
          "Review component weights: Compliance(35%), Training(25%), DataInventory(20%), DSAR(20%)",
      },
      { step: 3, action: "Identify which component is dragging score down" },
      {
        step: 4,
        action: "For Compliance issues: Check policy creation/approval events (+2 to +4 points)",
      },
      { step: 5, action: "For Training issues: Verify completion events (+4) vs overdue (-3)" },
      {
        step: 6,
        action: "For DSAR issues: Review submissions (+1), completions (+3), overdue (-5)",
      },
      {
        step: 7,
        action: "Health thresholds: Healthy>=70, At-Risk>=50, Critical<50",
        notes: "Threshold breaches emit alerts",
      },
      { step: 8, action: "Escalate to engineering if score calculations appear incorrect" },
    ],
  },
  {
    id: "role-based-dashboard-config",
    title: "Role-Based Dashboard Configuration",
    category: "admin",
    description: "Configure",
    lastUpdated: "2026-01-11",
    steps: [
      {
        step: 1,
        action:
          "Understand the 10 available roles: DPO, Compliance Officer, Auditor, Security Architect, Privacy Manager, Privacy Analyst, Data Steward, Executive Sponsor, Department Owner, General User",
      },
      {
        step: 2,
        action:
          "Each role has a RolePersona in roleConfig.ts defining: quickAccessPriority, focusMetrics, defaultPreset, relevantClusters, and workflowModes",
      },
      {
        step: 3,
        action:
          "Dashboard Presets (7 available): privacy_officer, compliance_manager, audit_prep, security_ops, executive, data_steward, general",
        notes: "Users can switch presets via DashboardPresetSelector",
      },
      {
        step: 4,
        action:
          "Today's Focus Widget displays role-specific metrics: dsars_due, incidents_open, controls_pending, policies_review, training_incomplete, evidence_missing, audit_findings, access_reviews, vendor_assessments, consent_rates, dpias_pending, calendar_deadlines",
      },
      {
        step: 5,
        action: "Preferences are persisted via PATCH /api/mission-control/preferences",
        notes: "Stored per-user in database",
      },
      {
        step: 6,
        action:
          "To add a new role: Update ROLE_PERSONAS in roleConfig.ts with complete persona definition",
      },
      {
        step: 7,
        action: "Test role-based views by switching user roles in development environment",
      },
    ],
  },
  {
    id: "workflow-mode-operations",
    title: "Workflow Mode Operations",
    category: "admin",
    description: "Manage the 5 workflow modes for specialized compliance",
    lastUpdated: "2026-01-11",
    steps: [
      {
        step: 1,
        action:
          "5 Workflow Modes: audit_prep, incident_response, dsar_processing, policy_review, vendor_assessment",
        notes: "Plus 'none' for inactive state",
      },
      {
        step: 2,
        action: "WorkflowContextPanel component renders contextual guidance based on active mode",
      },
      {
        step: 3,
        action:
          "Desktop behavior: Fixed panel positioned right-4 top-20, width w-80, with colored border matching mode theme",
      },
      {
        step: 4,
        action:
          "Mobile behavior: Auto-minimizes on first activation to show FAB (floating action button) at bottom-right",
        notes: "FAB at right-4 bottom-20 with h-12 w-12 rounded-full",
      },
      {
        step: 5,
        action:
          "Mode colors: audit_prep=purple, incident_response=red, dsar_processing=blue, policy_review=emerald, vendor_assessment=amber",
      },
      {
        step: 6,
        action:
          "Mode icons: audit_prep=FolderOpen, incident_response=AlertTriangle, dsar_processing=FileSearch, policy_review=Gavel, vendor_assessment=Building2",
      },
      {
        step: 7,
        action: "Workflow data fetched via GET /api/mission-control/workflow-context",
        notes: "Returns progress, actions, and reminders",
      },
      {
        step: 8,
        action:
          "User can toggle minimize state via toggleMinimized function; mobile uses Sheet/Drawer for expanded view",
      },
    ],
  },
  {
    id: "mission-control-api-reference",
    title: "Mission Control API Reference",
    category: "admin",
    description: "API endpoints for dashboard personalization and workflow context",
    lastUpdated: "2026-01-11",
    steps: [
      {
        step: 1,
        action:
          "GET /api/mission-control/focus - Returns Today's Focus metrics aggregated from real data",
        notes: "Requires authentication, uses orgProfileId from user",
      },
      {
        step: 2,
        action:
          "Focus metrics include: dsars_due (pending DSARs due within 48h), incidents_open, controls_pending, policies_review (due within 7 days), training_incomplete, audit_findings",
      },
      {
        step: 3,
        action: "Each metric returns { count: number, trend?: 'up' | 'down' | 'stable' }",
      },
      {
        step: 4,
        action:
          "GET /api/mission-control/workflow-context - Returns active workflow data including progress percentage, pending actions, and contextual reminders",
      },
      {
        step: 5,
        action:
          "PATCH /api/mission-control/preferences - Saves user preferences: selectedPreset, customWidgetOrder, activeWorkflowMode",
        notes: "Preferences stored per-user for persistence across sessions",
      },
      {
        step: 6,
        action:
          "GET /api/mission-control/health - Returns compliance health score with component breakdown (compliance, dataInventory, training, dsar)",
      },
      {
        step: 7,
        action:
          "All endpoints require isAuthenticated middleware and return 400 if orgProfileId is missing",
      },
      { step: 8, action: "Error handling: 500 status with { error: string } on failures" },
    ],
  },
  {
    id: "ai-trust-governance",
    title: "AI Trust & Governance Operations",
    category: "operations",
    description: "Managing AI agent compliance, trust scores, and governance",
    lastUpdated: "2026-03-05",
    steps: [
      {
        step: 1,
        action: "Verify AI agents are seeded for each organization",
        notes:
          "POST /api/ai-agent-governance/seed — creates 5 default agents with control mappings",
      },
      {
        step: 2,
        action: "Check trust dashboard loads correctly for all 3 portal views",
        notes:
          "Tenant: /ai-trust-dashboard, Admin: /halogate-admin/ai-trust-governance, Partner: /partner/ai-overview",
      },
      {
        step: 3,
        action: "Verify framework coverage shows 10 frameworks",
        notes: "GDPR, CCPA, HIPAA, SOC 2, ISO 27001, NIST CSF, MiCA, DORA, ISO 42001, EU AI Act",
      },
      {
        step: 4,
        action:
          "Confirm audit event expandable panels show input/output/data accessed/accountable user",
        notes: "Click any audit event row to expand detail panel",
      },
      {
        step: 5,
        action: "Check trust score formula returns valid 0-100 score",
        notes:
          "Formula: control coverage (40%) + low-risk ratio (30%) + assessment freshness (30%)",
      },
      {
        step: 6,
        action: "Re-seed existing orgs if new frameworks added (ISO 42001, EU AI Act)",
        notes: "Seed endpoint checks for existing agents and adds missing control mappings",
      },
    ],
  },
];

const runbookCategories = [
  { id: "operations", name: "Operations", icon: Server },
  { id: "incidents", name: "Incidents", icon: AlertCircle },
  { id: "security", name: "Security", icon: Shield },
  { id: "compliance", name: "Compliance", icon: FileText },
  { id: "admin", name: "Admin & Platform", icon: UserCog },
];

const iconMap: Record<string, React.ReactNode> = {
  moon: <Moon className="h-5 w-5" />,
  shield: <Shield className="h-5 w-5" />,
  bell: <Bell className="h-5 w-5" />,
  coffee: <Coffee className="h-5 w-5" />,
  lock: <Lock className="h-5 w-5" />,
};

export default function OperationsManual() {
  const { toast } = useToast();
  const today = format(new Date(), "yyyy-MM-dd");
  const [selectedDate, setSelectedDate] = useState(today);
  const [handoffMessage, setHandoffMessage] = useState("");
  const [handoffStatus, setHandoffStatus] = useState<"green" | "yellow" | "red">("green");
  const [knownIssues, setKnownIssues] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [drillDialogOpen, setDrillDialogOpen] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<FireDrillScenario | null>(null);
  const [drillNotes, setDrillNotes] = useState("");
  const [drillPassed, setDrillPassed] = useState(true);

  const [selectedTemplate, setSelectedTemplate] = useState<IncidentTemplate | null>(null);
  const [templateVariables, setTemplateVariables] = useState<Record<string, string>>({});
  const [hotfixReason, setHotfixReason] = useState("");

  const {
    data: teamData,
    isLoading: teamLoading,
    isError: teamError,
  } = useQuery<{
    roster: TeamMember[];
    currentRotation: RotationAssignment;
    rotationSchedule: RotationAssignment[];
  }>({
    queryKey: ["/api/platform/ops-manual/team"],
  });

  const {
    data: rulesData,
    isLoading: rulesLoading,
    isError: rulesError,
  } = useQuery<{ rules: GoldenRule[] }>({
    queryKey: ["/api/platform/ops-manual/golden-rules"],
  });

  const {
    data: checklistData,
    isLoading: checklistLoading,
    refetch: refetchChecklist,
  } = useQuery<DailyChecklist>({
    queryKey: ["/api/platform/ops-manual/checklist", selectedDate],
  });

  const {
    data: statsData,
    isLoading: statsLoading,
    isError: statsError,
  } = useQuery<{
    checklistCompletionRate: number;
    avgHandoffTime: string;
    fireDrillsCompleted: number;
    consecutiveGreenDays: number;
  }>({
    queryKey: ["/api/platform/ops-manual/stats"],
  });

  const {
    data: drillsData,
    isLoading: drillsLoading,
    refetch: refetchDrills,
  } = useQuery<{
    scenarios: FireDrillScenario[];
    history: FireDrillResult[];
  }>({
    queryKey: ["/api/platform/ops-manual/fire-drills"],
  });

  const {
    data: dbHealth,
    isLoading: dbLoading,
    refetch: refetchDb,
  } = useQuery<DatabaseHealth>({
    queryKey: ["/api/platform/database/health"],
  });

  const {
    data: slaStatus,
    isLoading: slaLoading,
    refetch: refetchSla,
  } = useQuery<SLAStatus>({
    queryKey: ["/api/platform/sla/status"],
  });

  const {
    data: deploymentState,
    isLoading: deployLoading,
    refetch: refetchDeploy,
  } = useQuery<DeploymentState>({
    queryKey: ["/api/platform/deployment/state"],
  });

  const { data: templatesData } = useQuery<{ templates: IncidentTemplate[] }>({
    queryKey: ["/api/platform/incident/templates"],
  });

  const completeMutation = useMutation({
    mutationFn: async ({ itemId }: { itemId: string }) => {
      return apiRequest("POST", `/api/platform/ops-manual/checklist/${selectedDate}/complete`, {
        itemId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/platform/ops-manual/checklist", selectedDate],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/ops-manual/stats"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to complete checklist item",
        variant: "destructive",
      });
    },
  });

  const uncompleteMutation = useMutation({
    mutationFn: async ({ itemId }: { itemId: string }) => {
      return apiRequest("POST", `/api/platform/ops-manual/checklist/${selectedDate}/uncomplete`, {
        itemId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/platform/ops-manual/checklist", selectedDate],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/ops-manual/stats"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update checklist item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handoffMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/platform/ops-manual/handoff", {
        date: selectedDate,
        message: handoffMessage,
        systemStatus: handoffStatus,
        knownIssues: knownIssues.split("\n").filter(Boolean),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/platform/ops-manual/checklist", selectedDate],
      });
      toast({
        title: "Handoff Posted",
        description: "Your end-of-day handoff has been recorded.",
      });
      setHandoffMessage("");
      setKnownIssues("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to post handoff. Please try again.",
        variant: "destructive",
      });
    },
  });

  const drillMutation = useMutation({
    mutationFn: async (drill: {
      scenarioId: string;
      scenarioName: string;
      passed: boolean;
      notes: string;
    }) => {
      return apiRequest("POST", "/api/platform/ops-manual/fire-drills", drill);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/ops-manual/fire-drills"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/ops-manual/stats"] });
      setDrillDialogOpen(false);
      setSelectedScenario(null);
      setDrillNotes("");
      setDrillPassed(true);
      toast({
        title: "Fire Drill Recorded",
        description: "The drill results saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record fire drill. Please try again.",
        variant: "destructive",
      });
    },
  });

  const initiateHotfixMutation = useMutation({
    mutationFn: async (reason: string) => {
      return apiRequest("POST", "/api/platform/deployment/hotfix", { reason });
    },
    onSuccess: () => {
      toast({
        title: "Hotfix Initiated",
        description: "Emergency deployment pipeline activated",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/deployment/state"] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Initiate Hotfix",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const renderTemplateMutation = useMutation({
    mutationFn: async ({
      templateId,
      variables,
    }: {
      templateId: string;
      variables: Record<string, string>;
    }) => {
      const response = await apiRequest(
        "POST",
        `/api/platform/incident/templates/${templateId}/render`,
        { variables },
      );
      return response.json();
    },
    onSuccess: (data: any) => {
      navigator.clipboard.writeText(data.rendered);
      toast({
        title: "Template Rendered",
        description: "Message copied to clipboard",
      });
    },
  });

  const openDrillDialog = (scenario: FireDrillScenario) => {
    setSelectedScenario(scenario);
    setDrillNotes("");
    setDrillPassed(true);
    setDrillDialogOpen(true);
  };

  const handleRunDrill = () => {
    if (!selectedScenario) return;
    drillMutation.mutate({
      scenarioId: selectedScenario.id,
      scenarioName: selectedScenario.name,
      passed: drillPassed,
      notes: drillNotes || "Drill completed",
    });
  };

  const handleToggleItem = (item: ChecklistItem) => {
    if (item.completedBy) {
      uncompleteMutation.mutate({ itemId: item.id });
    } else {
      completeMutation.mutate({ itemId: item.id });
    }
  };

  const handleCopyCommand = async (command: string, id: string) => {
    await navigator.clipboard.writeText(command);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({
      title: "Copied",
      description: "Command copied to clipboard",
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Content copied to clipboard",
    });
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case "low":
        return (
          <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
            Low Risk
          </Badge>
        );
      case "medium":
        return (
          <Badge
            variant="outline"
            className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30"
          >
            Medium Risk
          </Badge>
        );
      case "high":
        return (
          <Badge
            variant="outline"
            className="bg-orange-500/10 text-orange-600 border-orange-500/30"
          >
            High Risk
          </Badge>
        );
      case "critical":
        return <Badge variant="destructive">Critical Risk</Badge>;
      default:
        return <Badge variant="secondary">{level}</Badge>;
    }
  };

  const getHealthBadge = (health: string) => {
    switch (health) {
      case "healthy":
        return (
          <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Healthy
          </Badge>
        );
      case "warning":
        return (
          <Badge
            variant="outline"
            className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30"
          >
            <AlertTriangle className="w-3 h-3 mr-1" />
            Warning
          </Badge>
        );
      case "critical":
        return (
          <Badge variant="destructive">
            <XCircle className="w-3 h-3 mr-1" />
            Critical
          </Badge>
        );
      default:
        return <Badge variant="secondary">{health}</Badge>;
    }
  };

  const handleDownloadManual = () => {
    const manualContent = generateManualMarkdown();
    const blob = new Blob([manualContent], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `halogate-ops-manual-${format(new Date(), "yyyy-MM-dd")}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({
      title: "Manual Downloaded",
      description: "The Operations Manual exported for version",
    });
  };

  const handleDownloadPDF = async () => {
    try {
      toast({
        title: "Generating PDF",
        description: "Please wait while the manual is being prepared...",
      });

      const response = await fetch("/api/platform/ops-manual/pdf/download", {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to generate PDF");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Halogate-Operations-Manual-v1.0.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "PDF Downloaded",
        description: "Operations Manual exported successfully.",
      });
    } catch (error) {
      toast({
        title: "PDF Generation Failed",
        description: "Unable to generate PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePrintSection = (sectionId: string) => {
    toast({
      title: "Print Prepared",
      description: `${sectionId}section ready for printing. Use Ctrl+P`,
    });
  };

  const generateManualMarkdown = () => {
    const sections = [
      "# Halogate Operations Manual",
      "",
      `Generated: ${format(new Date(), "PPpp")}`,
      "",
      "## Quick Reference",
      ...quickReferences
        .map((ref) => [
          `### ${ref.title}`,
          ref.content,
          ...(ref.commands || []).map((cmd) => `- \`${cmd}\``),
          "",
        ])
        .flat(),
      "## Runbooks",
      ...runbooks
        .map((rb) => [
          `### ${rb.title}`,
          rb.description,
          "",
          ...rb.steps.map((s) => `${s.step}. ${s.action}${s.notes ? ` _(${s.notes})_` : ""}`),
          "",
        ])
        .flat(),
    ];
    return sections.join("\n");
  };

  const filteredQuickRefs = useMemo(() => {
    if (!searchQuery.trim()) return quickReferences;
    const query = searchQuery.toLowerCase();
    return quickReferences.filter(
      (ref) =>
        ref.title.toLowerCase().includes(query) ||
        ref.content.toLowerCase().includes(query) ||
        ref.commands?.some((cmd) => cmd.toLowerCase().includes(query)),
    );
  }, [searchQuery]);

  const filteredRunbooks = useMemo(() => {
    if (!searchQuery.trim()) return runbooks;
    const query = searchQuery.toLowerCase();
    return runbooks.filter(
      (rb) =>
        rb.title.toLowerCase().includes(query) ||
        rb.description.toLowerCase().includes(query) ||
        rb.steps.some((s) => s.action.toLowerCase().includes(query)),
    );
  }, [searchQuery]);

  const morningProgress = useMemo(() => {
    const items = checklistData?.items.filter((i) => i.category === "morning_pulse") || [];
    const completed = items.filter((i) => i.completedBy).length;
    return {
      completed,
      total: items.length,
      percentage: items.length ? (completed / items.length) * 100 : 0,
    };
  }, [checklistData]);

  const middayProgress = useMemo(() => {
    const items = checklistData?.items.filter((i) => i.category === "midday_drift") || [];
    const completed = items.filter((i) => i.completedBy).length;
    return {
      completed,
      total: items.length,
      percentage: items.length ? (completed / items.length) * 100 : 0,
    };
  }, [checklistData]);

  const eodProgress = useMemo(() => {
    const items = checklistData?.items.filter((i) => i.category === "end_of_day") || [];
    const completed = items.filter((i) => i.completedBy).length;
    return {
      completed,
      total: items.length,
      percentage: items.length ? (completed / items.length) * 100 : 0,
    };
  }, [checklistData]);

  return (
    <div className="flex flex-col h-full">
      {" "}
      <ScrollArea className="flex-1">
        {" "}
        <div className="space-y-6">
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div className="flex items-center gap-4">
              {" "}
              <img
                src={halogateLogoUrl}
                alt="Halogate"
                className="h-12 w-12 rounded-lg object-cover"
              />{" "}
              <div>
                {" "}
                <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
                  {" "}
                  Operations Hub
                </h1>{" "}
                <p className="text-muted-foreground">Unified platform operations, runbooks</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2 flex-wrap">
              {" "}
              <div className="relative">
                {" "}
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                <Input
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-48"
                  data-testid="input-search"
                />{" "}
              </div>{" "}
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadManual}
                data-testid="button-download-md"
              >
                {" "}
                <Download className="h-4 w-4 mr-2" /> Export MD
              </Button>{" "}
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadPDF}
                data-testid="button-download-pdf"
              >
                {" "}
                <FileText className="h-4 w-4 mr-2" /> Export PDF
              </Button>{" "}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  refetchDb();
                  refetchSla();
                  refetchDeploy();
                }}
                data-testid="button-refresh-all"
              >
                {" "}
                <RefreshCw className="h-4 w-4 mr-2" /> Refresh
              </Button>{" "}
            </div>{" "}
          </div>{" "}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {" "}
            <Card>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-green-500/10">
                    {" "}
                    <CheckCircle2 className="h-5 w-5 text-green-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Checklist Rate</p>{" "}
                    {statsLoading ? (
                      <Skeleton className="h-8 w-16" />
                    ) : (
                      <p className="text-2xl font-bold" data-testid="text-checklist-rate">
                        {" "}
                        {statsData?.checklistCompletionRate ?? 0}%
                      </p>
                    )}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-emerald-500/10">
                    {" "}
                    <TrendingUp className="h-5 w-5 text-emerald-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Green Days</p>{" "}
                    {statsLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      <p className="text-2xl font-bold" data-testid="text-green-days">
                        {" "}
                        {statsData?.consecutiveGreenDays ?? 0}
                      </p>
                    )}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-orange-500/10">
                    {" "}
                    <Flame className="h-5 w-5 text-orange-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Fire Drills</p>{" "}
                    {statsLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      <p className="text-2xl font-bold" data-testid="text-fire-drills">
                        {" "}
                        {statsData?.fireDrillsCompleted ?? 0}
                      </p>
                    )}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-blue-500/10">
                    {" "}
                    <Sunset className="h-5 w-5 text-blue-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Avg Handoff</p>{" "}
                    {statsLoading ? (
                      <Skeleton className="h-8 w-16" />
                    ) : (
                      <p className="text-2xl font-bold" data-testid="text-avg-handoff">
                        {" "}
                        {statsData?.avgHandoffTime ?? "16:45"}
                      </p>
                    )}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Tabs defaultValue="quick-ref" className="space-y-4">
            {" "}
            <TabsList className="grid w-full grid-cols-6" data-testid="tabs-ops-manual">
              {" "}
              <TabsTrigger value="quick-ref" data-testid="tab-quick-ref">
                {" "}
                <Zap className="h-4 w-4 mr-2" /> Quick Ref
              </TabsTrigger>{" "}
              <TabsTrigger value="runbooks" data-testid="tab-runbooks">
                {" "}
                <BookOpen className="h-4 w-4 mr-2" /> Runbooks
              </TabsTrigger>{" "}
              <TabsTrigger value="daily" data-testid="tab-daily">
                {" "}
                <ClipboardCheck className="h-4 w-4 mr-2" /> Daily Ops
              </TabsTrigger>{" "}
              <TabsTrigger value="platform" data-testid="tab-platform">
                {" "}
                <Server className="h-4 w-4 mr-2" /> Platform
              </TabsTrigger>{" "}
              <TabsTrigger value="incidents" data-testid="tab-incidents">
                {" "}
                <Flame className="h-4 w-4 mr-2" /> Incidents
              </TabsTrigger>{" "}
              <TabsTrigger value="team" data-testid="tab-team">
                {" "}
                <Users className="h-4 w-4 mr-2" /> Team
              </TabsTrigger>{" "}
            </TabsList>{" "}
            <TabsContent value="quick-ref" className="space-y-4">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle data-testid="text-quick-ref-title">
                        Quick Reference Guides
                      </CardTitle>{" "}
                      <CardDescription>Essential commands, contacts</CardDescription>{" "}
                    </div>{" "}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePrintSection("quick-ref")}
                      data-testid="button-print-quick-ref"
                    >
                      {" "}
                      <Printer className="h-4 w-4 mr-2" /> Print
                    </Button>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {" "}
                    {filteredQuickRefs.map((ref) => {
                      const RefIcon = ref.icon;
                      return (
                        <Card
                          key={ref.id}
                          className="border"
                          data-testid={`card-quick-ref-${ref.id}`}
                        >
                          {" "}
                          <CardHeader className="pb-2">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <div className="p-2 rounded-lg bg-primary/10">
                                {" "}
                                <RefIcon className="h-4 w-4 text-primary" />{" "}
                              </div>{" "}
                              <CardTitle className="text-base">{ref.title}</CardTitle>{" "}
                            </div>{" "}
                            <CardDescription className="text-sm">
                              {ref.content}
                            </CardDescription>{" "}
                          </CardHeader>{" "}
                          <CardContent>
                            {" "}
                            {ref.commands && (
                              <div className="space-y-2">
                                {" "}
                                {ref.commands.map((cmd, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between gap-2 p-2 rounded bg-muted font-mono text-xs"
                                  >
                                    {" "}
                                    <code className="flex-1 truncate">{cmd}</code>{" "}
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6 shrink-0"
                                      onClick={() => handleCopyCommand(cmd, `${ref.id}-${idx}`)}
                                      data-testid={`button-copy-${ref.id}-${idx}`}
                                    >
                                      {" "}
                                      {copiedId === `${ref.id}-${idx}` ? (
                                        <Check className="h-3 w-3 text-green-500" />
                                      ) : (
                                        <Copy className="h-3 w-3" />
                                      )}
                                    </Button>{" "}
                                  </div>
                                ))}
                              </div>
                            )}
                          </CardContent>{" "}
                        </Card>
                      );
                    })}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </TabsContent>{" "}
            <TabsContent value="runbooks" className="space-y-4">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle data-testid="text-runbooks-title">
                        Operational Runbooks
                      </CardTitle>{" "}
                      <CardDescription>
                        Step-by-step procedures for common operations
                      </CardDescription>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Badge variant="outline" data-testid="badge-runbook-count">
                        {" "}
                        {filteredRunbooks.length} runbooks
                      </Badge>{" "}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePrintSection("runbooks")}
                        data-testid="button-print-runbooks"
                      >
                        {" "}
                        <Printer className="h-4 w-4 mr-2" /> Print All
                      </Button>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Accordion type="single" collapsible className="space-y-2">
                    {" "}
                    {runbookCategories.map((category) => {
                      const categoryRunbooks = filteredRunbooks.filter(
                        (rb) => rb.category === category.id,
                      );
                      if (categoryRunbooks.length === 0) return null;

                      const CategoryIcon = category.icon;
                      return (
                        <AccordionItem
                          key={category.id}
                          value={category.id}
                          className="border rounded-lg px-4"
                        >
                          {" "}
                          <AccordionTrigger
                            className="hover:no-underline"
                            data-testid={`accordion-category-${category.id}`}
                          >
                            {" "}
                            <div className="flex items-center gap-3">
                              {" "}
                              <div className="p-2 rounded-lg bg-muted">
                                {" "}
                                <CategoryIcon className="h-5 w-5" />{" "}
                              </div>{" "}
                              <div className="text-left">
                                {" "}
                                <p className="font-semibold">{category.name}</p>{" "}
                                <p className="text-sm text-muted-foreground font-normal">
                                  {" "}
                                  {categoryRunbooks.length} runbook
                                  {categoryRunbooks.length !== 1 ? "s" : ""}
                                </p>{" "}
                              </div>{" "}
                            </div>
                          </AccordionTrigger>{" "}
                          <AccordionContent>
                            {" "}
                            <div className="space-y-4 pt-4">
                              {" "}
                              {categoryRunbooks.map((runbook) => (
                                <Card
                                  key={runbook.id}
                                  className="border"
                                  data-testid={`card-runbook-${runbook.id}`}
                                >
                                  {" "}
                                  <CardHeader className="pb-2">
                                    {" "}
                                    <div className="flex items-center justify-between gap-2">
                                      {" "}
                                      <CardTitle className="text-base">
                                        {runbook.title}
                                      </CardTitle>{" "}
                                      <Badge variant="secondary" className="text-xs">
                                        {" "}
                                        Updated {runbook.lastUpdated}
                                      </Badge>{" "}
                                    </div>{" "}
                                    <CardDescription>{runbook.description}</CardDescription>{" "}
                                  </CardHeader>{" "}
                                  <CardContent>
                                    {" "}
                                    <div className="space-y-2">
                                      {" "}
                                      {runbook.steps.map((step) => (
                                        <div
                                          key={step.step}
                                          className="flex items-start gap-3 p-2 rounded bg-muted/50"
                                          data-testid={`runbook-step-${runbook.id}-${step.step}`}
                                        >
                                          {" "}
                                          <div className="flex items-center justify-center h-6 w-6 rounded-full bg-primary text-primary-foreground text-xs font-bold shrink-0">
                                            {" "}
                                            {step.step}
                                          </div>{" "}
                                          <div className="flex-1">
                                            {" "}
                                            <p className="text-sm">{step.action}</p>{" "}
                                            {step.notes && (
                                              <p className="text-xs text-muted-foreground mt-1">
                                                {" "}
                                                {step.notes}
                                              </p>
                                            )}
                                          </div>{" "}
                                        </div>
                                      ))}
                                    </div>{" "}
                                  </CardContent>{" "}
                                </Card>
                              ))}
                            </div>{" "}
                          </AccordionContent>{" "}
                        </AccordionItem>
                      );
                    })}
                  </Accordion>{" "}
                  {filteredRunbooks.length === 0 && (
                    <div className="text-center py-8">
                      {" "}
                      <Search className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />{" "}
                      <p className="text-muted-foreground mt-4">
                        No runbooks found matching "{searchQuery}"
                      </p>{" "}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>{" "}
            </TabsContent>{" "}
            <TabsContent value="daily" className="space-y-4">
              {" "}
              <div className="flex items-center justify-between gap-4">
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Calendar className="h-5 w-5 text-muted-foreground" />{" "}
                  <Select value={selectedDate} onValueChange={setSelectedDate}>
                    {" "}
                    <SelectTrigger className="w-48" data-testid="select-date">
                      {" "}
                      <SelectValue />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      {Array.from({ length: 7 }).map((_, i) => {
                        const date = format(addDays(new Date(), -i), "yyyy-MM-dd");
                        return (
                          <SelectItem key={date} value={date}>
                            {" "}
                            {format(new Date(date), "EEE, MMM d")}
                            {date === today && " (Today)"}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetchChecklist()}
                  data-testid="button-refresh-checklist"
                >
                  {" "}
                  <RefreshCw className="h-4 w-4 mr-2" /> Refresh
                </Button>{" "}
              </div>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Sun className="h-5 w-5 text-yellow-500" />{" "}
                      <div>
                        {" "}
                        <CardTitle className="text-lg" data-testid="text-morning-pulse-title">
                          Morning Pulse (09:00 - 09:30)
                        </CardTitle>{" "}
                        <CardDescription>
                          Primary On-Call: Do not start coding yet
                        </CardDescription>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Progress
                        value={morningProgress.percentage}
                        className="w-24"
                        data-testid="progress-morning"
                      />{" "}
                      <span
                        className="text-sm text-muted-foreground"
                        data-testid="text-morning-progress"
                      >
                        {" "}
                        {morningProgress.completed}/{morningProgress.total}
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {checklistLoading ? (
                    <div className="space-y-3">
                      {" "}
                      {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-20 w-full" />
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {" "}
                      {checklistData?.items
                        .filter((item) => item.category === "morning_pulse")
                        .map((item) => (
                          <div
                            key={item.id}
                            className={`flex items-start gap-3 p-3 rounded-lg border ${
                              item.completedBy
                                ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900"
                                : ""
                            }`}
                            data-testid={`checklist-item-${item.id}`}
                          >
                            {" "}
                            <Checkbox
                              checked={!!item.completedBy}
                              onCheckedChange={() => handleToggleItem(item)}
                              data-testid={`checkbox-${item.id}`}
                            />{" "}
                            <div className="flex-1">
                              {" "}
                              <p className="font-medium">{item.label}</p>{" "}
                              <p className="text-sm text-muted-foreground">{item.description}</p>{" "}
                              {item.completedBy && (
                                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                                  {" "}
                                  Completed by {item.completedBy} at{" "}
                                  {item.completedAt
                                    ? format(new Date(item.completedAt), "HH:mm")
                                    : ""}
                                </p>
                              )}
                            </div>{" "}
                          </div>
                        ))}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Coffee className="h-5 w-5 text-amber-600" />{" "}
                      <div>
                        {" "}
                        <CardTitle className="text-lg" data-testid="text-midday-title">
                          Mid-Day Drift Check (13:00 - 13:15)
                        </CardTitle>{" "}
                        <CardDescription>
                          Secondary Engineer: Quick sanity check after
                        </CardDescription>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Progress
                        value={middayProgress.percentage}
                        className="w-24"
                        data-testid="progress-midday"
                      />{" "}
                      <span
                        className="text-sm text-muted-foreground"
                        data-testid="text-midday-progress"
                      >
                        {" "}
                        {middayProgress.completed}/{middayProgress.total}
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {checklistLoading ? (
                    <div className="space-y-3">
                      {" "}
                      {[1, 2].map((i) => (
                        <Skeleton key={i} className="h-20 w-full" />
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {" "}
                      {checklistData?.items
                        .filter((item) => item.category === "midday_drift")
                        .map((item) => (
                          <div
                            key={item.id}
                            className={`flex items-start gap-3 p-3 rounded-lg border ${
                              item.completedBy
                                ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900"
                                : ""
                            }`}
                            data-testid={`checklist-item-${item.id}`}
                          >
                            {" "}
                            <Checkbox
                              checked={!!item.completedBy}
                              onCheckedChange={() => handleToggleItem(item)}
                              data-testid={`checkbox-${item.id}`}
                            />{" "}
                            <div className="flex-1">
                              {" "}
                              <p className="font-medium">{item.label}</p>{" "}
                              <p className="text-sm text-muted-foreground">{item.description}</p>{" "}
                              {item.completedBy && (
                                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                                  {" "}
                                  Completed by {item.completedBy} at{" "}
                                  {item.completedAt
                                    ? format(new Date(item.completedAt), "HH:mm")
                                    : ""}
                                </p>
                              )}
                            </div>{" "}
                          </div>
                        ))}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Sunset className="h-5 w-5 text-orange-500" />{" "}
                      <div>
                        {" "}
                        <CardTitle className="text-lg" data-testid="text-eod-title">
                          End-of-Day (16:30 - 17:00)
                        </CardTitle>{" "}
                        <CardDescription>Entire Team: Do not leave a mess for</CardDescription>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Progress
                        value={eodProgress.percentage}
                        className="w-24"
                        data-testid="progress-eod"
                      />{" "}
                      <span
                        className="text-sm text-muted-foreground"
                        data-testid="text-eod-progress"
                      >
                        {" "}
                        {eodProgress.completed}/{eodProgress.total}
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {checklistLoading ? (
                    <div className="space-y-3">
                      {" "}
                      {[1, 2].map((i) => (
                        <Skeleton key={i} className="h-20 w-full" />
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {" "}
                      {checklistData?.items
                        .filter((item) => item.category === "end_of_day")
                        .map((item) => (
                          <div
                            key={item.id}
                            className={`flex items-start gap-3 p-3 rounded-lg border ${
                              item.completedBy
                                ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900"
                                : ""
                            }`}
                            data-testid={`checklist-item-${item.id}`}
                          >
                            {" "}
                            <Checkbox
                              checked={!!item.completedBy}
                              onCheckedChange={() => handleToggleItem(item)}
                              data-testid={`checkbox-${item.id}`}
                            />{" "}
                            <div className="flex-1">
                              {" "}
                              <p className="font-medium">{item.label}</p>{" "}
                              <p className="text-sm text-muted-foreground">{item.description}</p>{" "}
                              {item.completedBy && (
                                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                                  {" "}
                                  Completed by {item.completedBy} at{" "}
                                  {item.completedAt
                                    ? format(new Date(item.completedAt), "HH:mm")
                                    : ""}
                                </p>
                              )}
                            </div>{" "}
                          </div>
                        ))}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>{" "}
              <Separator />{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle data-testid="text-handoff-title">
                    Post End-of-Day Handoff
                  </CardTitle>{" "}
                  <CardDescription>
                    The "Clean Slate" Rule: No active alerts on
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div>
                    {" "}
                    <label className="text-sm font-medium mb-2 block">System Status</label>{" "}
                    <Select
                      value={handoffStatus}
                      onValueChange={(v) => setHandoffStatus(v as "green" | "yellow" | "red")}
                    >
                      {" "}
                      <SelectTrigger data-testid="select-handoff-status">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="green">
                          {" "}
                          <span className="flex items-center gap-2">
                            {" "}
                            <div className="w-3 h-3 rounded-full bg-green-500" /> Green - All
                            Systems Operational
                          </span>{" "}
                        </SelectItem>{" "}
                        <SelectItem value="yellow">
                          {" "}
                          <span className="flex items-center gap-2">
                            {" "}
                            <div className="w-3 h-3 rounded-full bg-yellow-500" /> Yellow - Minor
                            Issues
                          </span>{" "}
                        </SelectItem>{" "}
                        <SelectItem value="red">
                          {" "}
                          <span className="flex items-center gap-2">
                            {" "}
                            <div className="w-3 h-3 rounded-full bg-red-500" /> Red - Critical
                            Issues
                          </span>{" "}
                        </SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <label className="text-sm font-medium mb-2 block">Handoff Message</label>{" "}
                    <Textarea
                      placeholder="Example: System Green"
                      value={handoffMessage}
                      onChange={(e) => setHandoffMessage(e.target.value)}
                      rows={4}
                      data-testid="textarea-handoff-message"
                    />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <label className="text-sm font-medium mb-2 block">
                      Known Issues (one per line)
                    </label>{" "}
                    <Textarea
                      placeholder="Tenant 45 slow exports (ticket #102)&#10;Scheduled maintenance"
                      value={knownIssues}
                      onChange={(e) => setKnownIssues(e.target.value)}
                      rows={3}
                      data-testid="textarea-known-issues"
                    />{" "}
                  </div>{" "}
                  <Button
                    onClick={() => handoffMutation.mutate()}
                    disabled={handoffMutation.isPending || !handoffMessage.trim()}
                    data-testid="button-post-handoff"
                  >
                    {" "}
                    <MessageSquare className="h-4 w-4 mr-2" /> Post Handoff to #halogate-ops
                  </Button>{" "}
                </CardContent>{" "}
              </Card>{" "}
              {checklistData?.handoffMessage && (
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle>Today's Handoff</CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="p-4 rounded-lg border bg-muted/50">
                      {" "}
                      <div className="flex items-center gap-2 mb-2">
                        {" "}
                        <Badge
                          className={
                            checklistData.systemStatus === "green"
                              ? "bg-green-500"
                              : checklistData.systemStatus === "yellow"
                                ? "bg-yellow-500"
                                : "bg-red-500"
                          }
                        >
                          {" "}
                          {checklistData.systemStatus.toUpperCase()}
                        </Badge>{" "}
                        <span className="text-sm text-muted-foreground">
                          {" "}
                          Posted by {checklistData.handoffPostedBy} at{" "}
                          {format(new Date(checklistData.handoffPostedAt!), "HH:mm")}
                        </span>{" "}
                      </div>{" "}
                      <p className="whitespace-pre-wrap">{checklistData.handoffMessage}</p>{" "}
                      {checklistData?.knownIssues?.length > 0 && (
                        <div className="mt-3">
                          {" "}
                          <p className="text-sm font-medium text-muted-foreground mb-1">
                            Known Issues:
                          </p>{" "}
                          <ul className="list-disc list-inside text-sm">
                            {" "}
                            {(checklistData?.knownIssues || []).map((issue, idx) => (
                              <li key={idx}>{issue}</li>
                            ))}
                          </ul>{" "}
                        </div>
                      )}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              )}
            </TabsContent>{" "}
            <TabsContent value="platform" className="space-y-4">
              {" "}
              <Tabs defaultValue="database" className="space-y-4">
                {" "}
                <TabsList>
                  {" "}
                  <TabsTrigger value="database" data-testid="tab-database">
                    {" "}
                    <Database className="w-4 h-4 mr-2" /> Database Hygiene
                  </TabsTrigger>{" "}
                  <TabsTrigger value="sla" data-testid="tab-sla">
                    {" "}
                    <Shield className="w-4 h-4 mr-2" /> SLA Tracking
                  </TabsTrigger>{" "}
                  <TabsTrigger value="deployment" data-testid="tab-deployment">
                    {" "}
                    <Server className="w-4 h-4 mr-2" /> Deployment
                  </TabsTrigger>{" "}
                </TabsList>{" "}
                <TabsContent value="database" className="space-y-4">
                  {" "}
                  {dbLoading ? (
                    <Card>
                      <CardContent className="p-8 text-center text-muted-foreground">
                        Loading database health...
                      </CardContent>
                    </Card>
                  ) : dbHealth ? (
                    <>
                      {" "}
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        {" "}
                        <Card>
                          {" "}
                          <CardContent className="pt-6">
                            {" "}
                            <div className="flex items-center justify-between">
                              {" "}
                              <div>
                                {" "}
                                <p className="text-sm text-muted-foreground">Overall Health</p>{" "}
                                {getHealthBadge(dbHealth.summary.overallHealth)}
                              </div>{" "}
                              <Database className="w-8 h-8 text-muted-foreground" />{" "}
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card>
                          {" "}
                          <CardContent className="pt-6">
                            {" "}
                            <p className="text-sm text-muted-foreground">
                              Tables Needing VACUUM
                            </p>{" "}
                            <p className="text-2xl font-bold">
                              {dbHealth.summary.tablesNeedingVacuum}
                            </p>{" "}
                            <p className="text-xs text-muted-foreground">
                              of {dbHealth.summary.totalTables} tables
                            </p>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card>
                          {" "}
                          <CardContent className="pt-6">
                            {" "}
                            <p className="text-sm text-muted-foreground">
                              Indexes Needing REINDEX
                            </p>{" "}
                            <p className="text-2xl font-bold">
                              {dbHealth.summary.indexesNeedingReindex}
                            </p>{" "}
                            <p className="text-xs text-muted-foreground">
                              of {dbHealth.summary.totalIndexes} indexes
                            </p>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card>
                          {" "}
                          <CardContent className="pt-6">
                            {" "}
                            <p className="text-sm text-muted-foreground">Unused Indexes</p>{" "}
                            <p className="text-2xl font-bold">{dbHealth.summary.unusedIndexes}</p>{" "}
                            <p className="text-xs text-muted-foreground">
                              candidates for removal
                            </p>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card>
                          {" "}
                          <CardContent className="pt-6 flex flex-col gap-2">
                            {" "}
                            <p className="text-sm text-muted-foreground">Generate Script</p>{" "}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                queryClient.fetchQuery({
                                  queryKey: ["/api/platform/database/maintenance-script"],
                                })
                              }
                              data-testid="button-generate-script"
                            >
                              {" "}
                              <FileText className="w-4 h-4 mr-2" /> Maintenance SQL
                            </Button>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                      </div>{" "}
                      <Card>
                        {" "}
                        <CardHeader>
                          {" "}
                          <CardTitle>Table Health</CardTitle>{" "}
                          <CardDescription>
                            Dead tuple ratios and vacuum status
                          </CardDescription>{" "}
                        </CardHeader>{" "}
                        <CardContent>
                          {" "}
                          <ScrollArea className="h-[300px]">
                            {" "}
                            <Table>
                              {" "}
                              <TableHeader>
                                {" "}
                                <TableRow>
                                  {" "}
                                  <TableHead>Table</TableHead> <TableHead>Live Rows</TableHead>{" "}
                                  <TableHead>Dead Tuples</TableHead>{" "}
                                  <TableHead>Dead Ratio</TableHead>{" "}
                                  <TableHead>Last Vacuum</TableHead>{" "}
                                  <TableHead>Actions</TableHead>{" "}
                                </TableRow>{" "}
                              </TableHeader>{" "}
                              <TableBody>
                                {" "}
                                {dbHealth.tables.map((table) => (
                                  <TableRow key={table.tableName}>
                                    {" "}
                                    <TableCell className="font-mono text-sm">
                                      {table.tableName}
                                    </TableCell>{" "}
                                    <TableCell>{table.liveRows.toLocaleString()}</TableCell>{" "}
                                    <TableCell>{table.deadTuples.toLocaleString()}</TableCell>{" "}
                                    <TableCell>
                                      {" "}
                                      <Badge
                                        variant={
                                          table.deadTupleRatio > 5
                                            ? "destructive"
                                            : table.deadTupleRatio > 2
                                              ? "outline"
                                              : "secondary"
                                        }
                                      >
                                        {" "}
                                        {table.deadTupleRatio}%
                                      </Badge>{" "}
                                    </TableCell>{" "}
                                    <TableCell className="text-sm text-muted-foreground">
                                      {" "}
                                      {table.lastAutoVacuum
                                        ? new Date(table.lastAutoVacuum).toLocaleString()
                                        : "Never"}
                                    </TableCell>{" "}
                                    <TableCell>
                                      {" "}
                                      {table.recommendedActions.length > 0 ? (
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() =>
                                            copyToClipboard(table.recommendedActions.join("\n"))
                                          }
                                          data-testid={`button-copy-actions-${table.tableName}`}
                                        >
                                          {" "}
                                          <Copy className="w-3 h-3 mr-1" /> Copy
                                        </Button>
                                      ) : (
                                        <span className="text-sm text-muted-foreground">
                                          None needed
                                        </span>
                                      )}
                                    </TableCell>{" "}
                                  </TableRow>
                                ))}
                              </TableBody>{" "}
                            </Table>{" "}
                          </ScrollArea>{" "}
                        </CardContent>{" "}
                      </Card>{" "}
                      <Card>
                        {" "}
                        <CardHeader>
                          {" "}
                          <CardTitle>Index Health</CardTitle>{" "}
                          <CardDescription>
                            Bloat estimates and usage statistics
                          </CardDescription>{" "}
                        </CardHeader>{" "}
                        <CardContent>
                          {" "}
                          <ScrollArea className="h-[250px]">
                            {" "}
                            <Table>
                              {" "}
                              <TableHeader>
                                {" "}
                                <TableRow>
                                  {" "}
                                  <TableHead>Index Name</TableHead> <TableHead>Table</TableHead>{" "}
                                  <TableHead>Size</TableHead> <TableHead>Scans</TableHead>{" "}
                                  <TableHead>Bloat</TableHead>{" "}
                                  <TableHead>Recommendation</TableHead>{" "}
                                </TableRow>{" "}
                              </TableHeader>{" "}
                              <TableBody>
                                {" "}
                                {dbHealth.indexes.map((idx) => (
                                  <TableRow key={idx.indexName}>
                                    {" "}
                                    <TableCell className="font-mono text-sm">
                                      {idx.indexName}
                                    </TableCell>{" "}
                                    <TableCell>{idx.tableName}</TableCell>{" "}
                                    <TableCell>{idx.sizeHuman}</TableCell>{" "}
                                    <TableCell>{idx.indexScans.toLocaleString()}</TableCell>{" "}
                                    <TableCell>
                                      {" "}
                                      <Badge
                                        variant={
                                          idx.bloatEstimate > 15
                                            ? "destructive"
                                            : idx.bloatEstimate > 10
                                              ? "outline"
                                              : "secondary"
                                        }
                                      >
                                        {" "}
                                        {idx.bloatEstimate.toFixed(1)}%
                                      </Badge>{" "}
                                    </TableCell>{" "}
                                    <TableCell className="text-sm">
                                      {idx.recommendation}
                                    </TableCell>{" "}
                                  </TableRow>
                                ))}
                              </TableBody>{" "}
                            </Table>{" "}
                          </ScrollArea>{" "}
                        </CardContent>{" "}
                      </Card>{" "}
                    </>
                  ) : (
                    <Card>
                      <CardContent className="p-8 text-center text-muted-foreground">
                        Failed to load database health
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>{" "}
                <TabsContent value="sla" className="space-y-4">
                  {" "}
                  {slaLoading ? (
                    <Card>
                      <CardContent className="p-8 text-center text-muted-foreground">
                        Loading SLA status...
                      </CardContent>
                    </Card>
                  ) : slaStatus ? (
                    <>
                      {" "}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {" "}
                        <Card>
                          {" "}
                          <CardContent className="pt-6">
                            {" "}
                            <div className="flex items-center justify-between">
                              {" "}
                              <div>
                                {" "}
                                <p className="text-sm text-muted-foreground">Total Tenants</p>{" "}
                                <p className="text-2xl font-bold">
                                  {slaStatus.summary.totalTenants}
                                </p>{" "}
                              </div>{" "}
                              <Activity className="w-8 h-8 text-muted-foreground" />{" "}
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card
                          className={slaStatus.summary.breachedSLAs > 0 ? "border-destructive" : ""}
                        >
                          {" "}
                          <CardContent className="pt-6">
                            {" "}
                            <div className="flex items-center justify-between">
                              {" "}
                              <div>
                                {" "}
                                <p className="text-sm text-muted-foreground">Breached SLAs</p>{" "}
                                <p className="text-2xl font-bold">
                                  {slaStatus.summary.breachedSLAs}
                                </p>{" "}
                              </div>{" "}
                              <AlertTriangle
                                className={`w-8 h-8 ${slaStatus.summary.breachedSLAs > 0 ? "text-destructive" : "text-muted-foreground"}`}
                              />{" "}
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card>
                          {" "}
                          <CardContent className="pt-6">
                            {" "}
                            <div className="flex items-center justify-between">
                              {" "}
                              <div>
                                {" "}
                                <p className="text-sm text-muted-foreground">
                                  Active Incidents
                                </p>{" "}
                                <p className="text-2xl font-bold">
                                  {slaStatus.summary.activeIncidents}
                                </p>{" "}
                              </div>{" "}
                              <Zap className="w-8 h-8 text-muted-foreground" />{" "}
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card>
                          {" "}
                          <CardContent className="pt-6">
                            {" "}
                            <div className="flex items-center justify-between">
                              {" "}
                              <div>
                                {" "}
                                <p className="text-sm text-muted-foreground">Credits Issued</p>{" "}
                                <p className="text-2xl font-bold">
                                  ${slaStatus.summary.totalCreditsIssued}
                                </p>{" "}
                              </div>{" "}
                              <DollarSign className="w-8 h-8 text-muted-foreground" />{" "}
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                      </div>{" "}
                      <Card>
                        {" "}
                        <CardHeader>
                          {" "}
                          <CardTitle>Tenant SLA Status</CardTitle>{" "}
                          <CardDescription>
                            Current uptime vs SLA commitment for
                          </CardDescription>{" "}
                        </CardHeader>{" "}
                        <CardContent>
                          {" "}
                          <Table>
                            {" "}
                            <TableHeader>
                              {" "}
                              <TableRow>
                                {" "}
                                <TableHead>Tenant</TableHead> <TableHead>Tier</TableHead>{" "}
                                <TableHead>SLA Target</TableHead>{" "}
                                <TableHead>Current Uptime</TableHead> <TableHead>Status</TableHead>{" "}
                                <TableHead>Incidents</TableHead> <TableHead>Credits</TableHead>{" "}
                              </TableRow>{" "}
                            </TableHeader>{" "}
                            <TableBody>
                              {" "}
                              {slaStatus.tenants.map((tenant) => (
                                <TableRow
                                  key={tenant.tenantId}
                                  className={tenant.isBreached ? "bg-destructive/5" : ""}
                                >
                                  {" "}
                                  <TableCell className="font-medium">
                                    {tenant.tenantName}
                                  </TableCell>{" "}
                                  <TableCell>
                                    {" "}
                                    <Badge variant="outline">{tenant.subscriptionTier}</Badge>{" "}
                                  </TableCell>{" "}
                                  <TableCell>{tenant.monthlyUptimeSLA}%</TableCell>{" "}
                                  <TableCell>
                                    {" "}
                                    <span className="flex items-center gap-1">
                                      {" "}
                                      {tenant.currentUptime}%
                                      {tenant.currentUptime >= tenant.monthlyUptimeSLA ? (
                                        <ArrowUpRight className="w-4 h-4 text-green-500" />
                                      ) : (
                                        <ArrowDownRight className="w-4 h-4 text-destructive" />
                                      )}
                                    </span>{" "}
                                  </TableCell>{" "}
                                  <TableCell>
                                    {" "}
                                    {tenant.isBreached ? (
                                      <Badge variant="destructive">Breached</Badge>
                                    ) : (
                                      <Badge
                                        variant="outline"
                                        className="bg-green-500/10 text-green-600 border-green-500/30"
                                      >
                                        Compliant
                                      </Badge>
                                    )}
                                  </TableCell>{" "}
                                  <TableCell>{tenant.incidentsThisMonth}</TableCell>{" "}
                                  <TableCell>${tenant.creditsIssued}</TableCell>{" "}
                                </TableRow>
                              ))}
                            </TableBody>{" "}
                          </Table>{" "}
                        </CardContent>{" "}
                      </Card>{" "}
                    </>
                  ) : (
                    <Card>
                      <CardContent className="p-8 text-center text-muted-foreground">
                        Failed to load SLA status
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>{" "}
                <TabsContent value="deployment" className="space-y-4">
                  {" "}
                  {deployLoading ? (
                    <Card>
                      <CardContent className="p-8 text-center text-muted-foreground">
                        Loading deployment state...
                      </CardContent>
                    </Card>
                  ) : deploymentState ? (
                    <>
                      {" "}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {" "}
                        <Card>
                          {" "}
                          <CardHeader>
                            {" "}
                            <CardTitle className="flex items-center gap-2">
                              {" "}
                              <Server className="w-5 h-5" /> Current Deployment
                            </CardTitle>{" "}
                          </CardHeader>{" "}
                          <CardContent className="space-y-3">
                            {" "}
                            <div className="flex justify-between">
                              {" "}
                              <span className="text-muted-foreground">Version:</span>{" "}
                              <Badge variant="secondary">
                                {deploymentState.deployment.currentVersion}
                              </Badge>{" "}
                            </div>{" "}
                            <div className="flex justify-between">
                              {" "}
                              <span className="text-muted-foreground">Previous:</span>{" "}
                              <span className="text-sm">
                                {deploymentState.deployment.previousVersion}
                              </span>{" "}
                            </div>{" "}
                            <div className="flex justify-between">
                              {" "}
                              <span className="text-muted-foreground">Schema:</span>{" "}
                              <span className="text-sm font-mono">
                                {deploymentState.deployment.schemaVersion}
                              </span>{" "}
                            </div>{" "}
                            <div className="flex justify-between">
                              {" "}
                              <span className="text-muted-foreground">Data Migration:</span>{" "}
                              <Badge
                                variant={
                                  deploymentState.deployment.dataMigrationStatus === "completed"
                                    ? "outline"
                                    : "secondary"
                                }
                              >
                                {" "}
                                {deploymentState.deployment.dataMigrationStatus}
                              </Badge>{" "}
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card
                          className={
                            !deploymentState.deployment.canRollback ? "border-destructive" : ""
                          }
                        >
                          {" "}
                          <CardHeader>
                            {" "}
                            <CardTitle className="flex items-center gap-2">
                              {" "}
                              <Clock className="w-5 h-5" /> Rollback Status
                            </CardTitle>{" "}
                          </CardHeader>{" "}
                          <CardContent className="space-y-3">
                            {" "}
                            <div className="flex justify-between items-center">
                              {" "}
                              <span className="text-muted-foreground">Can Rollback:</span>{" "}
                              {deploymentState.deployment.canRollback ? (
                                <Badge
                                  variant="outline"
                                  className="bg-green-500/10 text-green-600 border-green-500/30"
                                >
                                  Yes
                                </Badge>
                              ) : (
                                <Badge variant="destructive">No</Badge>
                              )}
                            </div>{" "}
                            <div className="flex justify-between">
                              {" "}
                              <span className="text-muted-foreground">Window:</span>{" "}
                              <span className="text-sm">
                                {deploymentState.deployment.rollbackWindow} min
                              </span>{" "}
                            </div>{" "}
                            {deploymentState.deployment.rollbackReason && (
                              <p className="text-sm text-destructive">
                                {deploymentState.deployment.rollbackReason}
                              </p>
                            )}
                            {deploymentState.deployment.fixForwardRequired && (
                              <Badge
                                variant="outline"
                                className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30"
                              >
                                {" "}
                                Fix-Forward Required
                              </Badge>
                            )}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card>
                          {" "}
                          <CardHeader>
                            {" "}
                            <CardTitle className="flex items-center gap-2">
                              {" "}
                              <AlertTriangle className="w-5 h-5" /> Risk Assessment
                            </CardTitle>{" "}
                          </CardHeader>{" "}
                          <CardContent className="space-y-3">
                            {" "}
                            <div className="flex justify-between items-center">
                              {" "}
                              <span className="text-muted-foreground">Risk Level:</span>{" "}
                              {getRiskBadge(deploymentState.riskAssessment.riskLevel)}
                            </div>{" "}
                            <div className="flex justify-between">
                              {" "}
                              <span className="text-muted-foreground">Recommendation:</span>{" "}
                              <Badge variant="secondary">
                                {deploymentState.riskAssessment.recommendation.replace("_", " ")}
                              </Badge>{" "}
                            </div>{" "}
                            <div className="space-y-1">
                              {" "}
                              <p className="text-xs text-muted-foreground">Factors:</p>{" "}
                              {deploymentState.riskAssessment.factors.map((factor, i) => (
                                <p key={i} className="text-xs">
                                  {factor}
                                </p>
                              ))}
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                      </div>{" "}
                      <Card>
                        {" "}
                        <CardHeader>
                          {" "}
                          <CardTitle>Emergency Actions</CardTitle>{" "}
                          <CardDescription>
                            Critical deployment controls requiring authorization
                          </CardDescription>{" "}
                        </CardHeader>{" "}
                        <CardContent className="space-y-4">
                          {" "}
                          <div className="flex items-center gap-4 p-4 border rounded-lg">
                            {" "}
                            <Zap className="w-8 h-8 text-destructive" />{" "}
                            <div className="flex-1">
                              {" "}
                              <h4 className="font-semibold">Hotfix Bypass</h4>{" "}
                              <p className="text-sm text-muted-foreground">
                                Skip standard 2-hour integration test suite for
                              </p>{" "}
                            </div>{" "}
                            <Dialog>
                              {" "}
                              <DialogTrigger asChild>
                                <Button variant="destructive" data-testid="button-initiate-hotfix">
                                  {" "}
                                  Initiate Hotfix
                                </Button>
                              </DialogTrigger>{" "}
                              <DialogContent>
                                {" "}
                                <DialogHeader>
                                  {" "}
                                  <DialogTitle>Confirm Hotfix Bypass</DialogTitle>{" "}
                                  <DialogDescription>
                                    {" "}
                                    This will bypass standard testing procedures. Use only for
                                    critical production issues.
                                  </DialogDescription>{" "}
                                </DialogHeader>{" "}
                                <div className="space-y-4 py-4">
                                  {" "}
                                  <div className="space-y-2">
                                    {" "}
                                    <Label>Reason for Hotfix</Label>{" "}
                                    <Textarea
                                      placeholder="Describe the critical issue requiring emergency deployment"
                                      value={hotfixReason}
                                      onChange={(e) => setHotfixReason(e.target.value)}
                                      data-testid="input-hotfix-reason"
                                    />{" "}
                                  </div>{" "}
                                </div>{" "}
                                <DialogFooter>
                                  {" "}
                                  <Button
                                    variant="destructive"
                                    onClick={() => initiateHotfixMutation.mutate(hotfixReason)}
                                    disabled={!hotfixReason || initiateHotfixMutation.isPending}
                                    data-testid="button-confirm-hotfix"
                                  >
                                    {" "}
                                    {initiateHotfixMutation.isPending
                                      ? "Initiating..."
                                      : "Confirm Hotfix"}
                                  </Button>{" "}
                                </DialogFooter>{" "}
                              </DialogContent>{" "}
                            </Dialog>{" "}
                          </div>{" "}
                          <div className="grid grid-cols-2 gap-4">
                            {" "}
                            <div className="p-4 border rounded-lg">
                              {" "}
                              <h4 className="font-semibold mb-2">Rollback Criteria</h4>{" "}
                              <div className="space-y-2 text-sm">
                                {" "}
                                <div className="flex justify-between">
                                  {" "}
                                  <span className="text-muted-foreground">Max Window:</span>{" "}
                                  <span>
                                    {deploymentState.rollbackCriteria.maxRollbackWindow} min
                                  </span>{" "}
                                </div>{" "}
                                <div className="flex justify-between">
                                  {" "}
                                  <span className="text-muted-foreground">
                                    Data Threshold:
                                  </span>{" "}
                                  <span>
                                    {deploymentState.rollbackCriteria.dataWritesThreshold.toLocaleString()}{" "}
                                    records
                                  </span>{" "}
                                </div>{" "}
                                <div className="flex justify-between">
                                  {" "}
                                  <span className="text-muted-foreground">Schema Type:</span>{" "}
                                  <span>
                                    {deploymentState.rollbackCriteria.schemaChangeType}
                                  </span>{" "}
                                </div>{" "}
                                <div className="flex justify-between">
                                  {" "}
                                  <span className="text-muted-foreground">
                                    Requires VP Approval:
                                  </span>{" "}
                                  <span>
                                    {deploymentState.rollbackCriteria.requiresVPApproval
                                      ? "Yes"
                                      : "No"}
                                  </span>{" "}
                                </div>{" "}
                              </div>{" "}
                            </div>{" "}
                            <div className="p-4 border rounded-lg">
                              {" "}
                              <h4 className="font-semibold mb-2">Fix-Forward Policy</h4>{" "}
                              <div className="space-y-2 text-sm">
                                {" "}
                                <p>
                                  <strong>Application Logic Bug:</strong> Patch and deploy (Roll
                                  Forward)
                                </p>{" "}
                                <p>
                                  <strong>Data Structure Bug:</strong> Roll back (if &lt; 1 hour
                                  since launch)
                                </p>{" "}
                                <p>
                                  <strong>Security Issue:</strong> Immediate hotfix with VP approval
                                </p>{" "}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>{" "}
                    </>
                  ) : (
                    <Card>
                      <CardContent className="p-8 text-center text-muted-foreground">
                        Failed to load deployment state
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>{" "}
              </Tabs>{" "}
            </TabsContent>{" "}
            <TabsContent value="incidents" className="space-y-4">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle>Black Swan Communication Templates</CardTitle>{" "}
                  <CardDescription>Pre-written incident response messages</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {" "}
                    {templatesData?.templates.map((template) => (
                      <Card
                        key={template.id}
                        className="hover-elevate cursor-pointer"
                        onClick={() => setSelectedTemplate(template)}
                      >
                        {" "}
                        <CardHeader className="pb-2">
                          {" "}
                          <div className="flex items-center justify-between">
                            {" "}
                            <Badge variant="outline">{template.timing}</Badge>{" "}
                            <Badge
                              variant={template.audience === "internal" ? "secondary" : "default"}
                            >
                              {" "}
                              {template.audience}
                            </Badge>{" "}
                          </div>{" "}
                          <CardTitle className="text-lg">{template.name}</CardTitle>{" "}
                        </CardHeader>{" "}
                        <CardContent>
                          {" "}
                          <p className="text-sm text-muted-foreground line-clamp-3">
                            {template.subject}
                          </p>{" "}
                          <div className="mt-3 flex flex-wrap gap-1">
                            {" "}
                            {template.variables.slice(0, 3).map((v) => (
                              <Badge key={v} variant="secondary" className="text-xs">
                                {v}
                              </Badge>
                            ))}
                            {template.variables.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{template.variables.length - 3}
                              </Badge>
                            )}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>
                    ))}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              {selectedTemplate && (
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <div>
                        {" "}
                        <CardTitle>{selectedTemplate.name}</CardTitle>{" "}
                        <CardDescription>{selectedTemplate.subject}</CardDescription>{" "}
                      </div>{" "}
                      <Button variant="ghost" size="sm" onClick={() => setSelectedTemplate(null)}>
                        {" "}
                        Close
                      </Button>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="grid grid-cols-2 gap-4">
                      {" "}
                      {selectedTemplate.variables.map((variable) => (
                        <div key={variable} className="space-y-1">
                          {" "}
                          <Label className="text-xs">{variable}</Label>{" "}
                          <Input
                            placeholder={`Enter ${variable}...`}
                            value={templateVariables[variable] || ""}
                            onChange={(e) =>
                              setTemplateVariables({
                                ...templateVariables,
                                [variable]: e.target.value,
                              })
                            }
                            data-testid={`input-var-${variable}`}
                          />{" "}
                        </div>
                      ))}
                    </div>{" "}
                    <div className="flex gap-2">
                      {" "}
                      <Button
                        onClick={() =>
                          renderTemplateMutation.mutate({
                            templateId: selectedTemplate.id,
                            variables: templateVariables,
                          })
                        }
                        disabled={renderTemplateMutation.isPending}
                        data-testid="button-render-copy"
                      >
                        {" "}
                        <Copy className="w-4 h-4 mr-2" /> Render & Copy
                      </Button>{" "}
                      <Button
                        variant="outline"
                        onClick={() => copyToClipboard(selectedTemplate.body)}
                        data-testid="button-copy-raw"
                      >
                        {" "}
                        Copy Raw Template
                      </Button>{" "}
                    </div>{" "}
                    <div className="p-4 bg-muted rounded-lg">
                      {" "}
                      <pre className="text-sm whitespace-pre-wrap font-mono">
                        {selectedTemplate.body}
                      </pre>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              )}
              <Separator />{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle data-testid="text-fire-drills-title">
                    Fire Drill Scenarios
                  </CardTitle>{" "}
                  <CardDescription>Regular drills ensure the team is</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {drillsLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {" "}
                      {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-32 w-full" />
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {" "}
                      {drillsData?.scenarios.map((scenario) => (
                        <div
                          key={scenario.id}
                          className="p-4 rounded-lg border"
                          data-testid={`card-scenario-${scenario.id}`}
                        >
                          {" "}
                          <div className="flex items-start justify-between gap-4">
                            {" "}
                            <div>
                              {" "}
                              <div className="flex items-center gap-2 mb-2">
                                {" "}
                                <Flame className="h-5 w-5 text-orange-500" />{" "}
                                <h4 className="font-semibold">{scenario.name}</h4>{" "}
                              </div>{" "}
                              <p className="text-sm text-muted-foreground mb-2">
                                {scenario.description}
                              </p>{" "}
                              <Badge variant="outline">{scenario.frequency}</Badge>{" "}
                            </div>{" "}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openDrillDialog(scenario)}
                              data-testid={`button-run-drill-${scenario.id}`}
                            >
                              {" "}
                              <Play className="h-4 w-4 mr-2" /> Run
                            </Button>{" "}
                          </div>{" "}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle data-testid="text-drill-history-title">Drill History</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {drillsLoading ? (
                    <div className="space-y-3">
                      {" "}
                      {[1, 2].map((i) => (
                        <Skeleton key={i} className="h-20 w-full" />
                      ))}
                    </div>
                  ) : drillsData?.history && drillsData.history.length > 0 ? (
                    <div className="space-y-3">
                      {" "}
                      {(drillsData?.history || []).map((drill) => (
                        <div
                          key={drill.id}
                          className={`p-3 rounded-lg border ${
                            drill.passed
                              ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900"
                              : "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900"
                          }`}
                          data-testid={`card-drill-result-${drill.id}`}
                        >
                          {" "}
                          <div className="flex items-center justify-between gap-4">
                            {" "}
                            <div>
                              {" "}
                              <p
                                className="font-medium"
                                data-testid={`text-drill-result-name-${drill.id}`}
                              >
                                {drill.scenarioName}
                              </p>{" "}
                              <p className="text-sm text-muted-foreground">
                                {" "}
                                {format(new Date(drill.conductedAt), "MMM d, yyyy HH:mm")} by{" "}
                                {drill.conductedBy}
                              </p>{" "}
                            </div>{" "}
                            <Badge
                              variant={drill.passed ? "default" : "destructive"}
                              data-testid={`badge-drill-status-${drill.id}`}
                            >
                              {" "}
                              {drill.passed ? "PASSED" : "FAILED"}
                            </Badge>{" "}
                          </div>{" "}
                          {drill.notes && <p className="text-sm mt-2">{drill.notes}</p>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p
                      className="text-center text-muted-foreground py-8"
                      data-testid="text-no-drills"
                    >
                      No fire drills recorded yet
                    </p>
                  )}
                </CardContent>{" "}
              </Card>{" "}
            </TabsContent>{" "}
            <TabsContent value="team" className="space-y-4">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle data-testid="text-golden-rules-title">
                    The Golden Rules of Operations
                  </CardTitle>{" "}
                  <CardDescription>Before we touch a server, we agree to</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {rulesLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {" "}
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Skeleton key={i} className="h-24 w-full" />
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {" "}
                      {rulesData?.rules.map((rule) => (
                        <div
                          key={rule.id}
                          className="p-4 rounded-lg border bg-card hover-elevate"
                          data-testid={`card-rule-${rule.id}`}
                        >
                          {" "}
                          <div className="flex items-start gap-3">
                            {" "}
                            <div className="p-2 rounded-lg bg-primary/10 text-primary">
                              {" "}
                              {iconMap[rule.icon] || <Shield className="h-5 w-5" />}
                            </div>{" "}
                            <div className="flex-1">
                              {" "}
                              <h4
                                className="font-semibold"
                                data-testid={`text-rule-title-${rule.id}`}
                              >
                                {rule.title}
                              </h4>{" "}
                              <p className="text-sm text-muted-foreground mt-1">
                                {rule.description}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle>Our Guiding Philosophy</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground">
                    {" "}
                    "We are not firefighters; we are compliance guardians. Our job is to prevent
                    privacy incidents, not just respond to them. If it hurts, automate it. If a
                    daily check is annoying, write a script to do it for you. Trust the rotation.
                    When you are off, be off."
                  </blockquote>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Separator />{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle data-testid="text-rotation-title">
                    Current On-Call Rotation
                  </CardTitle>{" "}
                  <CardDescription>Weekly rotation ensures fair distribution</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {teamLoading ? (
                    <div className="space-y-4">
                      {" "}
                      <Skeleton className="h-24 w-full" />{" "}
                    </div>
                  ) : teamError ? (
                    <Alert>
                      {" "}
                      <AlertTriangle className="h-4 w-4" />{" "}
                      <AlertDescription>Failed to load rotation data.</AlertDescription>{" "}
                    </Alert>
                  ) : teamData?.currentRotation ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {" "}
                      <div
                        className="p-4 rounded-lg border-2 border-green-500 bg-green-50 dark:bg-green-950/20"
                        data-testid="card-primary-oncall"
                      >
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <Avatar>
                            {" "}
                            <AvatarFallback className="bg-green-500 text-white">
                              {" "}
                              {teamData.currentRotation.primary.avatarInitials}
                            </AvatarFallback>{" "}
                          </Avatar>{" "}
                          <div>
                            {" "}
                            <Badge className="bg-green-500 mb-1">Primary On-Call</Badge>{" "}
                            <p className="font-semibold">{teamData.currentRotation.primary.name}</p>{" "}
                            <p className="text-sm text-muted-foreground">
                              {teamData.currentRotation.primary.email}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div
                        className="p-4 rounded-lg border border-blue-200 dark:border-blue-800"
                        data-testid="card-secondary-oncall"
                      >
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <Avatar>
                            {" "}
                            <AvatarFallback className="bg-blue-500 text-white">
                              {" "}
                              {teamData.currentRotation.secondary.avatarInitials}
                            </AvatarFallback>{" "}
                          </Avatar>{" "}
                          <div>
                            {" "}
                            <Badge variant="outline" className="border-blue-500 text-blue-600 mb-1">
                              Secondary
                            </Badge>{" "}
                            <p className="font-semibold">
                              {teamData.currentRotation.secondary.name}
                            </p>{" "}
                            <p className="text-sm text-muted-foreground">
                              {teamData.currentRotation.secondary.email}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div
                        className="p-4 rounded-lg border border-muted"
                        data-testid="card-off-oncall"
                      >
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <Avatar>
                            {" "}
                            <AvatarFallback>
                              {" "}
                              {teamData.currentRotation.off.avatarInitials}
                            </AvatarFallback>{" "}
                          </Avatar>{" "}
                          <div>
                            {" "}
                            <Badge variant="secondary" className="mb-1">
                              Off-Cycle
                            </Badge>{" "}
                            <p className="font-semibold">{teamData.currentRotation.off.name}</p>{" "}
                            <p className="text-sm text-muted-foreground">
                              {teamData.currentRotation.off.email}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No on-call rotation schedule defined</p>
                  )}
                </CardContent>{" "}
              </Card>{" "}
              {teamData?.rotationSchedule && teamData.rotationSchedule.length > 0 && (
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle>Upcoming Rotations</CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="space-y-3">
                      {" "}
                      {(teamData?.rotationSchedule || []).slice(0, 4).map((rotation, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-3 rounded-lg border"
                          data-testid={`rotation-week-${idx}`}
                        >
                          {" "}
                          <div>
                            {" "}
                            <p className="font-medium">
                              {" "}
                              {format(new Date(rotation.weekStart), "MMM d")} -{" "}
                              {format(new Date(rotation.weekEnd), "MMM d")}
                            </p>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-4">
                            {" "}
                            <div className="text-right">
                              {" "}
                              <p className="text-sm text-muted-foreground">Primary</p>{" "}
                              <p className="text-sm font-medium">{rotation.primary.name}</p>{" "}
                            </div>{" "}
                            <div className="text-right">
                              {" "}
                              <p className="text-sm text-muted-foreground">Secondary</p>{" "}
                              <p className="text-sm font-medium">{rotation.secondary.name}</p>{" "}
                            </div>{" "}
                          </div>{" "}
                        </div>
                      ))}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              )}
            </TabsContent>{" "}
          </Tabs>{" "}
        </div>{" "}
      </ScrollArea>{" "}
      <Dialog open={drillDialogOpen} onOpenChange={setDrillDialogOpen}>
        {" "}
        <DialogContent className="max-w-md">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <Flame className="h-5 w-5 text-orange-500" /> Run Fire Drill
            </DialogTitle>{" "}
            <DialogDescription> {selectedScenario?.name}</DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 py-4">
            {" "}
            <div className="p-3 rounded-lg bg-muted">
              {" "}
              <p className="text-sm">{selectedScenario?.description}</p>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <label className="text-sm font-medium">Drill Result</label>{" "}
              <div className="flex gap-4">
                {" "}
                <label className="flex items-center gap-2 cursor-pointer">
                  {" "}
                  <input
                    type="radio"
                    name="drillResult"
                    checked={drillPassed}
                    onChange={() => setDrillPassed(true)}
                    className="h-4 w-4"
                    data-testid="radio-drill-passed"
                  />{" "}
                  <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                    {" "}
                    <CheckCircle className="h-4 w-4" /> Passed
                  </span>{" "}
                </label>{" "}
                <label className="flex items-center gap-2 cursor-pointer">
                  {" "}
                  <input
                    type="radio"
                    name="drillResult"
                    checked={!drillPassed}
                    onChange={() => setDrillPassed(false)}
                    className="h-4 w-4"
                    data-testid="radio-drill-failed"
                  />{" "}
                  <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                    {" "}
                    <AlertCircle className="h-4 w-4" /> Failed
                  </span>{" "}
                </label>{" "}
              </div>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <label className="text-sm font-medium">Notes</label>{" "}
              <Textarea
                placeholder="Describe what happened during the drill, any"
                value={drillNotes}
                onChange={(e) => setDrillNotes(e.target.value)}
                rows={4}
                data-testid="textarea-drill-notes"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setDrillDialogOpen(false)}
              data-testid="button-cancel-drill"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={handleRunDrill}
              disabled={drillMutation.isPending}
              data-testid="button-submit-drill"
            >
              {" "}
              {drillMutation.isPending ? (
                <>
                  {" "}
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Recording...
                </>
              ) : (
                <>
                  {" "}
                  <Play className="h-4 w-4 mr-2" /> Record Drill
                </>
              )}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
