import { useState, Fragment } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  Bot,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Activity,
  XCircle,
  Archive,
  ShieldCheck,
  ShieldAlert,
  Clock,
  ChevronDown,
  ChevronRight,
  FileInput,
  FileOutput,
  Database,
  Lock,
  RotateCcw,
  Flag,
  ArrowUpCircle,
  ClipboardCheck,
  ClipboardList,
  Cpu,
  Zap,
  TrendingUp,
  AlertOctagon,
  Plus,
  LinkIcon,
  ExternalLink,
  Loader2,
  CheckSquare,
  Square,
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";

type DashboardMode = "tenant" | "partner" | "admin";

interface AITrustDashboardProps {
  mode: DashboardMode;
}

interface TrustDashboardData {
  trustScore: number;
  agentCount: number;
  statusCounts: Record<string, number>;
  riskCounts: Record<string, number>;
  controlCoverage: { implemented: number; total: number; percentage: number };
  frameworkCoverage: Record<string, { implemented: number; total: number }>;
  recentAuditEvents: Array<{
    id: string;
    agentId: string | null;
    agentName?: string;
    eventType: string;
    description: string;
    inputData: Record<string, unknown> | null;
    outputData: Record<string, unknown> | null;
    dataAccessed: string[] | null;
    riskScore: number | null;
    accountableUser: string | null;
    reviewStatus: string | null;
    timestamp: string | null;
  }>;
  guardrailStatus: Array<{
    agentId: string;
    agentName: string;
    status: string;
    riskLevel: string;
    controlsImplemented: number;
    controlsTotal: number;
    hasGaps: boolean;
  }>;
  pendingReviewCount?: number;
  highRiskEventCount?: number;
  validationSummary?: {
    total: number;
    passed: number;
    warnings: number;
    failed: number;
    avgScore: number;
    highHallucinationRisk: number;
  };
  providerBreakdown?: Array<{
    vendor: string;
    agentCount: number;
    riskLevels: Record<string, number>;
  }>;
  platformTrustScore?: number;
  totalAgents?: number;
  totalOrganizations?: number;
  partnerTrustScore?: number;
  clientOrganizations?: number;
}

const RISK_BADGE_CLASSES: Record<string, string> = {
  critical: "bg-red-600/15 text-red-700 dark:text-red-400 border-0",
  high: "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-0",
  medium: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-0",
  low: "bg-green-500/15 text-green-700 dark:text-green-400 border-0",
  minimal: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-0",
};

const STATUS_BADGE_CLASSES: Record<string, string> = {
  active: "bg-green-500/15 text-green-700 dark:text-green-400 border-0",
  inactive: "bg-muted text-muted-foreground border-0",
  under_review: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-0",
  deprecated: "bg-red-500/15 text-red-700 dark:text-red-400 border-0",
  quarantined: "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-0",
};

function getEndpointPath(mode: DashboardMode): string {
  switch (mode) {
    case "admin":
      return "/api/ai-agent-governance/trust-dashboard/global";
    case "partner":
      return "/api/ai-agent-governance/trust-dashboard/partner";
    default:
      return "/api/ai-agent-governance/trust-dashboard";
  }
}

function getModeLabel(mode: DashboardMode): string {
  switch (mode) {
    case "admin":
      return "Platform-Wide";
    case "partner":
      return "Partner Portfolio";
    default:
      return "Organization";
  }
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
}

function getScoreRingColor(score: number): string {
  if (score >= 80) return "stroke-emerald-500";
  if (score >= 60) return "stroke-yellow-500";
  return "stroke-red-500";
}

function TrustScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center" data-testid="trust-score-ring">
      <div className="relative">
        <svg width="140" height="140" viewBox="0 0 128 128">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            className="text-muted/30"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={getScoreRingColor(score)}
            transform="rotate(-90 64 64)"
            style={{ transition: "stroke-dashoffset 0.6s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`text-3xl font-bold ${getScoreColor(score)}`}
            data-testid="text-trust-score"
          >
            {score}
          </span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
      </div>
      <p className="text-sm font-medium mt-2">Trust Score</p>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6" data-testid="loading-skeleton">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Skeleton className="h-48" />
        <Skeleton className="h-48 md:col-span-2" />
      </div>
      <Skeleton className="h-40" />
      <Skeleton className="h-64" />
      <Skeleton className="h-48" />
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <Card data-testid="error-state">
      <CardContent className="py-12 text-center">
        <XCircle className="w-10 h-10 mx-auto mb-3 text-destructive opacity-60" />
        <p className="text-sm text-muted-foreground">{message}</p>
      </CardContent>
    </Card>
  );
}

function AuditEventDetailPanel({
  event,
}: {
  event: TrustDashboardData["recentAuditEvents"][number];
}) {
  const hasInput = event.inputData && Object.keys(event.inputData).length > 0;
  const hasOutput = event.outputData && Object.keys(event.outputData).length > 0;
  const hasDataAccessed = event.dataAccessed && event.dataAccessed.length > 0;

  return (
    <div className="px-4 py-3 bg-muted/30 space-y-3" data-testid={`detail-panel-${event.id}`}>
      <p className="text-sm text-foreground">{event.description}</p>
      {event.accountableUser && (
        <p className="text-xs text-muted-foreground">
          Accountable: <span className="font-medium text-foreground">{event.accountableUser}</span>
        </p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {hasInput && (
          <div
            className="rounded-md border bg-background p-3"
            data-testid={`input-data-${event.id}`}
          >
            <div className="flex items-center gap-1.5 mb-2 text-xs font-medium text-muted-foreground">
              <FileInput className="w-3.5 h-3.5" />
              Input Data
            </div>
            <dl className="space-y-1">
              {Object.entries(event.inputData!).map(([key, val]) => (
                <div key={key} className="flex items-start gap-2 text-xs">
                  <dt className="text-muted-foreground shrink-0 min-w-[100px]">{key}:</dt>
                  <dd className="font-mono text-foreground break-all">
                    {typeof val === "object" ? JSON.stringify(val) : String(val)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        {hasOutput && (
          <div
            className="rounded-md border bg-background p-3"
            data-testid={`output-data-${event.id}`}
          >
            <div className="flex items-center gap-1.5 mb-2 text-xs font-medium text-muted-foreground">
              <FileOutput className="w-3.5 h-3.5" />
              Output Data
            </div>
            <dl className="space-y-1">
              {Object.entries(event.outputData!).map(([key, val]) => (
                <div key={key} className="flex items-start gap-2 text-xs">
                  <dt className="text-muted-foreground shrink-0 min-w-[100px]">{key}:</dt>
                  <dd className="font-mono text-foreground break-all">
                    {typeof val === "object" ? JSON.stringify(val) : String(val)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
      {hasDataAccessed && (
        <div className="flex items-start gap-2 text-xs" data-testid={`data-accessed-${event.id}`}>
          <Database className="w-3.5 h-3.5 mt-0.5 text-muted-foreground shrink-0" />
          <span className="text-muted-foreground">Data Sources:</span>
          <span className="font-medium">{event.dataAccessed!.join(", ")}</span>
        </div>
      )}
    </div>
  );
}

async function patchAgent(id: string, body: Record<string, unknown>) {
  return apiRequest("PATCH", `/api/ai-agent-governance/agents/${id}`, body);
}

async function patchAuditEvent(id: string, reviewStatus: string) {
  return apiRequest("PATCH", `/api/ai-agent-governance/audit-events/${id}`, { reviewStatus });
}

function RegisterAgentDialog({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: "",
    agentType: "copilot" as string,
    riskLevel: "medium" as string,
    accessScope: "function_specific" as string,
    vendor: "",
    version: "",
    description: "",
  });

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast({
        title: "Name required",
        description: "Please enter an agent name.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("POST", "/api/ai-agent-governance/agents", {
        name: form.name.trim(),
        agentType: form.agentType,
        riskLevel: form.riskLevel,
        accessScope: form.accessScope,
        vendor: form.vendor.trim() || null,
        version: form.version.trim() || null,
        description: form.description.trim() || null,
        capabilities: [],
        frameworksMapped: [],
        controlsImplemented: 0,
        controlsTotal: 0,
      });
      toast({
        title: "Agent registered",
        description: `${form.name} has been added to the registry.`,
      });
      setForm({
        name: "",
        agentType: "copilot",
        riskLevel: "medium",
        accessScope: "function_specific",
        vendor: "",
        version: "",
        description: "",
      });
      setOpen(false);
      onSuccess();
    } catch {
      toast({
        title: "Registration failed",
        description: "Could not register the agent. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" data-testid="btn-register-agent">
          <Plus className="w-4 h-4 mr-1" />
          Register Agent
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-register-agent">
        <DialogHeader>
          <DialogTitle>Register AI Agent</DialogTitle>
          <DialogDescription>
            Add a new AI agent to your governance registry for tracking and compliance.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="agent-name">Name *</Label>
            <Input
              id="agent-name"
              placeholder="e.g., Griot"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              data-testid="input-agent-name"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Agent Type</Label>
              <Select
                value={form.agentType}
                onValueChange={(v) => setForm((f) => ({ ...f, agentType: v }))}
              >
                <SelectTrigger data-testid="select-agent-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="autonomous">Autonomous</SelectItem>
                  <SelectItem value="semi_autonomous">Semi-Autonomous</SelectItem>
                  <SelectItem value="copilot">Guide</SelectItem>
                  <SelectItem value="rule_based">Rule-Based</SelectItem>
                  <SelectItem value="multi_agent">Multi-Agent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Risk Level</Label>
              <Select
                value={form.riskLevel}
                onValueChange={(v) => setForm((f) => ({ ...f, riskLevel: v }))}
              >
                <SelectTrigger data-testid="select-risk-level">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="minimal">Minimal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Access Scope</Label>
              <Select
                value={form.accessScope}
                onValueChange={(v) => setForm((f) => ({ ...f, accessScope: v }))}
              >
                <SelectTrigger data-testid="select-access-scope">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full_system">Full System</SelectItem>
                  <SelectItem value="department">Department</SelectItem>
                  <SelectItem value="function_specific">Function Specific</SelectItem>
                  <SelectItem value="read_only">Read Only</SelectItem>
                  <SelectItem value="sandbox">Sandbox</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="agent-vendor">Vendor / Provider</Label>
              <Input
                id="agent-vendor"
                placeholder="e.g., OpenAI, Anthropic"
                value={form.vendor}
                onChange={(e) => setForm((f) => ({ ...f, vendor: e.target.value }))}
                data-testid="input-agent-vendor"
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="agent-version">Version</Label>
            <Input
              id="agent-version"
              placeholder="e.g., 1.0.0"
              value={form.version}
              onChange={(e) => setForm((f) => ({ ...f, version: e.target.value }))}
              data-testid="input-agent-version"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="agent-description">Description</Label>
            <Input
              id="agent-description"
              placeholder="What does this agent do?"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              data-testid="input-agent-description"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            data-testid="btn-cancel-register"
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting} data-testid="btn-submit-register">
            {submitting && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}
            Register Agent
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function MapControlDialog({
  agentId,
  agentName,
  onSuccess,
}: {
  agentId: string;
  agentName: string;
  onSuccess: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const [form, setForm] = useState({
    framework: "ISO 42001",
    controlId: "",
    controlTitle: "",
    agentImplementation: "",
    implementationStatus: "in_progress" as string,
  });

  const handleSubmit = async () => {
    if (!form.controlId.trim() || !form.controlTitle.trim()) {
      toast({
        title: "Missing fields",
        description: "Control ID and title are required.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("POST", "/api/ai-agent-governance/control-mappings", {
        agentId,
        framework: form.framework,
        controlId: form.controlId.trim(),
        controlTitle: form.controlTitle.trim(),
        agentImplementation: form.agentImplementation.trim() || null,
        implementationStatus: form.implementationStatus,
      });
      toast({ title: "Control mapped", description: `${form.controlId} mapped to ${agentName}.` });
      setForm({
        framework: "ISO 42001",
        controlId: "",
        controlTitle: "",
        agentImplementation: "",
        implementationStatus: "in_progress",
      });
      setOpen(false);
      onSuccess();
    } catch {
      toast({
        title: "Mapping failed",
        description: "Could not create control mapping. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          data-testid={`btn-map-control-${agentId}`}
          title="Map a compliance control"
        >
          <LinkIcon className="w-3 h-3 mr-1" />
          Map Control
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]" data-testid="dialog-map-control">
        <DialogHeader>
          <DialogTitle>Map Control to {agentName}</DialogTitle>
          <DialogDescription>
            Link a compliance framework control to this agent's governance scope.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Framework</Label>
            <Select
              value={form.framework}
              onValueChange={(v) => setForm((f) => ({ ...f, framework: v }))}
            >
              <SelectTrigger data-testid="select-control-framework">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ISO 42001">ISO 42001</SelectItem>
                <SelectItem value="EU AI Act">EU AI Act</SelectItem>
                <SelectItem value="SOC 2">SOC 2</SelectItem>
                <SelectItem value="ISO 27001">ISO 27001</SelectItem>
                <SelectItem value="GDPR">GDPR</SelectItem>
                <SelectItem value="NIST AI RMF">NIST AI RMF</SelectItem>
                <SelectItem value="MiCA">MiCA</SelectItem>
                <SelectItem value="DORA">DORA</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="control-id">Control ID *</Label>
              <Input
                id="control-id"
                placeholder="e.g., A.6.2.1"
                value={form.controlId}
                onChange={(e) => setForm((f) => ({ ...f, controlId: e.target.value }))}
                data-testid="input-control-id"
              />
            </div>
            <div className="grid gap-2">
              <Label>Status</Label>
              <Select
                value={form.implementationStatus}
                onValueChange={(v) => setForm((f) => ({ ...f, implementationStatus: v }))}
              >
                <SelectTrigger data-testid="select-impl-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="implemented">Implemented</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="not_started">Not Started</SelectItem>
                  <SelectItem value="not_applicable">N/A</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="control-title">Control Title *</Label>
            <Input
              id="control-title"
              placeholder="e.g., AI System Risk Assessment"
              value={form.controlTitle}
              onChange={(e) => setForm((f) => ({ ...f, controlTitle: e.target.value }))}
              data-testid="input-control-title"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="agent-impl">How the Agent Implements This</Label>
            <Input
              id="agent-impl"
              placeholder="Describe the agent's implementation approach"
              value={form.agentImplementation}
              onChange={(e) => setForm((f) => ({ ...f, agentImplementation: e.target.value }))}
              data-testid="input-agent-implementation"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} data-testid="btn-cancel-mapping">
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting} data-testid="btn-submit-mapping">
            {submitting && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}
            Map Control
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function InternalGovernancePanel() {
  const { toast } = useToast();
  const [runningInventory, setRunningInventory] = useState(false);
  const [generatingPack, setGeneratingPack] = useState(false);
  const [systemDescription, setSystemDescription] = useState<string | null>(null);

  const runInventory = async () => {
    setRunningInventory(true);
    try {
      const res = await apiRequest("POST", "/api/audit/run-internal-inventory", {});
      const data = await res.json();
      toast({
        title: "Inventory Complete",
        description: `Indexed ${data.totalAssets} digital assets (Agents: ${data.agentsCount}, Capabilities: ${data.capabilitiesCount}).`,
      });
    } catch (err: any) {
      toast({ title: "Inventory Failed", description: err.message, variant: "destructive" });
    } finally {
      setRunningInventory(false);
    }
  };

  const generatePack = async () => {
    setGeneratingPack(true);
    try {
      const res = await apiRequest("POST", "/api/audit/generate-internal-soc2", {});
      const data = await res.json();
      toast({
        title: "Proof Generated",
        description: `Internal SOC 2 pack signed. Tracking ID: ${data.id.substring(0, 8)}...`,
      });
    } catch (err: any) {
      toast({ title: "Generation Failed", description: err.message, variant: "destructive" });
    } finally {
      setGeneratingPack(false);
    }
  };

  const fetchSystemDescription = async () => {
    try {
      const res = await apiRequest("GET", "/api/audit/system-description");
      const data = await res.json();
      setSystemDescription(data.description);
    } catch (err: any) {
      toast({ title: "Fetch Failed", description: err.message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-4" data-testid="panel-internal-governance">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-primary">
              <Zap className="w-4 h-4" /> Platform Self-Inventory
            </CardTitle>
            <CardDescription>
              Scan HALOGATE codebase to index internal agents and capabilities.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full"
              onClick={runInventory}
              disabled={runningInventory}
              data-testid="btn-run-self-inventory"
            >
              {runningInventory ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Database className="w-4 h-4 mr-2" />
              )}
              Update Asset Registry
            </Button>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20 bg-emerald-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" /> Sovereign Proof Engine
            </CardTitle>
            <CardDescription>
              Generate cryptographically signed SOC 2 evidence via Ghost Auditor.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              className="w-full border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10"
              onClick={generatePack}
              disabled={generatingPack}
              data-testid="btn-generate-internal-soc2"
            >
              {generatingPack ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Lock className="w-4 h-4 mr-2" />
              )}
              Produce Signed SOC 2 Pack
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Archive className="w-4 h-4 text-muted-foreground" /> System Description Logic
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={fetchSystemDescription}>
              {systemDescription ? "Refresh" : "Load Description"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {systemDescription ? (
            <div className="rounded-md bg-muted/30 p-4 font-mono text-xs whitespace-pre-wrap max-h-48 overflow-y-auto border">
              {systemDescription}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground border border-dashed rounded-md">
              <ClipboardCheck className="w-8 h-8 mb-2 opacity-20" />
              <p className="text-xs">
                No formal description loaded. Load to view 2026 Sovereign Logic.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AITrustDashboard({ mode }: AITrustDashboardProps) {
  const endpointPath = getEndpointPath(mode);
  const modeLabel = getModeLabel(mode);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set());
  const [selectedEvents, setSelectedEvents] = useState<Set<string>>(new Set());

  const { data, isLoading, isError } = useQuery<TrustDashboardData>({
    queryKey: [endpointPath],
  });

  const agentMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) =>
      patchAgent(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [endpointPath] }),
  });

  const eventMutation = useMutation({
    mutationFn: ({ id, reviewStatus }: { id: string; reviewStatus: string }) =>
      patchAuditEvent(id, reviewStatus),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [endpointPath] }),
  });

  const bulkReviewMutation = useMutation({
    mutationFn: async ({ ids, reviewStatus }: { ids: string[]; reviewStatus: string }) => {
      await Promise.all(ids.map((id) => patchAuditEvent(id, reviewStatus)));
      return ids.length;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: [endpointPath] });
      setSelectedEvents(new Set());
      toast({ title: "Bulk update complete", description: `${count} events updated.` });
    },
  });

  const toggleEvent = (id: string) => {
    setExpandedEvents((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectEvent = (id: string) => {
    setSelectedEvents((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleRefreshData = () => {
    queryClient.invalidateQueries({ queryKey: [endpointPath] });
  };

  if (isLoading) return <LoadingSkeleton />;
  if (isError || !data)
    return <ErrorState message="Failed to load AI Trust Dashboard data. Please try again later." />;

  const trustScore = data.trustScore ?? data.platformTrustScore ?? data.partnerTrustScore ?? 0;
  const agentCount = data.agentCount ?? data.totalAgents ?? 0;
  const statusCounts = data.statusCounts || {};
  const riskCounts = data.riskCounts || {};
  const controlCoverage = data.controlCoverage || { implemented: 0, total: 0, percentage: 0 };
  const frameworkCoverage = data.frameworkCoverage || {};
  const recentEvents = data.recentAuditEvents || [];
  const guardrailStatus = data.guardrailStatus || [];

  const activeCount = statusCounts.active || 0;
  const suspendedCount = (statusCounts.quarantined || 0) + (statusCounts.under_review || 0);
  const retiredCount = (statusCounts.deprecated || 0) + (statusCounts.inactive || 0);
  const pendingReviewCount = data.pendingReviewCount ?? 0;
  const highRiskEventCount = data.highRiskEventCount ?? 0;

  const frameworkEntries = Object.entries(frameworkCoverage).map(([framework, counts]) => ({
    framework,
    implemented: counts.implemented,
    total: counts.total,
    pct: counts.total > 0 ? Math.round((counts.implemented / counts.total) * 100) : 0,
  }));

  const agentsWithGaps = guardrailStatus.filter((gs) => gs.hasGaps);
  const quarantinedAgents = guardrailStatus.filter((gs) => gs.status === "quarantined");
  const pendingEvents = recentEvents.filter((e) => (e.reviewStatus || "pending") === "pending");
  const highRiskEvents = recentEvents.filter((e) => e.riskScore !== null && e.riskScore >= 80);
  const hasAttentionItems =
    agentsWithGaps.length > 0 ||
    quarantinedAgents.length > 0 ||
    pendingEvents.length > 0 ||
    highRiskEvents.length > 0;

  const selectablePendingEvents = recentEvents.filter(
    (e) => (e.reviewStatus || "pending") === "pending",
  );
  const allPendingSelected =
    selectablePendingEvents.length > 0 &&
    selectablePendingEvents.every((e) => selectedEvents.has(e.id));

  return (
    <div className="space-y-6" data-testid="ai-trust-dashboard">
      {mode === "admin" && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Cpu className="w-5 h-5 text-primary" /> HALOGATE Platform Sovereignty
          </h2>
          <InternalGovernancePanel />
        </div>
      )}

      {mode === "tenant" && (
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-lg font-semibold" data-testid="text-dashboard-title">
              AI Trust & Governance
            </h2>
            <p className="text-sm text-muted-foreground">
              Monitor, govern, and take action on your AI agents
            </p>
          </div>
          <div className="flex items-center gap-2">
            <RegisterAgentDialog onSuccess={handleRefreshData} />
            <Link href="/ai-agent-governance">
              <Button size="sm" variant="outline" data-testid="btn-full-governance">
                <ExternalLink className="w-4 h-4 mr-1" />
                Full Registry
              </Button>
            </Link>
          </div>
        </div>
      )}

      {hasAttentionItems && mode === "tenant" && (
        <Card className="border-yellow-500/30 bg-yellow-500/5" data-testid="card-needs-attention">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-500" />
              Needs Attention
            </CardTitle>
            <CardDescription>
              Items requiring your action to maintain governance compliance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {highRiskEvents.length > 0 && (
                <div
                  className="flex items-center justify-between gap-4 p-3 rounded-md bg-red-500/10 border border-red-500/20"
                  data-testid="attention-high-risk-events"
                >
                  <div className="flex items-center gap-2">
                    <AlertOctagon className="w-4 h-4 text-red-500 shrink-0" />
                    <span className="text-sm">
                      <span className="font-semibold">{highRiskEvents.length}</span> high-risk event
                      {highRiskEvents.length !== 1 ? "s" : ""} need review
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      const eventEl = document.querySelector(
                        '[data-testid="card-recent-audit-events"]',
                      );
                      eventEl?.scrollIntoView({ behavior: "smooth" });
                    }}
                    data-testid="btn-goto-high-risk-events"
                  >
                    Review Events
                  </Button>
                </div>
              )}
              {pendingEvents.length > 0 && highRiskEvents.length === 0 && (
                <div
                  className="flex items-center justify-between gap-4 p-3 rounded-md bg-yellow-500/10 border border-yellow-500/20"
                  data-testid="attention-pending-reviews"
                >
                  <div className="flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-yellow-500 shrink-0" />
                    <span className="text-sm">
                      <span className="font-semibold">{pendingEvents.length}</span> event
                      {pendingEvents.length !== 1 ? "s" : ""} pending review
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const eventEl = document.querySelector(
                        '[data-testid="card-recent-audit-events"]',
                      );
                      eventEl?.scrollIntoView({ behavior: "smooth" });
                    }}
                    data-testid="btn-goto-pending-events"
                  >
                    Review Now
                  </Button>
                </div>
              )}
              {agentsWithGaps.length > 0 && (
                <div
                  className="flex items-center justify-between gap-4 p-3 rounded-md bg-yellow-500/10 border border-yellow-500/20"
                  data-testid="attention-control-gaps"
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-yellow-500 shrink-0" />
                    <span className="text-sm">
                      <span className="font-semibold">{agentsWithGaps.length}</span> agent
                      {agentsWithGaps.length !== 1 ? "s" : ""} with control mapping gaps
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const el = document.querySelector('[data-testid="card-guardrail-status"]');
                      el?.scrollIntoView({ behavior: "smooth" });
                    }}
                    data-testid="btn-goto-gaps"
                  >
                    Map Controls
                  </Button>
                </div>
              )}
              {quarantinedAgents.length > 0 && (
                <div
                  className="flex items-center justify-between gap-4 p-3 rounded-md bg-orange-500/10 border border-orange-500/20"
                  data-testid="attention-quarantined"
                >
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-orange-500 shrink-0" />
                    <span className="text-sm">
                      <span className="font-semibold">{quarantinedAgents.length}</span> agent
                      {quarantinedAgents.length !== 1 ? "s" : ""} quarantined — awaiting decision
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const el = document.querySelector('[data-testid="card-guardrail-status"]');
                      el?.scrollIntoView({ behavior: "smooth" });
                    }}
                    data-testid="btn-goto-quarantined"
                  >
                    Decide
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-trust-score">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {modeLabel} Trust Score
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center pb-6">
            <TrustScoreRing score={trustScore} />
          </CardContent>
        </Card>

        <Card className="md:col-span-2" data-testid="card-agent-registry-summary">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Agent Registry Summary
                </CardTitle>
                <CardDescription>
                  {agentCount} total agents across {modeLabel.toLowerCase()}
                </CardDescription>
              </div>
              {mode === "tenant" && agentCount === 0 && (
                <RegisterAgentDialog onSuccess={handleRefreshData} />
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="space-y-1" data-testid="stat-active-agents">
                <div className="flex items-center gap-2 text-muted-foreground text-xs">
                  <Activity className="w-3.5 h-3.5" />
                  Active
                </div>
                <p className="text-2xl font-bold">{activeCount}</p>
              </div>
              <div className="space-y-1" data-testid="stat-suspended-agents">
                <div className="flex items-center gap-2 text-muted-foreground text-xs">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Under Review
                </div>
                <p className="text-2xl font-bold">{suspendedCount}</p>
              </div>
              <div className="space-y-1" data-testid="stat-retired-agents">
                <div className="flex items-center gap-2 text-muted-foreground text-xs">
                  <Archive className="w-3.5 h-3.5" />
                  Retired / Inactive
                </div>
                <p className="text-2xl font-bold">{retiredCount}</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t">
              <p className="text-xs text-muted-foreground mb-2">Risk Distribution</p>
              <div className="flex items-center gap-3 flex-wrap">
                <Badge className={RISK_BADGE_CLASSES.critical}>
                  {riskCounts.critical || 0} Critical
                </Badge>
                <Badge className={RISK_BADGE_CLASSES.high}>{riskCounts.high || 0} High</Badge>
                <Badge className={RISK_BADGE_CLASSES.medium}>{riskCounts.medium || 0} Medium</Badge>
                <Badge className={RISK_BADGE_CLASSES.low}>
                  {(riskCounts.low || 0) + (riskCounts.minimal || 0)} Low/Minimal
                </Badge>
              </div>
            </div>
            {(pendingReviewCount > 0 || highRiskEventCount > 0) && (
              <div className="mt-3 pt-3 border-t flex items-center gap-4 flex-wrap">
                {pendingReviewCount > 0 && (
                  <div
                    className="flex items-center gap-1.5 text-xs text-yellow-600 dark:text-yellow-400"
                    data-testid="stat-pending-reviews"
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    <span className="font-semibold">{pendingReviewCount}</span> event
                    {pendingReviewCount !== 1 ? "s" : ""} pending review
                  </div>
                )}
                {highRiskEventCount > 0 && (
                  <div
                    className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                    data-testid="stat-high-risk-events"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span className="font-semibold">{highRiskEventCount}</span> high-risk event
                    {highRiskEventCount !== 1 ? "s" : ""}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-framework-coverage">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Framework Coverage
          </CardTitle>
          <CardDescription>Control implementation progress by compliance framework</CardDescription>
        </CardHeader>
        <CardContent>
          {frameworkEntries.length === 0 ? (
            <div className="text-center py-6" data-testid="text-no-frameworks">
              <p className="text-sm text-muted-foreground mb-3">
                No framework control mappings found.
              </p>
              {mode === "tenant" && (
                <p className="text-xs text-muted-foreground">
                  Register an agent and map controls to start tracking coverage.
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {frameworkEntries.map((fc) => (
                <div key={fc.framework} data-testid={`framework-row-${fc.framework}`}>
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <span className="text-sm font-medium">{fc.framework}</span>
                    <span className="text-xs text-muted-foreground">
                      {fc.implemented}/{fc.total} controls ({fc.pct}%)
                    </span>
                  </div>
                  <Progress value={fc.pct} className="h-2" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card data-testid="card-recent-audit-events">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Recent Audit Events
              </CardTitle>
              <CardDescription>Last {recentEvents.length} events across all agents</CardDescription>
            </div>
            {mode === "tenant" && selectedEvents.size > 0 && (
              <div className="flex items-center gap-2" data-testid="bulk-actions-bar">
                <span className="text-xs text-muted-foreground">
                  {selectedEvents.size} selected
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={bulkReviewMutation.isPending}
                  onClick={() =>
                    bulkReviewMutation.mutate({
                      ids: Array.from(selectedEvents),
                      reviewStatus: "reviewed",
                    })
                  }
                  data-testid="btn-bulk-review"
                >
                  <ClipboardCheck className="w-3 h-3 mr-1" />
                  Mark Reviewed
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={bulkReviewMutation.isPending}
                  onClick={() =>
                    bulkReviewMutation.mutate({
                      ids: Array.from(selectedEvents),
                      reviewStatus: "flagged",
                    })
                  }
                  data-testid="btn-bulk-flag"
                >
                  <Flag className="w-3 h-3 mr-1" />
                  Flag All
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {recentEvents.length === 0 ? (
            <p
              className="text-sm text-muted-foreground py-4 text-center"
              data-testid="text-no-events"
            >
              No audit events recorded yet.
            </p>
          ) : (
            <Table data-testid="table-audit-events">
              <TableHeader>
                <TableRow>
                  {mode === "tenant" && (
                    <TableHead className="w-8 px-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-6 h-6"
                        onClick={() => {
                          if (allPendingSelected) setSelectedEvents(new Set());
                          else setSelectedEvents(new Set(selectablePendingEvents.map((e) => e.id)));
                        }}
                        data-testid="btn-select-all-events"
                        title="Select all pending events"
                      >
                        {allPendingSelected && selectablePendingEvents.length > 0 ? (
                          <CheckSquare className="w-3.5 h-3.5 text-primary" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-muted-foreground" />
                        )}
                      </Button>
                    </TableHead>
                  )}
                  <TableHead className="w-8"></TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Agent</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Status</TableHead>
                  {mode === "tenant" && <TableHead className="text-right">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentEvents.map((event) => {
                  const isExpanded = expandedEvents.has(event.id);
                  const hasDetail = event.inputData || event.outputData || event.dataAccessed;
                  const reviewStatus = event.reviewStatus || "pending";
                  const isPending = reviewStatus === "pending";
                  const isMutating =
                    eventMutation.isPending && eventMutation.variables?.id === event.id;
                  const isSelected = selectedEvents.has(event.id);
                  const colSpan = mode === "tenant" ? 9 : 7;
                  return (
                    <Fragment key={event.id}>
                      <TableRow
                        data-testid={`row-event-${event.id}`}
                        className={`${hasDetail ? "cursor-pointer hover:bg-muted/50" : ""} ${isSelected ? "bg-primary/5" : ""}`}
                        onClick={() => hasDetail && toggleEvent(event.id)}
                      >
                        {mode === "tenant" && (
                          <TableCell className="w-8 px-2" onClick={(e) => e.stopPropagation()}>
                            {isPending && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-6 h-6"
                                aria-label="Stop"
                                onClick={() => toggleSelectEvent(event.id)}
                                data-testid={`btn-select-event-${event.id}`}
                              >
                                {isSelected ? (
                                  <CheckSquare className="w-3.5 h-3.5 text-primary" />
                                ) : (
                                  <Square className="w-3.5 h-3.5 text-muted-foreground" />
                                )}
                              </Button>
                            )}
                          </TableCell>
                        )}
                        <TableCell className="w-8 px-2">
                          {hasDetail && (
                            <span
                              className="p-0.5 rounded inline-flex"
                              data-testid={`btn-expand-${event.id}`}
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5" />
                              )}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {event.timestamp
                            ? format(new Date(event.timestamp), "MMM dd, HH:mm")
                            : "N/A"}
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {event.agentName || "Unknown"}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className="text-xs"
                            data-testid={`badge-event-type-${event.id}`}
                          >
                            {event.eventType.replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm max-w-[300px] truncate">
                          {event.description}
                        </TableCell>
                        <TableCell>
                          {event.riskScore !== null && event.riskScore !== undefined ? (
                            <span
                              className={`text-xs font-medium ${event.riskScore >= 80 ? "text-red-600 dark:text-red-400" : event.riskScore >= 50 ? "text-yellow-600 dark:text-yellow-400" : "text-green-600 dark:text-green-400"}`}
                              data-testid={`text-risk-score-${event.id}`}
                            >
                              {event.riskScore}
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">--</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              reviewStatus === "reviewed"
                                ? "bg-green-500/15 text-green-700 dark:text-green-400 border-0 text-xs"
                                : reviewStatus === "flagged"
                                  ? "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-0 text-xs"
                                  : reviewStatus === "escalated"
                                    ? "bg-red-500/15 text-red-700 dark:text-red-400 border-0 text-xs"
                                    : "bg-muted text-muted-foreground border-0 text-xs"
                            }
                            data-testid={`badge-review-status-${event.id}`}
                          >
                            {reviewStatus.replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        {mode === "tenant" && (
                          <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1">
                              {isPending && (
                                <>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    disabled={isMutating}
                                    onClick={() =>
                                      eventMutation.mutate({
                                        id: event.id,
                                        reviewStatus: "reviewed",
                                      })
                                    }
                                    data-testid={`btn-review-${event.id}`}
                                    title="Mark as reviewed"
                                  >
                                    <ClipboardCheck className="w-3.5 h-3.5" />
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    disabled={isMutating}
                                    onClick={() =>
                                      eventMutation.mutate({
                                        id: event.id,
                                        reviewStatus: "flagged",
                                      })
                                    }
                                    data-testid={`btn-flag-${event.id}`}
                                    title="Flag for follow-up"
                                  >
                                    <Flag className="w-3.5 h-3.5" />
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    disabled={isMutating}
                                    onClick={() =>
                                      eventMutation.mutate({
                                        id: event.id,
                                        reviewStatus: "escalated",
                                      })
                                    }
                                    data-testid={`btn-escalate-${event.id}`}
                                    title="Escalate"
                                  >
                                    <ArrowUpCircle className="w-3.5 h-3.5" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                      {isExpanded && hasDetail && (
                        <TableRow>
                          <TableCell colSpan={colSpan} className="p-0 border-b">
                            <AuditEventDetailPanel event={event} />
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card data-testid="card-guardrail-status">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            Guardrail Status
          </CardTitle>
          <CardDescription>
            Control mapping completeness and enforcement actions per agent
          </CardDescription>
        </CardHeader>
        <CardContent>
          {guardrailStatus.length === 0 ? (
            <div className="text-center py-6" data-testid="text-no-agents">
              <p className="text-sm text-muted-foreground mb-3">No agents registered.</p>
              {mode === "tenant" && <RegisterAgentDialog onSuccess={handleRefreshData} />}
            </div>
          ) : (
            <div className="space-y-3">
              {guardrailStatus.map((gs) => {
                const isActive = gs.status === "active";
                const isQuarantined = gs.status === "quarantined";
                const isUnderReview = gs.status === "under_review";
                const isMutating =
                  agentMutation.isPending &&
                  (agentMutation.variables as { id: string } | undefined)?.id === gs.agentId;
                return (
                  <div
                    key={gs.agentId}
                    className="flex items-center justify-between gap-4 flex-wrap p-3 rounded-md border"
                    data-testid={`guardrail-row-${gs.agentId}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Bot className="w-4 h-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0">
                        <p
                          className="text-sm font-medium truncate"
                          data-testid={`text-agent-name-${gs.agentId}`}
                        >
                          {gs.agentName}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <Badge className={STATUS_BADGE_CLASSES[gs.status || "active"]}>
                            {(gs.status || "active").replace(/_/g, " ")}
                          </Badge>
                          <Badge className={RISK_BADGE_CLASSES[gs.riskLevel || "medium"]}>
                            {gs.riskLevel || "medium"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Controls</p>
                        <p className="text-sm font-medium">
                          {gs.controlsImplemented}/{gs.controlsTotal}
                        </p>
                      </div>
                      {gs.controlsTotal > 0 ? (
                        gs.hasGaps ? (
                          <ShieldAlert
                            className="w-5 h-5 text-yellow-500"
                            data-testid={`icon-gaps-${gs.agentId}`}
                          />
                        ) : (
                          <CheckCircle2
                            className="w-5 h-5 text-emerald-500"
                            data-testid={`icon-complete-${gs.agentId}`}
                          />
                        )
                      ) : (
                        <AlertTriangle
                          className="w-5 h-5 text-muted-foreground"
                          data-testid={`icon-no-mappings-${gs.agentId}`}
                        />
                      )}
                      {mode === "tenant" && (
                        <div className="flex items-center gap-1 ml-1">
                          <MapControlDialog
                            agentId={gs.agentId}
                            agentName={gs.agentName}
                            onSuccess={handleRefreshData}
                          />
                          {isActive && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isMutating}
                              onClick={() =>
                                agentMutation.mutate({
                                  id: gs.agentId,
                                  body: { status: "under_review" },
                                })
                              }
                              data-testid={`btn-review-agent-${gs.agentId}`}
                              title="Put under review"
                            >
                              <Flag className="w-3 h-3 mr-1" />
                              Review
                            </Button>
                          )}
                          {(isActive || isUnderReview) && (
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={isMutating}
                              onClick={() =>
                                agentMutation.mutate({
                                  id: gs.agentId,
                                  body: { status: "quarantined" },
                                })
                              }
                              data-testid={`btn-quarantine-agent-${gs.agentId}`}
                              title="Quarantine agent"
                            >
                              <Lock className="w-3 h-3 mr-1" />
                              Quarantine
                            </Button>
                          )}
                          {(isQuarantined || isUnderReview) && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isMutating}
                              onClick={() =>
                                agentMutation.mutate({ id: gs.agentId, body: { status: "active" } })
                              }
                              data-testid={`btn-reactivate-agent-${gs.agentId}`}
                              title="Reactivate agent"
                            >
                              <RotateCcw className="w-3 h-3 mr-1" />
                              Reactivate
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {data.validationSummary && data.validationSummary.total > 0 && (
        <Card data-testid="card-validation-signals">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Output Validation Signals
            </CardTitle>
            <CardDescription>
              AI output quality and hallucination risk — last 30 days (
              {data.validationSummary.total} validations)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              <div data-testid="stat-validations-passed">
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  Passed
                </p>
                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {data.validationSummary.passed}
                </p>
              </div>
              <div data-testid="stat-validations-warnings">
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-yellow-500" />
                  Warnings
                </p>
                <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">
                  {data.validationSummary.warnings}
                </p>
              </div>
              <div data-testid="stat-validations-failed">
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <XCircle className="w-3 h-3 text-red-500" />
                  Failed
                </p>
                <p className="text-xl font-bold text-red-600 dark:text-red-400">
                  {data.validationSummary.failed}
                </p>
              </div>
              <div data-testid="stat-validations-avg-score">
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  Avg Score
                </p>
                <p
                  className={`text-xl font-bold ${getScoreColor(data.validationSummary.avgScore)}`}
                >
                  {data.validationSummary.avgScore}
                </p>
              </div>
            </div>
            {data.validationSummary.highHallucinationRisk > 0 && (
              <div
                className="flex items-center gap-2 p-3 rounded-md bg-orange-500/10 border border-orange-500/20"
                data-testid="alert-hallucination-risk"
              >
                <AlertOctagon className="w-4 h-4 text-orange-500 shrink-0" />
                <p className="text-sm text-orange-700 dark:text-orange-400">
                  <span className="font-semibold">
                    {data.validationSummary.highHallucinationRisk}
                  </span>{" "}
                  output{data.validationSummary.highHallucinationRisk !== 1 ? "s" : ""} flagged with
                  medium/high hallucination risk in the last 30 days
                </p>
              </div>
            )}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">Pass rate</span>
                <span className="text-xs font-medium">
                  {data.validationSummary.total > 0
                    ? Math.round(
                        (data.validationSummary.passed / data.validationSummary.total) * 100,
                      )
                    : 0}
                  %
                </span>
              </div>
              <Progress
                value={
                  data.validationSummary.total > 0
                    ? (data.validationSummary.passed / data.validationSummary.total) * 100
                    : 0
                }
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {data.providerBreakdown && data.providerBreakdown.length > 0 && (
        <Card data-testid="card-provider-breakdown">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Cpu className="w-4 h-4" />
              AI Providers in Use
            </CardTitle>
            <CardDescription>Agent distribution across model providers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.providerBreakdown.map((p) => (
                <div
                  key={p.vendor}
                  className="flex items-center justify-between gap-4 p-3 rounded-md border"
                  data-testid={`provider-row-${p.vendor}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Bot className="w-4 h-4 shrink-0 text-muted-foreground" />
                    <span className="text-sm font-medium truncate">{p.vendor}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-1 flex-wrap justify-end">
                      {Object.entries(p.riskLevels).map(([risk, cnt]) => (
                        <Badge
                          key={risk}
                          className={`${RISK_BADGE_CLASSES[risk] || "bg-muted text-muted-foreground border-0"} text-xs`}
                        >
                          {cnt} {risk}
                        </Badge>
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {p.agentCount} agent{p.agentCount !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {mode === "admin" && data.totalOrganizations !== undefined && (
        <Card data-testid="card-platform-overview">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Platform Overview
            </CardTitle>
            <CardDescription>Aggregate platform statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div data-testid="stat-total-organizations">
                <p className="text-xs text-muted-foreground">Organizations</p>
                <p className="text-2xl font-bold">{data.totalOrganizations}</p>
              </div>
              <div data-testid="stat-platform-trust">
                <p className="text-xs text-muted-foreground">Platform Trust Score</p>
                <p className={`text-2xl font-bold ${getScoreColor(trustScore)}`}>{trustScore}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
