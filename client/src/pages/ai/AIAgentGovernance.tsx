import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import {
  Bot,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Search,
  Plus,
  Brain,
  Database,
  Activity,
  Eye,
  Settings,
  Users,
  FileText,
  Clock,
  BarChart3,
  Lock,
  Unlock,
  RefreshCw,
} from "lucide-react";
import type { AiAgent, AiAgentControlMapping, AiAgentAuditEvent } from "@shared/schema";
import { format } from "date-fns";

const RISK_COLORS: Record<string, string> = {
  critical: "bg-red-600/15 text-red-700 dark:text-red-400 border-0",
  high: "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-0",
  medium: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-0",
  low: "bg-green-500/15 text-green-700 dark:text-green-400 border-0",
  minimal: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-0",
};

const STATUS_COLORS: Record<string, string> = {
  implemented: "bg-green-500/15 text-green-700 dark:text-green-400 border-0",
  in_progress: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-0",
  not_started: "bg-red-500/15 text-red-700 dark:text-red-400 border-0",
  not_applicable: "bg-muted text-muted-foreground border-0",
};

const EVENT_TYPE_COLORS: Record<string, string> = {
  decision: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-0",
  data_access: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-0",
  action: "bg-green-500/15 text-green-700 dark:text-green-400 border-0",
  error: "bg-red-500/15 text-red-700 dark:text-red-400 border-0",
  escalation: "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-0",
};

const AGENT_TYPES = ["autonomous", "semi_autonomous", "copilot", "rule_based", "multi_agent"];
const RISK_LEVELS = ["critical", "high", "medium", "low", "minimal"];
const ACCESS_SCOPES = ["full_system", "department", "function_specific", "read_only", "sandbox"];
const AGENT_STATUSES = ["active", "inactive", "under_review", "deprecated", "quarantined"];

export default function AIAgentGovernance() {
  const { user } = useAuth();
  const orgProfileId = (user as any)?.orgProfileId || (user as any)?.activeOrgId || "";
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState("registry");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<AiAgent | null>(null);
  const [controlAgentFilter, setControlAgentFilter] = useState("all");
  const [controlFrameworkFilter, setControlFrameworkFilter] = useState("all");
  const [auditAgentFilter, setAuditAgentFilter] = useState("all");
  const [auditEventTypeFilter, setAuditEventTypeFilter] = useState("all");

  const [newAgent, setNewAgent] = useState({
    name: "",
    description: "",
    agentType: "copilot" as string,
    status: "active" as string,
    riskLevel: "medium" as string,
    accessScope: "function_specific" as string,
    vendor: "",
    version: "",
    owner: "",
    department: "",
    dataAccessDescription: "",
    dataClassification: "",
    capabilities: "",
    frameworksMapped: "",
  });

  const seedTriggered = useRef(false);

  const { data: agents = [], isLoading } = useQuery<AiAgent[]>({
    queryKey: ["/api/ai-agent-governance/agents", orgProfileId],
    queryFn: () =>
      fetch(`/api/ai-agent-governance/agents?orgProfileId=${orgProfileId}`).then((r) => r.json()),
    enabled: !!orgProfileId,
  });

  const { data: controlMappings = [] } = useQuery<AiAgentControlMapping[]>({
    queryKey: ["/api/ai-agent-governance/control-mappings", orgProfileId],
    queryFn: () =>
      fetch(`/api/ai-agent-governance/control-mappings?orgProfileId=${orgProfileId}`).then((r) =>
        r.json()
      ),
    enabled: !!orgProfileId,
  });

  const { data: auditEvents = [] } = useQuery<AiAgentAuditEvent[]>({
    queryKey: ["/api/ai-agent-governance/audit-events", orgProfileId],
    queryFn: () =>
      fetch(`/api/ai-agent-governance/audit-events?orgProfileId=${orgProfileId}`).then((r) =>
        r.json()
      ),
    enabled: !!orgProfileId,
  });

  useEffect(() => {
    if (!isLoading && agents.length === 0 && orgProfileId && !seedTriggered.current) {
      seedTriggered.current = true;
      fetch(`/api/ai-agent-governance/seed?orgProfileId=${orgProfileId}`)
        .then(() => {
          queryClient.invalidateQueries({ queryKey: ["/api/ai-agent-governance/agents"] });
          queryClient.invalidateQueries({ queryKey: ["/api/ai-agent-governance/control-mappings"] });
          queryClient.invalidateQueries({ queryKey: ["/api/ai-agent-governance/audit-events"] });
        });
    }
  }, [isLoading, agents.length, orgProfileId]);

  const addAgentMutation = useMutation({
    mutationFn: async (data: typeof newAgent) => {
      const payload = {
        ...data,
        orgProfileId,
        capabilities: data.capabilities ? data.capabilities.split(",").map((s) => s.trim()) : [],
        frameworksMapped: data.frameworksMapped
          ? data.frameworksMapped.split(",").map((s) => s.trim())
          : [],
      };
      return apiRequest("POST", "/api/ai-agent-governance/agents", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-agent-governance/agents"] });
      setIsAddDialogOpen(false);
      setNewAgent({
        name: "",
        description: "",
        agentType: "copilot",
        status: "active",
        riskLevel: "medium",
        accessScope: "function_specific",
        vendor: "",
        version: "",
        owner: "",
        department: "",
        dataAccessDescription: "",
        dataClassification: "",
        capabilities: "",
        frameworksMapped: "",
      });
      toast({ title: "Agent Registered", description: "AI agent has been added to the registry." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to register agent.",
        variant: "destructive",
      });
    },
  });

  const activeAgents = agents.filter((a) => a.status === "active");
  const highCriticalRisk = agents.filter(
    (a) => a.riskLevel === "high" || a.riskLevel === "critical"
  );
  const totalControlsImplemented = agents.reduce((s, a) => s + (a.controlsImplemented || 0), 0);
  const totalControlsTotal = agents.reduce((s, a) => s + (a.controlsTotal || 0), 0);
  const overallComplianceScore =
    totalControlsTotal > 0 ? Math.round((totalControlsImplemented / totalControlsTotal) * 100) : 0;

  const filteredAgents = agents.filter((a) =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredMappings = controlMappings.filter((m) => {
    const matchAgent = controlAgentFilter === "all" || m.agentId === controlAgentFilter;
    const matchFramework =
      controlFrameworkFilter === "all" || m.framework === controlFrameworkFilter;
    return matchAgent && matchFramework;
  });

  const filteredAuditEvents = auditEvents.filter((e) => {
    const matchAgent = auditAgentFilter === "all" || e.agentId === auditAgentFilter;
    const matchType = auditEventTypeFilter === "all" || e.eventType === auditEventTypeFilter;
    return matchAgent && matchType;
  });

  const uniqueFrameworks = [...new Set(controlMappings.map((m) => m.framework))];
  const uniqueEventTypes = [...new Set(auditEvents.map((e) => e.eventType))];

  const getAgentName = (agentId: string | null) =>
    agents.find((a) => a.id === agentId)?.name || "Unknown";

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-8 w-72" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            AI Agent Governance
          </h1>
          <p className="text-muted-foreground">
            Manage non-human identities, map traditional controls to AI agents, and maintain audit
            trails for autonomous systems
          </p>
        </div>
        <Button
          data-testid="button-refresh-data"
          variant="outline"
          size="icon"
          onClick={() => {
            queryClient.invalidateQueries({ queryKey: ["/api/ai-agent-governance/agents"] });
            queryClient.invalidateQueries({ queryKey: ["/api/ai-agent-governance/control-mappings"] });
            queryClient.invalidateQueries({ queryKey: ["/api/ai-agent-governance/audit-events"] });
          }}
        >
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="stat-total-agents">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Agents</CardTitle>
            <Bot className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agents.length}</div>
          </CardContent>
        </Card>
        <Card data-testid="stat-active-agents">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Agents</CardTitle>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeAgents.length}</div>
          </CardContent>
        </Card>
        <Card data-testid="stat-high-risk">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">High/Critical Risk</CardTitle>
            <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{highCriticalRisk.length}</div>
          </CardContent>
        </Card>
        <Card data-testid="stat-compliance-score">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Compliance Score</CardTitle>
            <Shield className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallComplianceScore}%</div>
            <Progress value={overallComplianceScore} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList data-testid="tabs-navigation">
          <TabsTrigger value="registry" data-testid="tab-registry">
            <Bot className="w-4 h-4 mr-1" />
            Agent Registry
          </TabsTrigger>
          <TabsTrigger value="controls" data-testid="tab-controls">
            <Shield className="w-4 h-4 mr-1" />
            Control Mappings
          </TabsTrigger>
          <TabsTrigger value="risk" data-testid="tab-risk">
            <BarChart3 className="w-4 h-4 mr-1" />
            Risk Assessment
          </TabsTrigger>
          <TabsTrigger value="identities" data-testid="tab-identities">
            <Users className="w-4 h-4 mr-1" />
            Non-Human Identities
          </TabsTrigger>
          <TabsTrigger value="audit" data-testid="tab-audit">
            <FileText className="w-4 h-4 mr-1" />
            Audit Trail
          </TabsTrigger>
        </TabsList>

        <TabsContent value="registry" className="space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search agents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-agents"
              />
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-agent">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Agent
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Register AI Agent</DialogTitle>
                  <DialogDescription>
                    Add a new AI agent to the governance registry
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Name</Label>
                      <Input
                        value={newAgent.name}
                        onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
                        placeholder="Agent name"
                        data-testid="input-agent-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Vendor</Label>
                      <Input
                        value={newAgent.vendor}
                        onChange={(e) => setNewAgent({ ...newAgent, vendor: e.target.value })}
                        placeholder="Vendor"
                        data-testid="input-agent-vendor"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={newAgent.description}
                      onChange={(e) => setNewAgent({ ...newAgent, description: e.target.value })}
                      placeholder="Agent description"
                      data-testid="input-agent-description"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Agent Type</Label>
                      <Select
                        value={newAgent.agentType}
                        onValueChange={(v) => setNewAgent({ ...newAgent, agentType: v })}
                      >
                        <SelectTrigger data-testid="select-agent-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {AGENT_TYPES.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t.replace(/_/g, " ")}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Risk Level</Label>
                      <Select
                        value={newAgent.riskLevel}
                        onValueChange={(v) => setNewAgent({ ...newAgent, riskLevel: v })}
                      >
                        <SelectTrigger data-testid="select-risk-level">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {RISK_LEVELS.map((r) => (
                            <SelectItem key={r} value={r}>
                              {r}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Status</Label>
                      <Select
                        value={newAgent.status}
                        onValueChange={(v) => setNewAgent({ ...newAgent, status: v })}
                      >
                        <SelectTrigger data-testid="select-agent-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {AGENT_STATUSES.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s.replace(/_/g, " ")}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Access Scope</Label>
                      <Select
                        value={newAgent.accessScope}
                        onValueChange={(v) => setNewAgent({ ...newAgent, accessScope: v })}
                      >
                        <SelectTrigger data-testid="select-access-scope">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ACCESS_SCOPES.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s.replace(/_/g, " ")}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Owner</Label>
                      <Input
                        value={newAgent.owner}
                        onChange={(e) => setNewAgent({ ...newAgent, owner: e.target.value })}
                        placeholder="Agent owner"
                        data-testid="input-agent-owner"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Department</Label>
                      <Input
                        value={newAgent.department}
                        onChange={(e) => setNewAgent({ ...newAgent, department: e.target.value })}
                        placeholder="Department"
                        data-testid="input-agent-department"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Version</Label>
                      <Input
                        value={newAgent.version}
                        onChange={(e) => setNewAgent({ ...newAgent, version: e.target.value })}
                        placeholder="v1.0.0"
                        data-testid="input-agent-version"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Data Classification</Label>
                      <Select
                        value={newAgent.dataClassification || "internal"}
                        onValueChange={(v) => setNewAgent({ ...newAgent, dataClassification: v })}
                      >
                        <SelectTrigger data-testid="select-data-classification">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="public">Public</SelectItem>
                          <SelectItem value="internal">Internal</SelectItem>
                          <SelectItem value="confidential">Confidential</SelectItem>
                          <SelectItem value="restricted">Restricted</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Data Access Description</Label>
                    <Textarea
                      value={newAgent.dataAccessDescription}
                      onChange={(e) =>
                        setNewAgent({ ...newAgent, dataAccessDescription: e.target.value })
                      }
                      placeholder="What data does this agent access?"
                      data-testid="input-data-access"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Capabilities (comma-separated)</Label>
                    <Input
                      value={newAgent.capabilities}
                      onChange={(e) => setNewAgent({ ...newAgent, capabilities: e.target.value })}
                      placeholder="data analysis, report generation, alerting"
                      data-testid="input-capabilities"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Frameworks Mapped (comma-separated)</Label>
                    <Input
                      value={newAgent.frameworksMapped}
                      onChange={(e) =>
                        setNewAgent({ ...newAgent, frameworksMapped: e.target.value })
                      }
                      placeholder="SOC 2, ISO 27001, NIST"
                      data-testid="input-frameworks"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsAddDialogOpen(false)}
                    data-testid="button-cancel-add"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => addAgentMutation.mutate(newAgent)}
                    disabled={!newAgent.name || addAgentMutation.isPending}
                    data-testid="button-submit-agent"
                  >
                    {addAgentMutation.isPending ? "Registering..." : "Register Agent"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Risk Level</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Access Scope</TableHead>
                  <TableHead>Compliance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAgents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                      No agents found. Register your first AI agent to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAgents.map((agent) => {
                    const compliancePercent =
                      (agent.controlsTotal || 0) > 0
                        ? Math.round(
                            ((agent.controlsImplemented || 0) / (agent.controlsTotal || 1)) * 100
                          )
                        : 0;
                    return (
                      <TableRow
                        key={agent.id}
                        className="cursor-pointer hover-elevate"
                        onClick={() => setSelectedAgent(agent)}
                        data-testid={`row-agent-${agent.id}`}
                      >
                        <TableCell className="font-medium">{agent.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="border-0 bg-muted capitalize">
                            {agent.agentType?.replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={RISK_COLORS[agent.riskLevel || "medium"]}
                          >
                            {agent.riskLevel}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              agent.status === "active"
                                ? "bg-green-500/15 text-green-700 dark:text-green-400 border-0"
                                : "bg-muted text-muted-foreground border-0"
                            }
                          >
                            {agent.status?.replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {agent.vendor || "-"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {agent.department || "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="border-0 bg-muted capitalize">
                            {agent.accessScope?.replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={compliancePercent} className="w-16" />
                            <span className="text-sm text-muted-foreground">
                              {compliancePercent}%
                            </span>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="controls" className="space-y-4">
          <div className="flex items-center gap-4 flex-wrap">
            <Select value={controlAgentFilter} onValueChange={setControlAgentFilter}>
              <SelectTrigger className="w-[200px]" data-testid="select-filter-agent">
                <SelectValue placeholder="Filter by Agent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Agents</SelectItem>
                {agents.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={controlFrameworkFilter} onValueChange={setControlFrameworkFilter}>
              <SelectTrigger className="w-[200px]" data-testid="select-filter-framework">
                <SelectValue placeholder="Filter by Framework" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Frameworks</SelectItem>
                {uniqueFrameworks.map((f) => (
                  <SelectItem key={f} value={f}>
                    {f}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Framework</TableHead>
                  <TableHead>Control ID</TableHead>
                  <TableHead>Control Title</TableHead>
                  <TableHead>Traditional Requirement</TableHead>
                  <TableHead>Agent Implementation</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Gap</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMappings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                      No control mappings found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredMappings.map((mapping) => (
                    <TableRow key={mapping.id} data-testid={`row-mapping-${mapping.id}`}>
                      <TableCell className="font-medium">{mapping.framework}</TableCell>
                      <TableCell>{mapping.controlId}</TableCell>
                      <TableCell>{mapping.controlTitle}</TableCell>
                      <TableCell className="max-w-[200px] truncate text-muted-foreground">
                        {mapping.traditionalRequirement || "-"}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-muted-foreground">
                        {mapping.agentImplementation || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            STATUS_COLORS[mapping.implementationStatus || "not_started"]
                          }
                        >
                          {mapping.implementationStatus?.replace(/_/g, " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            mapping.priority === "high"
                              ? "bg-red-500/15 text-red-700 dark:text-red-400 border-0"
                              : mapping.priority === "medium"
                                ? "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-0"
                                : "bg-muted text-muted-foreground border-0"
                          }
                        >
                          {mapping.priority}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[150px] truncate text-muted-foreground">
                        {mapping.gap || "-"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="risk" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Critical/High Risk Agents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{highCriticalRisk.length}</div>
                <p className="text-sm text-muted-foreground mt-1">
                  of {agents.length} total agents
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Overdue Reviews
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {agents.filter(
                    (a) => a.nextReviewDate && new Date(a.nextReviewDate) < new Date()
                  ).length}
                </div>
                <p className="text-sm text-muted-foreground mt-1">agents need review</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Low Implementation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {agents.filter((a) => {
                    const pct =
                      (a.controlsTotal || 0) > 0
                        ? ((a.controlsImplemented || 0) / (a.controlsTotal || 1)) * 100
                        : 0;
                    return pct < 50 && (a.controlsTotal || 0) > 0;
                  }).length}
                </div>
                <p className="text-sm text-muted-foreground mt-1">agents below 50% compliance</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Risk Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-3">
                {RISK_LEVELS.map((level) => {
                  const count = agents.filter((a) => a.riskLevel === level).length;
                  return (
                    <div
                      key={level}
                      className="text-center p-3 rounded-md border"
                      data-testid={`risk-card-${level}`}
                    >
                      <div className="text-2xl font-bold">{count}</div>
                      <Badge variant="outline" className={`mt-1 ${RISK_COLORS[level]}`}>
                        {level}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Per-Agent Risk Scores</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {agents.map((agent) => {
                const riskScore =
                  agent.riskLevel === "critical"
                    ? 95
                    : agent.riskLevel === "high"
                      ? 75
                      : agent.riskLevel === "medium"
                        ? 50
                        : agent.riskLevel === "low"
                          ? 25
                          : 10;
                return (
                  <div key={agent.id} className="flex items-center gap-4">
                    <span className="text-sm font-medium w-40 truncate">{agent.name}</span>
                    <Progress value={riskScore} className="flex-1" />
                    <Badge variant="outline" className={`w-20 justify-center ${RISK_COLORS[agent.riskLevel || "medium"]}`}>
                      {agent.riskLevel}
                    </Badge>
                  </div>
                );
              })}
              {agents.length === 0 && (
                <p className="text-center text-muted-foreground py-4">No agents to display.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="identities" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agents.map((agent) => (
              <Card key={agent.id} data-testid={`identity-card-${agent.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Bot className="w-4 h-4" />
                      {agent.name}
                    </CardTitle>
                    <Badge
                      variant="outline"
                      className={
                        agent.status === "active"
                          ? "bg-green-500/15 text-green-700 dark:text-green-400 border-0"
                          : "bg-muted text-muted-foreground border-0"
                      }
                    >
                      {agent.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Owner:</span>{" "}
                      {agent.owner || "-"}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Vendor:</span>{" "}
                      {agent.vendor || "-"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm text-muted-foreground">Access:</span>
                    <Badge variant="outline" className="border-0 bg-muted capitalize">
                      {agent.accessScope === "full_system" ? (
                        <><Unlock className="w-3 h-3 mr-1" /> Full System</>
                      ) : agent.accessScope === "read_only" ? (
                        <><Eye className="w-3 h-3 mr-1" /> Read Only</>
                      ) : agent.accessScope === "sandbox" ? (
                        <><Lock className="w-3 h-3 mr-1" /> Sandbox</>
                      ) : (
                        <>{agent.accessScope?.replace(/_/g, " ")}</>
                      )}
                    </Badge>
                    {agent.dataClassification && (
                      <Badge variant="outline" className="border-0 bg-muted">
                        <Database className="w-3 h-3 mr-1" />
                        {agent.dataClassification}
                      </Badge>
                    )}
                  </div>
                  {agent.capabilities && agent.capabilities.length > 0 && (
                    <div>
                      <span className="text-sm text-muted-foreground">Capabilities:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {agent.capabilities.map((cap, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {cap}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2 text-sm border-t pt-2">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      Last assessed:{" "}
                      {agent.lastAssessmentDate
                        ? format(new Date(agent.lastAssessmentDate), "MMM d, yyyy")
                        : "Never"}
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      Next review:{" "}
                      {agent.nextReviewDate
                        ? format(new Date(agent.nextReviewDate), "MMM d, yyyy")
                        : "Not scheduled"}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {agents.length === 0 && (
              <div className="col-span-2 text-center text-muted-foreground py-8">
                No non-human identities registered.
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <div className="flex items-center gap-4 flex-wrap">
            <Select value={auditAgentFilter} onValueChange={setAuditAgentFilter}>
              <SelectTrigger className="w-[200px]" data-testid="select-audit-agent">
                <SelectValue placeholder="Filter by Agent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Agents</SelectItem>
                {agents.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={auditEventTypeFilter} onValueChange={setAuditEventTypeFilter}>
              <SelectTrigger className="w-[200px]" data-testid="select-audit-event-type">
                <SelectValue placeholder="Filter by Event Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Event Types</SelectItem>
                {uniqueEventTypes.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t.replace(/_/g, " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Agent</TableHead>
                  <TableHead>Event Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead>Review Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAuditEvents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      No audit events found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAuditEvents.map((event) => (
                    <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
                      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                        {event.timestamp
                          ? format(new Date(event.timestamp), "MMM d, yyyy HH:mm")
                          : "-"}
                      </TableCell>
                      <TableCell className="font-medium">
                        {getAgentName(event.agentId)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            EVENT_TYPE_COLORS[event.eventType] ||
                            "bg-muted text-muted-foreground border-0"
                          }
                        >
                          {event.eventType.replace(/_/g, " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[300px] truncate">
                        {event.description}
                      </TableCell>
                      <TableCell>
                        {event.riskScore !== null && event.riskScore !== undefined ? (
                          <div className="flex items-center gap-2">
                            <Progress value={event.riskScore} className="w-12" />
                            <span className="text-sm">{event.riskScore}</span>
                          </div>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            event.reviewStatus === "reviewed"
                              ? "bg-green-500/15 text-green-700 dark:text-green-400 border-0"
                              : event.reviewStatus === "flagged"
                                ? "bg-red-500/15 text-red-700 dark:text-red-400 border-0"
                                : "bg-muted text-muted-foreground border-0"
                          }
                        >
                          {event.reviewStatus || "pending"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      <Sheet open={!!selectedAgent} onOpenChange={(open) => !open && setSelectedAgent(null)}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          {selectedAgent && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Bot className="w-5 h-5" />
                  {selectedAgent.name}
                </SheetTitle>
                <SheetDescription>{selectedAgent.description || "No description"}</SheetDescription>
              </SheetHeader>
              <div className="space-y-4 mt-6">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className={RISK_COLORS[selectedAgent.riskLevel || "medium"]}>
                    {selectedAgent.riskLevel} risk
                  </Badge>
                  <Badge
                    variant="outline"
                    className={
                      selectedAgent.status === "active"
                        ? "bg-green-500/15 text-green-700 dark:text-green-400 border-0"
                        : "bg-muted text-muted-foreground border-0"
                    }
                  >
                    {selectedAgent.status}
                  </Badge>
                  <Badge variant="outline" className="border-0 bg-muted capitalize">
                    {selectedAgent.agentType?.replace(/_/g, " ")}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">Vendor</span>
                    <p className="font-medium">{selectedAgent.vendor || "-"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Version</span>
                    <p className="font-medium">{selectedAgent.version || "-"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Owner</span>
                    <p className="font-medium">{selectedAgent.owner || "-"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Department</span>
                    <p className="font-medium">{selectedAgent.department || "-"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Access Scope</span>
                    <p className="font-medium capitalize">
                      {selectedAgent.accessScope?.replace(/_/g, " ")}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Data Classification</span>
                    <p className="font-medium">{selectedAgent.dataClassification || "-"}</p>
                  </div>
                </div>
                {selectedAgent.dataAccessDescription && (
                  <div>
                    <span className="text-sm text-muted-foreground">Data Access</span>
                    <p className="text-sm mt-1">{selectedAgent.dataAccessDescription}</p>
                  </div>
                )}
                {selectedAgent.capabilities && selectedAgent.capabilities.length > 0 && (
                  <div>
                    <span className="text-sm text-muted-foreground">Capabilities</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedAgent.capabilities.map((cap, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {cap}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {selectedAgent.frameworksMapped && selectedAgent.frameworksMapped.length > 0 && (
                  <div>
                    <span className="text-sm text-muted-foreground">Frameworks</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedAgent.frameworksMapped.map((fw, i) => (
                        <Badge key={i} variant="outline" className="text-xs border-0 bg-muted">
                          {fw}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                <div className="border-t pt-3">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-sm text-muted-foreground">Compliance</span>
                    <span className="text-sm font-medium">
                      {selectedAgent.controlsImplemented || 0}/{selectedAgent.controlsTotal || 0}
                    </span>
                  </div>
                  <Progress
                    value={
                      (selectedAgent.controlsTotal || 0) > 0
                        ? ((selectedAgent.controlsImplemented || 0) /
                            (selectedAgent.controlsTotal || 1)) *
                          100
                        : 0
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm border-t pt-3">
                  <div>
                    <span className="text-muted-foreground">Last Assessed</span>
                    <p className="font-medium">
                      {selectedAgent.lastAssessmentDate
                        ? format(new Date(selectedAgent.lastAssessmentDate), "MMM d, yyyy")
                        : "Never"}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Next Review</span>
                    <p className="font-medium">
                      {selectedAgent.nextReviewDate
                        ? format(new Date(selectedAgent.nextReviewDate), "MMM d, yyyy")
                        : "Not scheduled"}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
