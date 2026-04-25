import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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
  Workflow as WorkflowIcon,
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
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

type WorkflowStatus =
  | "active"
  | "paused"
  | "error"
  | "draft"
  | "in_progress"
  | "completed"
  | "cancelled";
type TriggerType = "scheduled" | "event" | "manual" | "api";
type ConnectorStatus = "connected" | "disconnected" | "error" | "pending";

interface WorkflowDefinition {
  id: number;
  name: string;
  description: string;
  category: string;
  triggerType: TriggerType;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  steps: any[];
}

interface WorkflowInstance {
  id: number;
  workflowDefinitionId: number;
  name: string;
  status: WorkflowStatus;
  startedAt: string;
  completedAt: string | null;
  currentStepId: string | null;
  startedBy: string | null;
  stepExecutions?: any[];
}

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  steps: any[];
  estimatedTime: string;
  usageCount: number;
  popular: boolean;
  triggerType: TriggerType;
}

function getStatusBadge(status: WorkflowStatus) {
  switch (status) {
    case "active":
    case "in_progress":
      return (
        <Badge
          variant="outline"
          className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
          data-testid="badge-status-active"
        >
          Active
        </Badge>
      );
    case "completed":
      return (
        <Badge
          variant="outline"
          className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30"
          data-testid="badge-status-completed"
        >
          Completed
        </Badge>
      );
    case "paused":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30"
          data-testid="badge-status-paused"
        >
          Paused
        </Badge>
      );
    case "error":
      return (
        <Badge
          variant="outline"
          className="bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30"
          data-testid="badge-status-error"
        >
          Error
        </Badge>
      );
    case "cancelled":
      return (
        <Badge
          variant="outline"
          className="bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/30"
          data-testid="badge-status-cancelled"
        >
          Cancelled
        </Badge>
      );
    case "draft":
      return (
        <Badge
          variant="outline"
          className="bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/30"
          data-testid="badge-status-draft"
        >
          Draft
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" data-testid="badge-status-unknown">
          {status}
        </Badge>
      );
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
    default:
      return <WorkflowIcon className="h-4 w-4" />;
  }
}

function getCategoryIcon(category: string) {
  const c = category.toLowerCase();
  if (c.includes("dsar")) return <FileText className="h-5 w-5" />;
  if (c.includes("consent")) return <UserCheck className="h-5 w-5" />;
  if (c.includes("vendor")) return <Building2 className="h-5 w-5" />;
  if (c.includes("breach") || c.includes("incident")) return <AlertTriangle className="h-5 w-5" />;
  if (c.includes("audit") || c.includes("compliance")) return <ClipboardList className="h-5 w-5" />;
  return <Shield className="h-5 w-5" />;
}

export function AutomationStudioContent() {
  return <AutomationStudio />;
}

export default function AutomationStudio() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [workflowSearch, setWorkflowSearch] = useState("");
  const [templateSearch, setTemplateSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const { toast } = useToast();

  // Queries
  const { data: defData, isLoading: isLoadingDefs } = useQuery<{
    definitions: WorkflowDefinition[];
    total: number;
  }>({
    queryKey: ["/api/workflows/definitions"],
  });

  const { data: instData, isLoading: isLoadingInsts } = useQuery<{
    instances: WorkflowInstance[];
    total: number;
  }>({
    queryKey: ["/api/workflows/instances"],
  });

  const { data: tplData, isLoading: isLoadingTpl } = useQuery<{
    templates: WorkflowTemplate[];
    total: number;
    categories: string[];
  }>({
    queryKey: ["/api/workflows/templates"],
  });

  const { data: analyticsData } = useQuery<any>({
    queryKey: ["/api/workflows/analytics"],
  });

  // Mutations
  const runMutation = useMutation({
    mutationFn: async (workflowDefinitionId: number) => {
      const res = await apiRequest("POST", "/api/workflows/instances", { workflowDefinitionId });
      return res.json();
    },
    onSuccess: (data) => {
      toast({ title: "Workflow Started", description: `Instance #${data.id} is now running.` });
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/instances"] });
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/analytics"] });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Execution Failed", description: error.message });
    },
  });

  const refreshMutation = useMutation({
    mutationFn: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/api/workflows/definitions"] }),
        queryClient.invalidateQueries({ queryKey: ["/api/workflows/instances"] }),
        queryClient.invalidateQueries({ queryKey: ["/api/workflows/templates"] }),
        queryClient.invalidateQueries({ queryKey: ["/api/workflows/analytics"] }),
      ]);
    },
    onSuccess: () => {
      toast({ title: "Studio Synchronized", description: "Real-time workflow data refreshed." });
    },
  });

  // Filters
  const filteredWorkflows = useMemo(() => {
    if (!defData?.definitions) return [];
    return defData.definitions.filter(
      (w) =>
        w.name.toLowerCase().includes(workflowSearch.toLowerCase()) ||
        w.description.toLowerCase().includes(workflowSearch.toLowerCase()),
    );
  }, [defData, workflowSearch]);

  const filteredTemplates = useMemo(() => {
    if (!tplData?.templates) return [];
    return tplData.templates.filter((t) => {
      const matchesSearch =
        t.name.toLowerCase().includes(templateSearch.toLowerCase()) ||
        t.description.toLowerCase().includes(templateSearch.toLowerCase());
      const matchesCategory = categoryFilter === "all" || t.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [tplData, templateSearch, categoryFilter]);

  const stats = analyticsData?.summary || {
    totalExecutions: 0,
    completionRate: 0,
    avgDurationHours: 0,
    inProgressCount: 0,
    failedCount: 0,
  };

  const connectors = [
    {
      id: "c1",
      name: "Salesforce",
      status: "connected",
      category: "CRM",
      lastSync: "5m ago",
      icon: Database,
    },
    {
      id: "c2",
      name: "Slack",
      status: "connected",
      category: "Auth",
      lastSync: "1m ago",
      icon: MessageSquare,
    },
    {
      id: "c3",
      name: "Jira",
      status: "connected",
      category: "Ops",
      lastSync: "10m ago",
      icon: ClipboardList,
    },
    {
      id: "c4",
      name: "AWS S3",
      status: "connected",
      category: "Cloud",
      lastSync: "2m ago",
      icon: Server,
    },
  ];

  if (isLoadingDefs || isLoadingInsts || isLoadingTpl) {
    return (
      <div className="flex-1 space-y-6 p-8">
        <Skeleton className="h-12 w-1/4" />
        <StatGrid columns={4}>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </StatGrid>
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-[400px] w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6" data-testid="automation-studio-page">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1
            className="text-3xl font-bold tracking-tight bg-gradient-to-r from-emerald-400 to-blue-500 bg-clip-text text-transparent"
            data-testid="text-page-title"
          >
            Automation Studio
          </h1>
          <p className="text-muted-foreground">
            Orchestrating autonomous compliance workflows across the Sovereignty Mesh
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            data-testid="button-refresh"
            onClick={() => refreshMutation.mutate()}
            disabled={refreshMutation.isPending}
            className="hover:scale-105 transition-transform"
          >
            <RefreshCw
              className={cn("h-4 w-4 mr-2", refreshMutation.isPending && "animate-spin")}
            />
            Real-time Sync
          </Button>
          <Button
            data-testid="button-create-workflow"
            className="bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-500/20"
          >
            <Plus className="h-4 w-4 mr-2" />
            Build Workflow
          </Button>
        </div>
      </div>

      <StatGrid columns={4}>
        <RoundedStatCard
          label="Active Automations"
          value={defData?.definitions.filter((d) => d.isActive).length || 0}
          subtitle="Ready for execution"
          icon={WorkflowIcon}
          testId="metric-active-workflows"
        />
        <RoundedStatCard
          label="Total Runs"
          value={stats.totalExecutions}
          subtitle="All-time executions"
          icon={Activity}
          color="text-emerald-500"
          bgColor="bg-emerald-500/10"
          testId="metric-total-runs"
        />
        <RoundedStatCard
          label="Success Rate"
          value={`${stats.completionRate}%`}
          subtitle="Completion efficiency"
          icon={CheckCircle}
          color="text-blue-500"
          bgColor="bg-blue-500/10"
          testId="metric-success-rate"
        />
        <RoundedStatCard
          label="Avg Duration"
          value={`${stats.avgDurationHours}h`}
          subtitle="Cycle time per flow"
          icon={Clock}
          color="text-violet-500"
          bgColor="bg-violet-500/10"
          testId="metric-avg-duration"
        />
      </StatGrid>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
        data-testid="automation-tabs"
      >
        <TabsList className="bg-muted/50 p-1 border">
          <TabsTrigger value="dashboard" className="data-[state=active]:bg-background">
            <LayoutDashboard className="h-4 w-4 mr-2" /> Dashboard
          </TabsTrigger>
          <TabsTrigger value="workflows" className="data-[state=active]:bg-background">
            <WorkflowIcon className="h-4 w-4 mr-2" /> Workflows
          </TabsTrigger>
          <TabsTrigger value="connectors" className="data-[state=active]:bg-background">
            <Link2 className="h-4 w-4 mr-2" /> Connectors
          </TabsTrigger>
          <TabsTrigger value="monitoring" className="data-[state=active]:bg-background">
            <Activity className="h-4 w-4 mr-2" /> Logs
          </TabsTrigger>
          <TabsTrigger value="templates" className="data-[state=active]:bg-background">
            <BookOpen className="h-4 w-4 mr-2" /> Library
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="border-emerald-500/20 bg-emerald-500/5 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-emerald-500" /> Performance Analytics
                </CardTitle>
                <CardDescription>System-wide orchestration health</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">In Progress</p>
                    <p className="text-2xl font-bold">{stats.inProgressCount || 0}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Failures (24h)</p>
                    <p className="text-2xl font-bold text-red-500">{stats.failedCount || 0}</p>
                  </div>
                </div>
                <div className="pt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span>Mission Reliability</span>
                    <span className="font-medium">{stats.completionRate}%</span>
                  </div>
                  <Progress value={stats.completionRate} className="h-1.5 bg-emerald-500/20" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-blue-500/20 bg-blue-500/5 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-blue-500" /> Quick Trigger
                </CardTitle>
                <CardDescription>Manually initiate critical flows</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {defData?.definitions
                  .filter((d) => d.triggerType === "manual")
                  .slice(0, 3)
                  .map((flow) => (
                    <div
                      key={flow.id}
                      className="flex items-center justify-between p-2 rounded-lg border bg-background/50"
                    >
                      <span className="text-sm font-medium">{flow.name}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => runMutation.mutate(flow.id)}
                        disabled={runMutation.isPending}
                      >
                        <Play className="h-3 w-3 mr-2 text-emerald-500" /> Run
                      </Button>
                    </div>
                  ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">Live Operational Status</CardTitle>
              <CardDescription>Recent workflow instances and their real-time state</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Workflow Instance</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {instData?.instances.slice(0, 5).map((inst) => (
                    <TableRow key={inst.id}>
                      <TableCell className="font-medium">{inst.name}</TableCell>
                      <TableCell>{getStatusBadge(inst.status)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {inst.startedAt
                          ? `${formatDistanceToNow(new Date(inst.startedAt))} ago`
                          : "N/A"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!instData?.instances || instData.instances.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        No active instances
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflows" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search definitions..."
                value={workflowSearch}
                onChange={(e) => setWorkflowSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Execution Path</TableHead>
                    <TableHead>Trigger</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredWorkflows.map((flow) => (
                    <TableRow key={flow.id}>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="font-semibold">{flow.name}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[300px]">
                            {flow.description}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getTriggerIcon(flow.triggerType)}
                          <span className="text-xs capitalize">{flow.triggerType}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="text-[10px] uppercase font-bold tracking-wider"
                        >
                          {flow.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {flow.isActive ? (
                          <Badge className="bg-emerald-500/20 text-emerald-600 border-emerald-500/30">
                            Active
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => runMutation.mutate(flow.id)}
                          disabled={runMutation.isPending}
                        >
                          <Play className="h-4 w-4 text-emerald-500" />
                        </Button>
                        <Button variant="ghost" size="icon">
                          <Settings className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredWorkflows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No definitions found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="connectors" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {connectors.map((conn) => (
            <Card key={conn.id} className="hover:shadow-lg transition-shadow border-muted/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/5 rounded-lg">
                    <conn.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-bold">{conn.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">{conn.category}</p>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="text-[10px] bg-emerald-500/5 text-emerald-600 border-emerald-500/20 px-1.5 py-0"
                >
                  CONNECTED
                </Badge>
              </CardHeader>
              <CardContent className="pt-2 space-y-3">
                <p className="text-xs text-muted-foreground">
                  Connected systems and real-time syncing enabled for this corridor.
                </p>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Last synchronized</span>
                  <span className="font-semibold">{conn.lastSync}</span>
                </div>
                <Button variant="outline" size="sm" className="w-full text-xs h-8">
                  Modify Configuration
                </Button>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" /> Orchestration Audit Trail
              </CardTitle>
              <CardDescription>
                Detailed history of platform-wide automated signaling
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-4">
                  {instData?.instances.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start justify-between p-4 rounded-xl border bg-card hover:bg-accent/5 transition-colors"
                    >
                      <div className="flex gap-4">
                        <div
                          className={cn(
                            "mt-1 p-2 rounded-lg",
                            log.status === "completed"
                              ? "bg-emerald-500/10 text-emerald-500"
                              : log.status === "error" || log.status === "cancelled"
                                ? "bg-red-500/10 text-red-500"
                                : "bg-blue-500/10 text-blue-500",
                          )}
                        >
                          {log.status === "completed" ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : log.status === "error" || log.status === "cancelled" ? (
                            <XCircle className="h-4 w-4" />
                          ) : (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                          )}
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-bold">{log.name}</p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <UserCheck className="h-3 w-3" /> System Agent
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {log.startedAt
                                ? `Started ${formatDistanceToNow(new Date(log.startedAt))} ago`
                                : "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Badge variant="outline" className="capitalize text-[10px] pr-2">
                        {log.status}
                      </Badge>
                    </div>
                  ))}
                  {(!instData?.instances || instData.instances.length === 0) && (
                    <div className="text-center py-12 text-muted-foreground">
                      <WorkflowIcon className="h-12 w-12 mx-auto mb-4 opacity-20" />
                      <p>No execution history available</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Find templates..."
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={categoryFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoryFilter("all")}
                className="h-8 text-xs"
              >
                All
              </Button>
              {tplData?.categories.map((cat) => (
                <Button
                  key={cat}
                  variant={categoryFilter === cat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCategoryFilter(cat)}
                  className="h-8 text-xs capitalize"
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((tpl) => (
              <Card
                key={tpl.id}
                className="group hover:border-emerald-500/50 transition-colors bg-card/50"
              >
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-2 bg-emerald-500/10 rounded-lg">
                      {getCategoryIcon(tpl.category)}
                    </div>
                    {tpl.popular && (
                      <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-[9px] px-1">
                        POPULAR
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-base">{tpl.name}</CardTitle>
                  <CardDescription className="text-xs line-clamp-2">
                    {tpl.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <WorkflowIcon className="h-3 w-3" /> {tpl.steps?.length || 0} Steps
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {tpl.estimatedTime}
                    </span>
                  </div>
                  <Button className="w-full h-8 text-xs bg-emerald-600 hover:bg-emerald-500">
                    Deploy Template
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
