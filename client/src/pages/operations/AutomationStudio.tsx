import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  Calendar,
  CheckCircle,
  Clock,
  Database,
  DollarSign,
  Eye,
  FileText,
  Filter,
  Globe,
  LayoutDashboard,
  Link2,
  Mail,
  MessageSquare,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Server,
  Settings,
  Shield,
  TrendingUp,
  Users,
  Workflow,
  Zap,
  XCircle,
  BarChart3,
  BookOpen,
  Building2,
  ClipboardList,
  Target,
  UserCheck,
  Scale,
} from "lucide-react";
import { SiSlack, SiJira } from "react-icons/si";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import { Link } from "wouter";

type WorkflowStatus = "active" | "paused" | "error" | "draft";
type TriggerType = "scheduled" | "event" | "manual" | "api";
type ConnectorStatus = "connected" | "disconnected" | "error" | "pending";
type TemplateCategory = "dsar" | "consent" | "compliance" | "vendor" | "breach" | "audit";

interface Workflow {
  id: string;
  name: string;
  description: string;
  status: WorkflowStatus;
  triggerType: TriggerType;
  lastRun: string;
  nextRun: string;
  successRate: number;
  executionCount: number;
  avgDuration: string;
}

interface Connector {
  id: string;
  name: string;
  description: string;
  status: ConnectorStatus;
  connectedSystems: number;
  lastSync: string;
  icon: typeof Database;
  category: string;
}

interface Template {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  steps: number;
  estimatedTime: string;
  usageCount: number;
  popular: boolean;
}

interface ExecutionLog {
  id: string;
  workflowName: string;
  status: "success" | "failed" | "running";
  startedAt: string;
  duration: string;
  triggeredBy: string;
}

const workflows: Workflow[] = [
  {
    id: "wf-001",
    name: "DSAR Request Processing",
    description: "Automatically processes incoming data subject access requests",
    status: "active",
    triggerType: "event",
    lastRun: "2 minutes ago",
    nextRun: "On trigger",
    successRate: 98.5,
    executionCount: 1247,
    avgDuration: "4m 32s",
  },
  {
    id: "wf-002",
    name: "Consent Sync to CRM",
    description: "Syncs consent preferences to connected CRM systems",
    status: "active",
    triggerType: "scheduled",
    lastRun: "15 minutes ago",
    nextRun: "In 45 minutes",
    successRate: 99.2,
    executionCount: 8934,
    avgDuration: "1m 15s",
  },
  {
    id: "wf-003",
    name: "Vendor Risk Assessment",
    description: "Automated vendor questionnaire distribution and scoring",
    status: "active",
    triggerType: "manual",
    lastRun: "1 hour ago",
    nextRun: "Manual",
    successRate: 95.8,
    executionCount: 342,
    avgDuration: "12m 45s",
  },
  {
    id: "wf-004",
    name: "Policy Review Reminder",
    description: "Sends reminders for upcoming policy review deadlines",
    status: "active",
    triggerType: "scheduled",
    lastRun: "6 hours ago",
    nextRun: "Tomorrow 9:00 AM",
    successRate: 100,
    executionCount: 156,
    avgDuration: "45s",
  },
  {
    id: "wf-005",
    name: "Breach Notification Workflow",
    description: "Triggers notification chain when breach is detected",
    status: "paused",
    triggerType: "event",
    lastRun: "3 days ago",
    nextRun: "Paused",
    successRate: 100,
    executionCount: 12,
    avgDuration: "2m 10s",
  },
  {
    id: "wf-006",
    name: "Training Assignment Automation",
    description: "Auto-assigns training based on role and compliance requirements",
    status: "active",
    triggerType: "event",
    lastRun: "30 minutes ago",
    nextRun: "On trigger",
    successRate: 97.3,
    executionCount: 2156,
    avgDuration: "30s",
  },
  {
    id: "wf-007",
    name: "Evidence Collection Pipeline",
    description: "Collects and organizes audit evidence from connected systems",
    status: "active",
    triggerType: "scheduled",
    lastRun: "4 hours ago",
    nextRun: "In 8 hours",
    successRate: 94.6,
    executionCount: 567,
    avgDuration: "8m 20s",
  },
  {
    id: "wf-008",
    name: "Regulatory Alert Processor",
    description: "Monitors and processes regulatory changes affecting compliance",
    status: "error",
    triggerType: "scheduled",
    lastRun: "1 day ago",
    nextRun: "Retry pending",
    successRate: 89.2,
    executionCount: 423,
    avgDuration: "3m 15s",
  },
  {
    id: "wf-009",
    name: "Data Retention Enforcement",
    description: "Enforces data retention policies across all systems",
    status: "active",
    triggerType: "scheduled",
    lastRun: "12 hours ago",
    nextRun: "Tonight 2:00 AM",
    successRate: 99.8,
    executionCount: 89,
    avgDuration: "25m 10s",
  },
  {
    id: "wf-010",
    name: "Consent Expiry Notifications",
    description: "Notifies users when their consent preferences are expiring",
    status: "draft",
    triggerType: "scheduled",
    lastRun: "Never",
    nextRun: "Not deployed",
    successRate: 0,
    executionCount: 0,
    avgDuration: "-",
  },
];

const connectors: Connector[] = [
  {
    id: "conn-001",
    name: "Salesforce",
    description: "CRM integration for consent and customer data sync",
    status: "connected",
    connectedSystems: 3,
    lastSync: "5 minutes ago",
    icon: Database,
    category: "CRM",
  },
  {
    id: "conn-002",
    name: "Slack",
    description: "Notification and alerting integration",
    status: "connected",
    connectedSystems: 5,
    lastSync: "1 minute ago",
    icon: MessageSquare,
    category: "Communication",
  },
  {
    id: "conn-003",
    name: "Jira",
    description: "Task and workflow management integration",
    status: "connected",
    connectedSystems: 2,
    lastSync: "10 minutes ago",
    icon: ClipboardList,
    category: "Project Management",
  },
  {
    id: "conn-004",
    name: "AWS S3",
    description: "Cloud storage for evidence and documents",
    status: "connected",
    connectedSystems: 4,
    lastSync: "2 minutes ago",
    icon: Server,
    category: "Cloud Storage",
  },
  {
    id: "conn-005",
    name: "Microsoft Azure",
    description: "Azure AD and compliance center integration",
    status: "connected",
    connectedSystems: 2,
    lastSync: "15 minutes ago",
    icon: Globe,
    category: "Cloud Platform",
  },
  {
    id: "conn-006",
    name: "Google Cloud",
    description: "GCP services and BigQuery integration",
    status: "pending",
    connectedSystems: 0,
    lastSync: "Never",
    icon: Database,
    category: "Cloud Platform",
  },
  {
    id: "conn-007",
    name: "Zendesk",
    description: "Customer support ticket integration",
    status: "connected",
    connectedSystems: 1,
    lastSync: "30 minutes ago",
    icon: Users,
    category: "Support",
  },
  {
    id: "conn-008",
    name: "HubSpot",
    description: "Marketing automation and CRM sync",
    status: "disconnected",
    connectedSystems: 0,
    lastSync: "2 days ago",
    icon: Database,
    category: "Marketing",
  },
  {
    id: "conn-009",
    name: "Notion",
    description: "Documentation and knowledge base sync",
    status: "connected",
    connectedSystems: 1,
    lastSync: "1 hour ago",
    icon: FileText,
    category: "Documentation",
  },
  {
    id: "conn-010",
    name: "ServiceNow",
    description: "IT service management integration",
    status: "error",
    connectedSystems: 1,
    lastSync: "Failed",
    icon: Settings,
    category: "ITSM",
  },
  {
    id: "conn-011",
    name: "Okta",
    description: "Identity and access management",
    status: "connected",
    connectedSystems: 1,
    lastSync: "3 minutes ago",
    icon: Shield,
    category: "Identity",
  },
  {
    id: "conn-012",
    name: "Webhook API",
    description: "Custom webhook integrations",
    status: "connected",
    connectedSystems: 8,
    lastSync: "Real-time",
    icon: Link2,
    category: "Custom",
  },
];

const templates: Template[] = [
  {
    id: "tpl-001",
    name: "DSAR Fulfillment Workflow",
    description: "End-to-end DSAR processing from request to delivery",
    category: "dsar",
    steps: 8,
    estimatedTime: "5 min setup",
    usageCount: 342,
    popular: true,
  },
  {
    id: "tpl-002",
    name: "Consent Collection Flow",
    description: "Multi-channel consent capture and verification",
    category: "consent",
    steps: 5,
    estimatedTime: "3 min setup",
    usageCount: 567,
    popular: true,
  },
  {
    id: "tpl-003",
    name: "Consent Preference Update",
    description: "Handle consent preference changes and sync to systems",
    category: "consent",
    steps: 4,
    estimatedTime: "2 min setup",
    usageCount: 234,
    popular: false,
  },
  {
    id: "tpl-004",
    name: "Vendor Onboarding Assessment",
    description: "Automated vendor risk questionnaire and scoring",
    category: "vendor",
    steps: 6,
    estimatedTime: "4 min setup",
    usageCount: 189,
    popular: false,
  },
  {
    id: "tpl-005",
    name: "Breach Detection Response",
    description: "Immediate response workflow for security incidents",
    category: "breach",
    steps: 10,
    estimatedTime: "8 min setup",
    usageCount: 78,
    popular: true,
  },
  {
    id: "tpl-006",
    name: "72-Hour Breach Notification",
    description: "GDPR-compliant breach notification within 72 hours",
    category: "breach",
    steps: 7,
    estimatedTime: "5 min setup",
    usageCount: 56,
    popular: false,
  },
  {
    id: "tpl-007",
    name: "SOC 2 Evidence Collection",
    description: "Automated evidence gathering for SOC 2 audits",
    category: "audit",
    steps: 12,
    estimatedTime: "10 min setup",
    usageCount: 145,
    popular: true,
  },
  {
    id: "tpl-008",
    name: "ISO 27001 Control Testing",
    description: "Periodic control testing for ISO 27001 compliance",
    category: "compliance",
    steps: 9,
    estimatedTime: "7 min setup",
    usageCount: 112,
    popular: false,
  },
  {
    id: "tpl-009",
    name: "GDPR Data Mapping Update",
    description: "Keep data inventory up-to-date with system changes",
    category: "compliance",
    steps: 6,
    estimatedTime: "4 min setup",
    usageCount: 198,
    popular: false,
  },
  {
    id: "tpl-010",
    name: "Policy Review Cycle",
    description: "Automated policy review reminders and approvals",
    category: "compliance",
    steps: 5,
    estimatedTime: "3 min setup",
    usageCount: 267,
    popular: true,
  },
  {
    id: "tpl-011",
    name: "Data Subject Rights Portal",
    description: "Self-service portal for data subject requests",
    category: "dsar",
    steps: 7,
    estimatedTime: "6 min setup",
    usageCount: 89,
    popular: false,
  },
  {
    id: "tpl-012",
    name: "Audit Finding Remediation",
    description: "Track and remediate audit findings to closure",
    category: "audit",
    steps: 8,
    estimatedTime: "5 min setup",
    usageCount: 134,
    popular: false,
  },
  {
    id: "tpl-013",
    name: "Vendor Periodic Review",
    description: "Annual vendor risk reassessment workflow",
    category: "vendor",
    steps: 5,
    estimatedTime: "3 min setup",
    usageCount: 156,
    popular: false,
  },
  {
    id: "tpl-014",
    name: "Consent Withdrawal Processing",
    description: "Handle consent withdrawal and data deletion requests",
    category: "consent",
    steps: 6,
    estimatedTime: "4 min setup",
    usageCount: 178,
    popular: false,
  },
];

const executionLogs: ExecutionLog[] = [
  { id: "log-001", workflowName: "DSAR Request Processing", status: "success", startedAt: "2 minutes ago", duration: "4m 15s", triggeredBy: "Event: New DSAR" },
  { id: "log-002", workflowName: "Consent Sync to CRM", status: "success", startedAt: "15 minutes ago", duration: "1m 12s", triggeredBy: "Schedule" },
  { id: "log-003", workflowName: "Evidence Collection Pipeline", status: "running", startedAt: "20 minutes ago", duration: "Running...", triggeredBy: "Schedule" },
  { id: "log-004", workflowName: "Training Assignment Automation", status: "success", startedAt: "30 minutes ago", duration: "28s", triggeredBy: "Event: New User" },
  { id: "log-005", workflowName: "Regulatory Alert Processor", status: "failed", startedAt: "1 hour ago", duration: "2m 45s", triggeredBy: "Schedule" },
  { id: "log-006", workflowName: "DSAR Request Processing", status: "success", startedAt: "1 hour ago", duration: "3m 58s", triggeredBy: "Event: New DSAR" },
  { id: "log-007", workflowName: "Consent Sync to CRM", status: "success", startedAt: "2 hours ago", duration: "1m 08s", triggeredBy: "Schedule" },
  { id: "log-008", workflowName: "Vendor Risk Assessment", status: "success", startedAt: "3 hours ago", duration: "11m 32s", triggeredBy: "Manual" },
];

const metrics = {
  activeWorkflows: 8,
  totalExecutions: 14523,
  successRate: 97.4,
  automationSavings: 847,
  avgResponseTime: "2.3s",
  errorRate: 2.6,
  connectedSystems: 28,
  templatesUsed: 12,
};

function getStatusBadge(status: WorkflowStatus) {
  switch (status) {
    case "active":
      return <Badge variant="outline" className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30" data-testid="badge-status-active">Active</Badge>;
    case "paused":
      return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30" data-testid="badge-status-paused">Paused</Badge>;
    case "error":
      return <Badge variant="outline" className="bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30" data-testid="badge-status-error">Error</Badge>;
    case "draft":
      return <Badge variant="outline" className="bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/30" data-testid="badge-status-draft">Draft</Badge>;
    default:
      return <Badge variant="outline" data-testid="badge-status-unknown">Unknown</Badge>;
  }
}

function getConnectorStatusBadge(status: ConnectorStatus) {
  switch (status) {
    case "connected":
      return <Badge variant="outline" className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30" data-testid="badge-connector-connected">Connected</Badge>;
    case "disconnected":
      return <Badge variant="outline" className="bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/30" data-testid="badge-connector-disconnected">Disconnected</Badge>;
    case "error":
      return <Badge variant="outline" className="bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30" data-testid="badge-connector-error">Error</Badge>;
    case "pending":
      return <Badge variant="outline" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30" data-testid="badge-connector-pending">Pending</Badge>;
    default:
      return <Badge variant="outline" data-testid="badge-connector-unknown">Unknown</Badge>;
  }
}

function getTriggerIcon(type: TriggerType) {
  switch (type) {
    case "scheduled":
      return <Calendar className="h-4 w-4" />;
    case "event":
      return <Zap className="h-4 w-4" />;
    case "manual":
      return <Play className="h-4 w-4" />;
    case "api":
      return <Link2 className="h-4 w-4" />;
  }
}

function getCategoryBadge(category: TemplateCategory) {
  const config = {
    dsar: { color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30", label: "DSAR" },
    consent: { color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30", label: "Consent" },
    compliance: { color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30", label: "Compliance" },
    vendor: { color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30", label: "Vendor" },
    breach: { color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30", label: "Breach" },
    audit: { color: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30", label: "Audit" },
  };
  const c = config[category];
  return <Badge variant="outline" className={c.color} data-testid={`badge-category-${category}`}>{c.label}</Badge>;
}

function getCategoryIcon(category: TemplateCategory) {
  switch (category) {
    case "dsar":
      return <FileText className="h-5 w-5" />;
    case "consent":
      return <UserCheck className="h-5 w-5" />;
    case "compliance":
      return <Shield className="h-5 w-5" />;
    case "vendor":
      return <Building2 className="h-5 w-5" />;
    case "breach":
      return <AlertTriangle className="h-5 w-5" />;
    case "audit":
      return <ClipboardList className="h-5 w-5" />;
  }
}

export function AutomationStudioContent() {
  return <AutomationStudio />;
}

export default function AutomationStudio() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [workflowSearch, setWorkflowSearch] = useState("");
  const [templateSearch, setTemplateSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<TemplateCategory | "all">("all");
  const { toast } = useToast();

  const handleRefresh = () => {
    toast({
      title: "Refreshing data",
      description: "Workflow data is being refreshed...",
    });
  };

  const handleCreateWorkflow = () => {
    toast({
      title: "Create Workflow",
      description: "Opening workflow creation wizard...",
    });
  };

  const handleFilterWorkflows = () => {
    toast({
      title: "Filter Workflows",
      description: "Opening filter options...",
    });
  };

  const handlePauseWorkflow = (workflowName: string) => {
    toast({
      title: "Workflow Paused",
      description: `"${workflowName}" has been paused.`,
    });
  };

  const handleResumeWorkflow = (workflowName: string) => {
    toast({
      title: "Workflow Resumed",
      description: `"${workflowName}" has been resumed.`,
    });
  };

  const handleViewWorkflow = (workflowName: string) => {
    toast({
      title: "Viewing Workflow Details",
      description: `Opening details for "${workflowName}"...`,
    });
  };

  const handleWorkflowSettings = (workflowName: string) => {
    toast({
      title: "Workflow Settings",
      description: `Opening settings for "${workflowName}"...`,
    });
  };

  const handleAddConnector = () => {
    toast({
      title: "Add Connector",
      description: "Opening connector marketplace...",
    });
  };

  const handleConfigureConnector = (connectorName: string) => {
    toast({
      title: "Configure Connector",
      description: `Opening configuration for "${connectorName}"...`,
    });
  };

  const handleSyncConnector = (connectorName: string) => {
    toast({
      title: "Syncing Connector",
      description: `Initiating sync for "${connectorName}"...`,
    });
  };

  const filteredWorkflows = workflows.filter(w =>
    w.name.toLowerCase().includes(workflowSearch.toLowerCase()) ||
    w.description.toLowerCase().includes(workflowSearch.toLowerCase())
  );

  const filteredTemplates = templates.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(templateSearch.toLowerCase()) ||
      t.description.toLowerCase().includes(templateSearch.toLowerCase());
    const matchesCategory = categoryFilter === "all" || t.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex-1 space-y-6 p-6" data-testid="automation-studio-page">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">Automation Studio</h1>
          <p className="text-muted-foreground">
            Build, manage, and monitor compliance automation workflows
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" data-testid="button-refresh" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button data-testid="button-create-workflow" onClick={handleCreateWorkflow}>
            <Plus className="h-4 w-4 mr-2" />
            Create Workflow
          </Button>
        </div>
      </div>

      <StatGrid columns={4}>
        <RoundedStatCard
          label="Active Workflows"
          value={metrics.activeWorkflows}
          subtitle="Running automations"
          icon={Workflow}
          testId="metric-active-workflows"
        />
        <RoundedStatCard
          label="Automation Savings"
          value={`${metrics.automationSavings}h`}
          subtitle="Time saved this month"
          icon={Clock}
          color="text-emerald-500"
          bgColor="bg-emerald-500/10"
          testId="metric-automation-savings"
        />
        <RoundedStatCard
          label="Success Rate"
          value={`${metrics.successRate}%`}
          subtitle="Execution success rate"
          icon={CheckCircle}
          color="text-blue-500"
          bgColor="bg-blue-500/10"
          testId="metric-success-rate"
        />
        <RoundedStatCard
          label="Connected Systems"
          value={metrics.connectedSystems}
          subtitle="Integrated platforms"
          icon={Link2}
          color="text-violet-500"
          bgColor="bg-violet-500/10"
          testId="metric-connected-systems"
        />
      </StatGrid>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4" data-testid="automation-tabs">
        <TabsList data-testid="tabs-list">
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            <LayoutDashboard className="h-4 w-4 mr-2" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="workflows" data-testid="tab-workflows">
            <Workflow className="h-4 w-4 mr-2" />
            Workflows
          </TabsTrigger>
          <TabsTrigger value="connectors" data-testid="tab-connectors">
            <Link2 className="h-4 w-4 mr-2" />
            Connectors
          </TabsTrigger>
          <TabsTrigger value="monitoring" data-testid="tab-monitoring">
            <Activity className="h-4 w-4 mr-2" />
            Monitoring
          </TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">
            <BookOpen className="h-4 w-4 mr-2" />
            Templates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6" data-testid="tab-content-dashboard">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card data-testid="card-execution-overview">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Execution Overview
                </CardTitle>
                <CardDescription>Last 30 days performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Total Executions</p>
                    <p className="text-2xl font-bold" data-testid="text-total-executions">{metrics.totalExecutions.toLocaleString()}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Error Rate</p>
                    <p className="text-2xl font-bold" data-testid="text-error-rate">{metrics.errorRate}%</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Avg Response Time</p>
                    <p className="text-2xl font-bold" data-testid="text-avg-response">{metrics.avgResponseTime}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Templates Used</p>
                    <p className="text-2xl font-bold" data-testid="text-templates-used">{metrics.templatesUsed}</p>
                  </div>
                </div>
                <div className="pt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Success Rate</span>
                    <span className="font-medium">{metrics.successRate}%</span>
                  </div>
                  <Progress value={metrics.successRate} className="h-2" data-testid="progress-success-rate" />
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-savings-calculator">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Savings Calculator
                </CardTitle>
                <CardDescription>Estimated automation value</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Hours Saved</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-hours-saved">{metrics.automationSavings}h</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Cost Savings</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-cost-savings">${(metrics.automationSavings * 75).toLocaleString()}</p>
                  </div>
                </div>
                <div className="border-t pt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>DSAR Processing</span>
                    <span className="font-medium">320h saved</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Consent Management</span>
                    <span className="font-medium">245h saved</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Evidence Collection</span>
                    <span className="font-medium">182h saved</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Other Workflows</span>
                    <span className="font-medium">100h saved</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card data-testid="card-active-workflows">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Active Workflows
              </CardTitle>
              <CardDescription>Currently running automations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {workflows.filter(w => w.status === "active").slice(0, 5).map((workflow) => (
                  <div
                    key={workflow.id}
                    className="flex items-center justify-between gap-4 p-3 rounded-md border"
                    data-testid={`active-workflow-${workflow.id}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                      <div className="min-w-0">
                        <p className="font-medium truncate">{workflow.name}</p>
                        <p className="text-xs text-muted-foreground">Last run: {workflow.lastRun}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="secondary" className="text-xs">{workflow.successRate}% success</Badge>
                      <Button variant="ghost" size="icon" data-testid={`button-view-workflow-${workflow.id}`} onClick={() => handleViewWorkflow(workflow.name)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflows" className="space-y-4" data-testid="tab-content-workflows">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="relative flex-1 min-w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search workflows..."
                value={workflowSearch}
                onChange={(e) => setWorkflowSearch(e.target.value)}
                className="pl-9"
                data-testid="input-search-workflows"
              />
            </div>
            <Button variant="outline" data-testid="button-filter-workflows" onClick={handleFilterWorkflows}>
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>

          <Card data-testid="card-workflows-table">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Workflow</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Trigger</TableHead>
                    <TableHead>Last Run</TableHead>
                    <TableHead>Success Rate</TableHead>
                    <TableHead>Executions</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredWorkflows.map((workflow) => (
                    <TableRow key={workflow.id} data-testid={`row-workflow-${workflow.id}`}>
                      <TableCell>
                        <div>
                          <p className="font-medium" data-testid={`text-workflow-name-${workflow.id}`}>{workflow.name}</p>
                          <p className="text-xs text-muted-foreground">{workflow.description}</p>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(workflow.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getTriggerIcon(workflow.triggerType)}
                          <span className="text-sm capitalize">{workflow.triggerType}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{workflow.lastRun}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={workflow.successRate} className="w-16 h-2" />
                          <span className="text-sm">{workflow.successRate}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{workflow.executionCount.toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {workflow.status === "active" ? (
                            <Button variant="ghost" size="icon" data-testid={`button-pause-${workflow.id}`} onClick={() => handlePauseWorkflow(workflow.name)}>
                              <Pause className="h-4 w-4" />
                            </Button>
                          ) : workflow.status !== "draft" ? (
                            <Button variant="ghost" size="icon" data-testid={`button-play-${workflow.id}`} onClick={() => handleResumeWorkflow(workflow.name)}>
                              <Play className="h-4 w-4" />
                            </Button>
                          ) : null}
                          <Button variant="ghost" size="icon" data-testid={`button-view-${workflow.id}`} onClick={() => handleViewWorkflow(workflow.name)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" data-testid={`button-settings-${workflow.id}`} onClick={() => handleWorkflowSettings(workflow.name)}>
                            <Settings className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="connectors" className="space-y-4" data-testid="tab-content-connectors">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <p className="text-sm text-muted-foreground">
              {connectors.filter(c => c.status === "connected").length} of {connectors.length} connectors active
            </p>
            <Button data-testid="button-add-connector" onClick={handleAddConnector}>
              <Plus className="h-4 w-4 mr-2" />
              Add Connector
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {connectors.map((connector) => (
              <Card key={connector.id} data-testid={`card-connector-${connector.id}`}>
                <CardHeader className="flex flex-row items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                      <connector.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base" data-testid={`text-connector-name-${connector.id}`}>{connector.name}</CardTitle>
                      <p className="text-xs text-muted-foreground">{connector.category}</p>
                    </div>
                  </div>
                  {getConnectorStatusBadge(connector.status)}
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{connector.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Connected Systems</span>
                    <span className="font-medium">{connector.connectedSystems}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Last Sync</span>
                    <span className="font-medium">{connector.lastSync}</span>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <Button variant="outline" size="sm" className="flex-1" data-testid={`button-configure-${connector.id}`} onClick={() => handleConfigureConnector(connector.name)}>
                      Configure
                    </Button>
                    {connector.status === "connected" && (
                      <Button variant="ghost" size="icon" data-testid={`button-sync-${connector.id}`} onClick={() => handleSyncConnector(connector.name)}>
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6" data-testid="tab-content-monitoring">
          <div className="grid gap-4 md:grid-cols-3">
            <Card data-testid="card-monitoring-executions">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Executions Today</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold" data-testid="text-executions-today">1,247</p>
                <p className="text-xs text-green-600 dark:text-green-400">+12% from yesterday</p>
              </CardContent>
            </Card>
            <Card data-testid="card-monitoring-errors">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Error Rate (24h)</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold" data-testid="text-error-rate-24h">2.1%</p>
                <p className="text-xs text-green-600 dark:text-green-400">-0.5% from average</p>
              </CardContent>
            </Card>
            <Card data-testid="card-monitoring-avg-duration">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Avg Duration</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold" data-testid="text-avg-duration">3m 24s</p>
                <p className="text-xs text-muted-foreground">Across all workflows</p>
              </CardContent>
            </Card>
          </div>

          <Card data-testid="card-execution-logs">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Execution Logs
                </CardTitle>
                <CardDescription>Real-time workflow execution history</CardDescription>
              </div>
              <Button variant="outline" size="sm" data-testid="button-view-all-logs" onClick={() => {
                window.location.href = "/automation-hub?tab=logs";
              }}>
                View All
              </Button>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {executionLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between gap-4 p-3 rounded-md border"
                      data-testid={`log-entry-${log.id}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {log.status === "success" && <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />}
                        {log.status === "failed" && <XCircle className="h-5 w-5 text-red-500 shrink-0" />}
                        {log.status === "running" && <RefreshCw className="h-5 w-5 text-blue-500 animate-spin shrink-0" />}
                        <div className="min-w-0">
                          <p className="font-medium truncate" data-testid={`text-log-workflow-${log.id}`}>{log.workflowName}</p>
                          <p className="text-xs text-muted-foreground">{log.triggeredBy}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-medium">{log.duration}</p>
                        <p className="text-xs text-muted-foreground">{log.startedAt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card data-testid="card-performance-alerts">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Performance Alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-md bg-red-500/10 border border-red-500/30">
                  <XCircle className="h-5 w-5 text-red-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm">Regulatory Alert Processor failed</p>
                    <p className="text-xs text-muted-foreground">1 hour ago - API timeout error</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-md bg-yellow-500/10 border border-yellow-500/30">
                  <AlertTriangle className="h-5 w-5 text-yellow-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm">Consent Sync to CRM running slow</p>
                    <p className="text-xs text-muted-foreground">Duration 2x normal average</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-md bg-yellow-500/10 border border-yellow-500/30">
                  <AlertTriangle className="h-5 w-5 text-yellow-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm">ServiceNow connector error</p>
                    <p className="text-xs text-muted-foreground">Authentication expired</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-system-health">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  System Health
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Workflow Engine</span>
                  <Badge variant="outline" className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30">Healthy</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Event Queue</span>
                  <Badge variant="outline" className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30">Healthy</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Connector Services</span>
                  <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30">Degraded</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Scheduler</span>
                  <Badge variant="outline" className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30">Healthy</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">API Gateway</span>
                  <Badge variant="outline" className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30">Healthy</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4" data-testid="tab-content-templates">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="relative flex-1 min-w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
                className="pl-9"
                data-testid="input-search-templates"
              />
            </div>
            <div className="flex items-center gap-2">
              {(["all", "dsar", "consent", "compliance", "vendor", "breach", "audit"] as const).map((cat) => (
                <Button
                  key={cat}
                  variant={categoryFilter === cat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCategoryFilter(cat)}
                  data-testid={`button-filter-${cat}`}
                >
                  {cat === "all" ? "All" : cat.charAt(0).toUpperCase() + cat.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => (
              <Card key={template.id} className="relative" data-testid={`card-template-${template.id}`}>
                {template.popular && (
                  <Badge className="absolute top-3 right-3 bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30" variant="outline">
                    Popular
                  </Badge>
                )}
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                      {getCategoryIcon(template.category)}
                    </div>
                    <div>
                      <CardTitle className="text-base" data-testid={`text-template-name-${template.id}`}>{template.name}</CardTitle>
                      {getCategoryBadge(template.category)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{template.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Workflow className="h-4 w-4" />
                      <span>{template.steps} steps</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{template.estimatedTime}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Used {template.usageCount} times</span>
                    <Button size="sm" data-testid={`button-use-template-${template.id}`} onClick={() => {
                      toast({ title: "Template Selected", description: `Initializing "${template.name}" workflow template...` });
                      handleCreateWorkflow();
                    }}>
                      Use Template
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Related Tools */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Explore connected compliance features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/ai-assistant">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-ai-assistant">
                <div><p className="font-medium">AI Copilot</p><p className="text-sm text-muted-foreground">AI-powered compliance assistance</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/readiness-paths">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-readiness-paths">
                <div><p className="font-medium">Workflow Templates</p><p className="text-sm text-muted-foreground">Pre-built compliance workflow paths</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/vendor-management?tab=third-party">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-third-party-risk">
                <div><p className="font-medium">Third-Party Risk</p><p className="text-sm text-muted-foreground">Vendor risk management and assessments</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/incident-command">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-incident-command">
                <div><p className="font-medium">Incident Command</p><p className="text-sm text-muted-foreground">Incident management and response</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
