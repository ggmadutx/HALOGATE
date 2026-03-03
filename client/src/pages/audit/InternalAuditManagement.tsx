import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus, ClipboardList, Shield, AlertTriangle, CheckCircle2, XCircle,
  Calendar, Users, FileSearch, ArrowLeft, Eye, ChevronDown, ChevronUp,
  Target, Clock, BarChart3, Wrench,
} from "lucide-react";

interface AuditProgram {
  id: string;
  name: string;
  description: string;
  scope: string;
  year: number;
  status: "active" | "completed" | "planned";
  frequency: "annual" | "semi-annual" | "quarterly";
  orgProfileId: string;
  createdAt: string;
  updatedAt: string;
}

interface AuditPlan {
  id: string;
  programId: string;
  name: string;
  objective: string;
  scope: string;
  auditors: string[];
  auditType: "internal" | "external" | "surveillance";
  scheduledStart: string;
  scheduledEnd: string;
  actualStart: string | null;
  actualEnd: string | null;
  status: "planned" | "in-progress" | "completed" | "cancelled";
  orgProfileId: string;
  findingsCount: number;
  createdAt: string;
}

interface AuditChecklist {
  id: string;
  planId: string;
  controlId: string;
  controlName: string;
  clauseRef: string;
  question: string;
  status: "not-started" | "in-progress" | "conforming" | "non-conforming" | "observation" | "not-applicable";
  evidence: string;
  notes: string;
  auditorNotes: string;
  orgProfileId: string;
}

interface AuditFinding {
  id: string;
  planId: string;
  type: "major-nonconformity" | "minor-nonconformity" | "observation" | "opportunity";
  title: string;
  description: string;
  clauseRef: string;
  controlRef: string;
  severity: "critical" | "high" | "medium" | "low";
  rootCause: string;
  evidence: string;
  status: "open" | "in-progress" | "resolved" | "verified" | "closed";
  assignee: string;
  dueDate: string;
  orgProfileId: string;
  createdAt: string;
}

interface CorrectiveAction {
  id: string;
  findingId: string;
  description: string;
  actionType: "corrective" | "preventive";
  owner: string;
  dueDate: string;
  completionDate: string | null;
  status: "open" | "in-progress" | "completed" | "verified" | "overdue";
  verificationMethod: string;
  verificationNotes: string;
  orgProfileId: string;
  createdAt: string;
}

interface DashboardStats {
  totalPrograms: number;
  activePlans: number;
  openFindings: number;
  overdueCAs: number;
  completionRate: number;
}

const PROGRAM_STATUS_COLORS: Record<string, string> = {
  active: "bg-green-500/10 text-green-700 dark:text-green-400",
  completed: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  planned: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
};

const PLAN_STATUS_COLORS: Record<string, string> = {
  planned: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  "in-progress": "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  completed: "bg-green-500/10 text-green-700 dark:text-green-400",
  cancelled: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
};

const CHECKLIST_STATUS_COLORS: Record<string, string> = {
  conforming: "bg-green-500/10 text-green-700 dark:text-green-400",
  "non-conforming": "bg-red-500/10 text-red-700 dark:text-red-400",
  observation: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  "not-applicable": "bg-gray-500/10 text-gray-700 dark:text-gray-400",
  "in-progress": "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  "not-started": "bg-gray-500/10 text-gray-600 dark:text-gray-500",
};

const FINDING_TYPE_COLORS: Record<string, string> = {
  "major-nonconformity": "bg-red-500/10 text-red-700 dark:text-red-400",
  "minor-nonconformity": "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  observation: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  opportunity: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
};

const SEVERITY_COLORS: Record<string, string> = {
  critical: "bg-red-500/10 text-red-700 dark:text-red-400",
  high: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  medium: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  low: "bg-green-500/10 text-green-700 dark:text-green-400",
};

const FINDING_STATUS_COLORS: Record<string, string> = {
  open: "bg-red-500/10 text-red-700 dark:text-red-400",
  "in-progress": "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  resolved: "bg-green-500/10 text-green-700 dark:text-green-400",
  verified: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  closed: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
};

const CA_STATUS_COLORS: Record<string, string> = {
  open: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  "in-progress": "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  completed: "bg-green-500/10 text-green-700 dark:text-green-400",
  verified: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  overdue: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const FINDING_TYPE_LABELS: Record<string, string> = {
  "major-nonconformity": "Major NC",
  "minor-nonconformity": "Minor NC",
  observation: "Observation",
  opportunity: "Opportunity",
};

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "N/A";
  return new Date(dateStr).toLocaleDateString();
}

function isOverdue(dueDate: string): boolean {
  return new Date(dueDate) < new Date();
}

export default function InternalAuditManagement() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [planStatusFilter, setPlanStatusFilter] = useState("all");
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [editingFinding, setEditingFinding] = useState<AuditFinding | null>(null);
  const [isProgramDialogOpen, setIsProgramDialogOpen] = useState(false);
  const [isPlanDialogOpen, setIsPlanDialogOpen] = useState(false);
  const [isFindingDialogOpen, setIsFindingDialogOpen] = useState(false);
  const [isCADialogOpen, setIsCADialogOpen] = useState(false);
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null);
  const { toast } = useToast();

  const [programForm, setProgramForm] = useState({
    name: "", description: "", scope: "", year: new Date().getFullYear(),
    status: "planned" as string, frequency: "annual" as string, orgProfileId: "org-1",
  });
  const [planForm, setPlanForm] = useState({
    programId: "", name: "", objective: "", scope: "", auditors: "",
    auditType: "internal" as string, scheduledStart: "", scheduledEnd: "", orgProfileId: "org-1",
  });
  const [findingForm, setFindingForm] = useState({
    planId: "", type: "observation" as string, title: "", description: "",
    clauseRef: "", controlRef: "", severity: "medium" as string,
    rootCause: "", evidence: "", status: "open" as string, assignee: "", dueDate: "", orgProfileId: "org-1",
  });
  const [caForm, setCAForm] = useState({
    findingId: "", description: "", actionType: "corrective" as string,
    owner: "", dueDate: "", verificationMethod: "", orgProfileId: "org-1",
  });

  const { data: dashboard, isLoading: dashLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/internal-audits/dashboard"],
  });

  const { data: programs, isLoading: programsLoading } = useQuery<AuditProgram[]>({
    queryKey: ["/api/internal-audits/programs"],
  });

  const { data: plans, isLoading: plansLoading } = useQuery<AuditPlan[]>({
    queryKey: ["/api/internal-audits/plans", planStatusFilter !== "all" ? planStatusFilter : undefined],
    queryFn: () => {
      const url = planStatusFilter !== "all"
        ? `/api/internal-audits/plans?status=${planStatusFilter}`
        : "/api/internal-audits/plans";
      return fetch(url, { credentials: "include" }).then(r => {
        if (!r.ok) throw new Error("Failed to fetch plans");
        return r.json();
      });
    },
  });

  const { data: findings, isLoading: findingsLoading } = useQuery<AuditFinding[]>({
    queryKey: ["/api/internal-audits/findings"],
  });

  const { data: correctiveActions, isLoading: casLoading } = useQuery<CorrectiveAction[]>({
    queryKey: ["/api/internal-audits/corrective-actions"],
  });

  const { data: checklist, isLoading: checklistLoading } = useQuery<AuditChecklist[]>({
    queryKey: ["/api/internal-audits/plans", expandedPlanId, "checklist"],
    queryFn: () =>
      fetch(`/api/internal-audits/plans/${expandedPlanId}/checklist`, { credentials: "include" })
        .then(r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),
    enabled: !!expandedPlanId,
  });

  const createProgramMutation = useMutation({
    mutationFn: (data: typeof programForm) => apiRequest("POST", "/api/internal-audits/programs", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/programs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/dashboard"] });
      setIsProgramDialogOpen(false);
      setProgramForm({ name: "", description: "", scope: "", year: new Date().getFullYear(), status: "planned", frequency: "annual", orgProfileId: "org-1" });
      toast({ title: "Program created successfully" });
    },
    onError: () => toast({ title: "Failed to create program", variant: "destructive" }),
  });

  const createPlanMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => apiRequest("POST", "/api/internal-audits/plans", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/plans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/dashboard"] });
      setIsPlanDialogOpen(false);
      setPlanForm({ programId: "", name: "", objective: "", scope: "", auditors: "", auditType: "internal", scheduledStart: "", scheduledEnd: "", orgProfileId: "org-1" });
      toast({ title: "Plan created successfully" });
    },
    onError: () => toast({ title: "Failed to create plan", variant: "destructive" }),
  });

  const createFindingMutation = useMutation({
    mutationFn: (data: typeof findingForm) => apiRequest("POST", "/api/internal-audits/findings", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/findings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/dashboard"] });
      setIsFindingDialogOpen(false);
      setFindingForm({ planId: "", type: "observation", title: "", description: "", clauseRef: "", controlRef: "", severity: "medium", rootCause: "", evidence: "", status: "open", assignee: "", dueDate: "", orgProfileId: "org-1" });
      toast({ title: "Finding created successfully" });
    },
    onError: () => toast({ title: "Failed to create finding", variant: "destructive" }),
  });

  const updateFindingMutation = useMutation({
    mutationFn: (data: { id: string } & Partial<AuditFinding>) =>
      apiRequest("PATCH", `/api/internal-audits/findings/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/findings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/dashboard"] });
      setEditingFinding(null);
      setIsFindingDialogOpen(false);
      toast({ title: "Finding updated successfully" });
    },
    onError: () => toast({ title: "Failed to update finding", variant: "destructive" }),
  });

  const createCAMutation = useMutation({
    mutationFn: (data: typeof caForm) => apiRequest("POST", "/api/internal-audits/corrective-actions", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/corrective-actions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/dashboard"] });
      setIsCADialogOpen(false);
      setCAForm({ findingId: "", description: "", actionType: "corrective", owner: "", dueDate: "", verificationMethod: "", orgProfileId: "org-1" });
      toast({ title: "Corrective action created successfully" });
    },
    onError: () => toast({ title: "Failed to create corrective action", variant: "destructive" }),
  });

  const updateCAMutation = useMutation({
    mutationFn: (data: { id: string; status: string; completionDate?: string }) =>
      apiRequest("PATCH", `/api/internal-audits/corrective-actions/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/corrective-actions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/dashboard"] });
      toast({ title: "Corrective action updated" });
    },
    onError: () => toast({ title: "Failed to update corrective action", variant: "destructive" }),
  });

  const updateChecklistMutation = useMutation({
    mutationFn: (data: { id: string; status?: string; evidence?: string; notes?: string }) =>
      apiRequest("PATCH", `/api/internal-audits/checklist/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audits/plans", expandedPlanId, "checklist"] });
      toast({ title: "Checklist item updated" });
    },
    onError: () => toast({ title: "Failed to update checklist item", variant: "destructive" }),
  });

  const handleSubmitPlan = () => {
    const payload = {
      ...planForm,
      auditors: planForm.auditors.split(",").map(a => a.trim()).filter(Boolean),
    };
    createPlanMutation.mutate(payload);
  };

  const handleEditFinding = (finding: AuditFinding) => {
    setEditingFinding(finding);
    setFindingForm({
      planId: finding.planId, type: finding.type, title: finding.title,
      description: finding.description, clauseRef: finding.clauseRef, controlRef: finding.controlRef,
      severity: finding.severity, rootCause: finding.rootCause, evidence: finding.evidence,
      status: finding.status, assignee: finding.assignee, dueDate: finding.dueDate.split("T")[0],
      orgProfileId: finding.orgProfileId,
    });
    setIsFindingDialogOpen(true);
  };

  const handleSubmitFinding = () => {
    if (editingFinding) {
      updateFindingMutation.mutate({ id: editingFinding.id, ...findingForm });
    } else {
      createFindingMutation.mutate(findingForm);
    }
  };

  const checklistSummary = checklist ? {
    conforming: checklist.filter(c => c.status === "conforming").length,
    nonConforming: checklist.filter(c => c.status === "non-conforming").length,
    observations: checklist.filter(c => c.status === "observation").length,
    inProgress: checklist.filter(c => c.status === "in-progress").length,
    notStarted: checklist.filter(c => c.status === "not-started").length,
    notApplicable: checklist.filter(c => c.status === "not-applicable").length,
    total: checklist.length,
  } : null;

  if (dashLoading && programsLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6" data-testid="loading-skeleton">
        <Skeleton className="h-8 w-80" />
        <Skeleton className="h-4 w-96" />
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold" data-testid="page-title">Internal Audit Management</h1>
        <p className="text-muted-foreground" data-testid="page-description">
          Plan, execute, and track internal audits across your information security management system
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card data-testid="card-total-programs">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Programs</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-programs">
              {dashboard?.totalPrograms ?? programs?.length ?? 0}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-active-plans">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Plans</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-active-plans">
              {dashboard?.activePlans ?? plans?.filter(p => p.status === "in-progress").length ?? 0}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-open-findings">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Findings</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400" data-testid="stat-open-findings">
              {dashboard?.openFindings ?? findings?.filter(f => f.status === "open").length ?? 0}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-overdue-cas">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue CAs</CardTitle>
            <Clock className="h-4 w-4 text-red-600 dark:text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-overdue-cas">
              {dashboard?.overdueCAs ?? correctiveActions?.filter(ca => ca.status === "overdue" || (ca.status !== "completed" && ca.status !== "verified" && isOverdue(ca.dueDate))).length ?? 0}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-completion-rate">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-completion-rate">
              {dashboard?.completionRate ?? (plans?.length ? Math.round((plans.filter(p => p.status === "completed").length / plans.length) * 100) : 0)}%
            </div>
            <Progress
              value={dashboard?.completionRate ?? (plans?.length ? Math.round((plans.filter(p => p.status === "completed").length / plans.length) * 100) : 0)}
              className="mt-2 h-2"
              data-testid="progress-completion"
            />
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList data-testid="tabs-main">
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="programs" data-testid="tab-programs">Programs</TabsTrigger>
          <TabsTrigger value="plans" data-testid="tab-plans">Plans</TabsTrigger>
          <TabsTrigger value="findings" data-testid="tab-findings">Findings</TabsTrigger>
          <TabsTrigger value="corrective-actions" data-testid="tab-corrective-actions">Corrective Actions</TabsTrigger>
        </TabsList>

        {/* ===== DASHBOARD TAB ===== */}
        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card data-testid="card-programs-overview">
              <CardHeader>
                <CardTitle className="text-base">Programs Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {programsLoading ? <Skeleton className="h-20" /> : programs?.map(prog => (
                  <div key={prog.id} className="flex flex-wrap items-center justify-between gap-2 py-2 border-b last:border-b-0" data-testid={`dashboard-program-${prog.id}`}>
                    <div>
                      <p className="font-medium text-sm">{prog.name}</p>
                      <p className="text-xs text-muted-foreground">{prog.frequency} - {prog.year}</p>
                    </div>
                    <Badge variant="outline" className={PROGRAM_STATUS_COLORS[prog.status] || ""}>{prog.status}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card data-testid="card-recent-findings">
              <CardHeader>
                <CardTitle className="text-base">Recent Findings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {findingsLoading ? <Skeleton className="h-20" /> : findings?.slice(0, 5).map(f => (
                  <div key={f.id} className="flex flex-wrap items-center justify-between gap-2 py-2 border-b last:border-b-0" data-testid={`dashboard-finding-${f.id}`}>
                    <div>
                      <p className="font-medium text-sm">{f.title}</p>
                      <p className="text-xs text-muted-foreground">{f.clauseRef} - {f.assignee}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Badge variant="outline" className={SEVERITY_COLORS[f.severity] || ""} data-testid={`badge-severity-${f.id}`}>{f.severity}</Badge>
                      <Badge variant="outline" className={FINDING_STATUS_COLORS[f.status] || ""}>{f.status}</Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
          <Card data-testid="card-ca-overview">
            <CardHeader>
              <CardTitle className="text-base">Corrective Actions Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {casLoading ? <Skeleton className="h-20" /> : correctiveActions?.map(ca => (
                <div
                  key={ca.id}
                  className={`flex flex-wrap items-center justify-between gap-2 py-2 border-b last:border-b-0 ${
                    (ca.status !== "completed" && ca.status !== "verified" && isOverdue(ca.dueDate)) ? "bg-red-500/5 -mx-4 px-4 rounded-md" : ""
                  }`}
                  data-testid={`dashboard-ca-${ca.id}`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{ca.description}</p>
                    <p className="text-xs text-muted-foreground">{ca.owner} - Due: {formatDate(ca.dueDate)}</p>
                  </div>
                  <Badge variant="outline" className={CA_STATUS_COLORS[ca.status] || ""}>{ca.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== PROGRAMS TAB ===== */}
        <TabsContent value="programs" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">Audit Programs</h2>
            <Button
              onClick={() => { setProgramForm({ name: "", description: "", scope: "", year: new Date().getFullYear(), status: "planned", frequency: "annual", orgProfileId: "org-1" }); setIsProgramDialogOpen(true); }}
              data-testid="button-create-program"
            >
              <Plus className="h-4 w-4 mr-2" />Create Program
            </Button>
          </div>
          {programsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-40" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {programs?.map(prog => (
                <Card key={prog.id} data-testid={`card-program-${prog.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <CardTitle className="text-base">{prog.name}</CardTitle>
                      <Badge variant="outline" className={PROGRAM_STATUS_COLORS[prog.status] || ""} data-testid={`badge-program-status-${prog.id}`}>
                        {prog.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground line-clamp-2">{prog.description}</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Target className="h-3.5 w-3.5" />
                        <span>Scope: {prog.scope.length > 40 ? prog.scope.substring(0, 40) + "..." : prog.scope}</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Year: {prog.year}</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Frequency: {prog.frequency}</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <FileSearch className="h-3.5 w-3.5" />
                        <span>Plans: {plans?.filter(p => p.programId === prog.id).length ?? 0}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {(!programs || programs.length === 0) && (
                <Card className="col-span-2">
                  <CardContent className="py-12 text-center text-muted-foreground">
                    No audit programs found. Create your first program to get started.
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        {/* ===== PLANS TAB ===== */}
        <TabsContent value="plans" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold">Audit Plans</h2>
              <Select value={planStatusFilter} onValueChange={setPlanStatusFilter}>
                <SelectTrigger className="w-[150px]" data-testid="select-plan-status-filter">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="planned">Planned</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={() => { setPlanForm({ programId: programs?.[0]?.id || "", name: "", objective: "", scope: "", auditors: "", auditType: "internal", scheduledStart: "", scheduledEnd: "", orgProfileId: "org-1" }); setIsPlanDialogOpen(true); }}
              data-testid="button-create-plan"
            >
              <Plus className="h-4 w-4 mr-2" />Create Plan
            </Button>
          </div>
          {plansLoading ? <Skeleton className="h-64" /> : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Program</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Auditors</TableHead>
                    <TableHead>Scheduled</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Findings</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {plans?.map(plan => {
                    const programName = programs?.find(p => p.id === plan.programId)?.name || plan.programId;
                    const isExpanded = expandedPlanId === plan.id;
                    return (
                      <>
                        <TableRow key={plan.id} data-testid={`row-plan-${plan.id}`}>
                          <TableCell className="font-medium">{plan.name}</TableCell>
                          <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">{programName}</TableCell>
                          <TableCell><Badge variant="outline">{plan.auditType}</Badge></TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Users className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-sm">{plan.auditors.join(", ")}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {formatDate(plan.scheduledStart)} - {formatDate(plan.scheduledEnd)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={PLAN_STATUS_COLORS[plan.status] || ""} data-testid={`badge-plan-status-${plan.id}`}>
                              {plan.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" data-testid={`badge-findings-count-${plan.id}`}>{plan.findingsCount}</Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => setExpandedPlanId(isExpanded ? null : plan.id)}
                              data-testid={`button-expand-plan-${plan.id}`}
                            >
                              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </Button>
                          </TableCell>
                        </TableRow>
                        {isExpanded && (
                          <TableRow key={`${plan.id}-detail`}>
                            <TableCell colSpan={8} className="p-0">
                              <PlanDetailView
                                plan={plan}
                                checklist={checklist || []}
                                checklistLoading={checklistLoading}
                                checklistSummary={checklistSummary}
                                onUpdateChecklist={(id, data) => updateChecklistMutation.mutate({ id, ...data })}
                                updatePending={updateChecklistMutation.isPending}
                              />
                            </TableCell>
                          </TableRow>
                        )}
                      </>
                    );
                  })}
                  {(!plans || plans.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                        No audit plans found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>

        {/* ===== FINDINGS TAB ===== */}
        <TabsContent value="findings" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">Audit Findings</h2>
            <Button
              onClick={() => {
                setEditingFinding(null);
                setFindingForm({ planId: plans?.[0]?.id || "", type: "observation", title: "", description: "", clauseRef: "", controlRef: "", severity: "medium", rootCause: "", evidence: "", status: "open", assignee: "", dueDate: "", orgProfileId: "org-1" });
                setIsFindingDialogOpen(true);
              }}
              data-testid="button-create-finding"
            >
              <Plus className="h-4 w-4 mr-2" />Create Finding
            </Button>
          </div>
          {findingsLoading ? <Skeleton className="h-64" /> : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Clause</TableHead>
                    <TableHead>Assignee</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {findings?.map(finding => (
                    <TableRow key={finding.id} data-testid={`row-finding-${finding.id}`}>
                      <TableCell>
                        <Badge variant="outline" className={FINDING_TYPE_COLORS[finding.type] || ""} data-testid={`badge-type-${finding.id}`}>
                          {FINDING_TYPE_LABELS[finding.type] || finding.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium max-w-[250px]">
                        <span className="line-clamp-1">{finding.title}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={SEVERITY_COLORS[finding.severity] || ""} data-testid={`badge-finding-severity-${finding.id}`}>
                          {finding.severity}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={FINDING_STATUS_COLORS[finding.status] || ""} data-testid={`badge-finding-status-${finding.id}`}>
                          {finding.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{finding.clauseRef}</TableCell>
                      <TableCell className="text-sm">{finding.assignee}</TableCell>
                      <TableCell className={`text-sm ${isOverdue(finding.dueDate) && finding.status !== "closed" && finding.status !== "verified" ? "text-red-600 dark:text-red-400 font-medium" : ""}`}>
                        {formatDate(finding.dueDate)}
                      </TableCell>
                      <TableCell>
                        <Button size="icon" variant="ghost" onClick={() => handleEditFinding(finding)} data-testid={`button-edit-finding-${finding.id}`}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!findings || findings.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                        No findings found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>

        {/* ===== CORRECTIVE ACTIONS TAB ===== */}
        <TabsContent value="corrective-actions" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">Corrective Actions</h2>
            <Button
              onClick={() => {
                setCAForm({ findingId: findings?.[0]?.id || "", description: "", actionType: "corrective", owner: "", dueDate: "", verificationMethod: "", orgProfileId: "org-1" });
                setIsCADialogOpen(true);
              }}
              data-testid="button-create-ca"
            >
              <Plus className="h-4 w-4 mr-2" />Create Corrective Action
            </Button>
          </div>
          {casLoading ? <Skeleton className="h-64" /> : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {correctiveActions?.map(ca => {
                    const caOverdue = ca.status !== "completed" && ca.status !== "verified" && isOverdue(ca.dueDate);
                    return (
                      <TableRow
                        key={ca.id}
                        className={caOverdue ? "bg-red-500/5" : ""}
                        data-testid={`row-ca-${ca.id}`}
                      >
                        <TableCell className="font-medium max-w-[300px]">
                          <span className="line-clamp-2">{ca.description}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" data-testid={`badge-ca-type-${ca.id}`}>{ca.actionType}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">{ca.owner}</TableCell>
                        <TableCell className={`text-sm ${caOverdue ? "text-red-600 dark:text-red-400 font-medium" : ""}`}>
                          {formatDate(ca.dueDate)}
                          {caOverdue && <span className="ml-1 text-xs">(overdue)</span>}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={CA_STATUS_COLORS[caOverdue ? "overdue" : ca.status] || ""} data-testid={`badge-ca-status-${ca.id}`}>
                            {caOverdue ? "overdue" : ca.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{ca.completionDate ? formatDate(ca.completionDate) : "-"}</TableCell>
                        <TableCell>
                          <Select
                            value={ca.status}
                            onValueChange={(val) => {
                              const updateData: { id: string; status: string; completionDate?: string } = { id: ca.id, status: val };
                              if (val === "completed") updateData.completionDate = new Date().toISOString();
                              updateCAMutation.mutate(updateData);
                            }}
                          >
                            <SelectTrigger className="w-[130px]" data-testid={`select-ca-status-${ca.id}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="open">Open</SelectItem>
                              <SelectItem value="in-progress">In Progress</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="verified">Verified</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {(!correctiveActions || correctiveActions.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        No corrective actions found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* ===== CREATE PROGRAM DIALOG ===== */}
      <Dialog open={isProgramDialogOpen} onOpenChange={setIsProgramDialogOpen}>
        <DialogContent data-testid="dialog-program-form">
          <DialogHeader>
            <DialogTitle>Create Audit Program</DialogTitle>
            <DialogDescription>Define a new internal audit program for your organization.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Program Name</Label>
              <Input value={programForm.name} onChange={e => setProgramForm({ ...programForm, name: e.target.value })} placeholder="e.g. Annual ISO 27001 Audit" data-testid="input-program-name" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={programForm.description} onChange={e => setProgramForm({ ...programForm, description: e.target.value })} placeholder="Describe the audit program objectives and scope" data-testid="input-program-description" />
            </div>
            <div className="space-y-2">
              <Label>Scope</Label>
              <Input value={programForm.scope} onChange={e => setProgramForm({ ...programForm, scope: e.target.value })} placeholder="e.g. All departments and processes" data-testid="input-program-scope" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Year</Label>
                <Input type="number" value={programForm.year} onChange={e => setProgramForm({ ...programForm, year: parseInt(e.target.value) || new Date().getFullYear() })} data-testid="input-program-year" />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={programForm.status} onValueChange={v => setProgramForm({ ...programForm, status: v })}>
                  <SelectTrigger data-testid="select-program-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planned">Planned</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Frequency</Label>
                <Select value={programForm.frequency} onValueChange={v => setProgramForm({ ...programForm, frequency: v })}>
                  <SelectTrigger data-testid="select-program-frequency"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="annual">Annual</SelectItem>
                    <SelectItem value="semi-annual">Semi-Annual</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsProgramDialogOpen(false)} data-testid="button-cancel-program">Cancel</Button>
            <Button onClick={() => createProgramMutation.mutate(programForm)} disabled={createProgramMutation.isPending || !programForm.name} data-testid="button-submit-program">
              {createProgramMutation.isPending ? "Creating..." : "Create Program"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== CREATE PLAN DIALOG ===== */}
      <Dialog open={isPlanDialogOpen} onOpenChange={setIsPlanDialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-plan-form">
          <DialogHeader>
            <DialogTitle>Create Audit Plan</DialogTitle>
            <DialogDescription>Schedule a new audit plan within a program.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Program</Label>
              <Select value={planForm.programId} onValueChange={v => setPlanForm({ ...planForm, programId: v })}>
                <SelectTrigger data-testid="select-plan-program"><SelectValue placeholder="Select program" /></SelectTrigger>
                <SelectContent>
                  {programs?.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Plan Name</Label>
              <Input value={planForm.name} onChange={e => setPlanForm({ ...planForm, name: e.target.value })} placeholder="e.g. Q1 2026 Controls Assessment" data-testid="input-plan-name" />
            </div>
            <div className="space-y-2">
              <Label>Objective</Label>
              <Textarea value={planForm.objective} onChange={e => setPlanForm({ ...planForm, objective: e.target.value })} placeholder="Audit objective" data-testid="input-plan-objective" />
            </div>
            <div className="space-y-2">
              <Label>Scope</Label>
              <Input value={planForm.scope} onChange={e => setPlanForm({ ...planForm, scope: e.target.value })} placeholder="Audit scope" data-testid="input-plan-scope" />
            </div>
            <div className="space-y-2">
              <Label>Auditors (comma-separated)</Label>
              <Input value={planForm.auditors} onChange={e => setPlanForm({ ...planForm, auditors: e.target.value })} placeholder="e.g. Sarah Chen, David Kim" data-testid="input-plan-auditors" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Audit Type</Label>
                <Select value={planForm.auditType} onValueChange={v => setPlanForm({ ...planForm, auditType: v })}>
                  <SelectTrigger data-testid="select-plan-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="internal">Internal</SelectItem>
                    <SelectItem value="external">External</SelectItem>
                    <SelectItem value="surveillance">Surveillance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="date" value={planForm.scheduledStart} onChange={e => setPlanForm({ ...planForm, scheduledStart: e.target.value })} data-testid="input-plan-start" />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input type="date" value={planForm.scheduledEnd} onChange={e => setPlanForm({ ...planForm, scheduledEnd: e.target.value })} data-testid="input-plan-end" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPlanDialogOpen(false)} data-testid="button-cancel-plan">Cancel</Button>
            <Button onClick={handleSubmitPlan} disabled={createPlanMutation.isPending || !planForm.name || !planForm.programId} data-testid="button-submit-plan">
              {createPlanMutation.isPending ? "Creating..." : "Create Plan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== FINDING DIALOG (CREATE/EDIT) ===== */}
      <Dialog open={isFindingDialogOpen} onOpenChange={(open) => { setIsFindingDialogOpen(open); if (!open) setEditingFinding(null); }}>
        <DialogContent className="max-w-lg" data-testid="dialog-finding-form">
          <DialogHeader>
            <DialogTitle>{editingFinding ? "Edit Finding" : "Create Finding"}</DialogTitle>
            <DialogDescription>{editingFinding ? "Update finding details and status." : "Log a new audit finding."}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            {!editingFinding && (
              <div className="space-y-2">
                <Label>Plan</Label>
                <Select value={findingForm.planId} onValueChange={v => setFindingForm({ ...findingForm, planId: v })}>
                  <SelectTrigger data-testid="select-finding-plan"><SelectValue placeholder="Select plan" /></SelectTrigger>
                  <SelectContent>
                    {plans?.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={findingForm.type} onValueChange={v => setFindingForm({ ...findingForm, type: v })}>
                  <SelectTrigger data-testid="select-finding-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="major-nonconformity">Major NC</SelectItem>
                    <SelectItem value="minor-nonconformity">Minor NC</SelectItem>
                    <SelectItem value="observation">Observation</SelectItem>
                    <SelectItem value="opportunity">Opportunity</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Severity</Label>
                <Select value={findingForm.severity} onValueChange={v => setFindingForm({ ...findingForm, severity: v })}>
                  <SelectTrigger data-testid="select-finding-severity"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={findingForm.title} onChange={e => setFindingForm({ ...findingForm, title: e.target.value })} placeholder="Finding title" data-testid="input-finding-title" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={findingForm.description} onChange={e => setFindingForm({ ...findingForm, description: e.target.value })} placeholder="Detailed description" data-testid="input-finding-description" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Clause Reference</Label>
                <Input value={findingForm.clauseRef} onChange={e => setFindingForm({ ...findingForm, clauseRef: e.target.value })} placeholder="e.g. A.5.3" data-testid="input-finding-clause" />
              </div>
              <div className="space-y-2">
                <Label>Control Reference</Label>
                <Input value={findingForm.controlRef} onChange={e => setFindingForm({ ...findingForm, controlRef: e.target.value })} placeholder="e.g. Segregation of duties" data-testid="input-finding-control" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Root Cause</Label>
              <Textarea value={findingForm.rootCause} onChange={e => setFindingForm({ ...findingForm, rootCause: e.target.value })} placeholder="Root cause analysis" data-testid="input-finding-root-cause" />
            </div>
            <div className="space-y-2">
              <Label>Evidence</Label>
              <Textarea value={findingForm.evidence} onChange={e => setFindingForm({ ...findingForm, evidence: e.target.value })} placeholder="Supporting evidence" data-testid="input-finding-evidence" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={findingForm.status} onValueChange={v => setFindingForm({ ...findingForm, status: v })}>
                  <SelectTrigger data-testid="select-finding-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Assignee</Label>
                <Input value={findingForm.assignee} onChange={e => setFindingForm({ ...findingForm, assignee: e.target.value })} placeholder="Name" data-testid="input-finding-assignee" />
              </div>
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input type="date" value={findingForm.dueDate} onChange={e => setFindingForm({ ...findingForm, dueDate: e.target.value })} data-testid="input-finding-due-date" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsFindingDialogOpen(false); setEditingFinding(null); }} data-testid="button-cancel-finding">Cancel</Button>
            <Button onClick={handleSubmitFinding} disabled={createFindingMutation.isPending || updateFindingMutation.isPending || !findingForm.title} data-testid="button-submit-finding">
              {(createFindingMutation.isPending || updateFindingMutation.isPending) ? "Saving..." : editingFinding ? "Update Finding" : "Create Finding"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== CREATE CA DIALOG ===== */}
      <Dialog open={isCADialogOpen} onOpenChange={setIsCADialogOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-ca-form">
          <DialogHeader>
            <DialogTitle>Create Corrective Action</DialogTitle>
            <DialogDescription>Define a corrective or preventive action for an audit finding.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Finding</Label>
              <Select value={caForm.findingId} onValueChange={v => setCAForm({ ...caForm, findingId: v })}>
                <SelectTrigger data-testid="select-ca-finding"><SelectValue placeholder="Select finding" /></SelectTrigger>
                <SelectContent>
                  {findings?.map(f => <SelectItem key={f.id} value={f.id}>{f.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={caForm.description} onChange={e => setCAForm({ ...caForm, description: e.target.value })} placeholder="Describe the corrective action" data-testid="input-ca-description" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Action Type</Label>
                <Select value={caForm.actionType} onValueChange={v => setCAForm({ ...caForm, actionType: v })}>
                  <SelectTrigger data-testid="select-ca-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="corrective">Corrective</SelectItem>
                    <SelectItem value="preventive">Preventive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Owner</Label>
                <Input value={caForm.owner} onChange={e => setCAForm({ ...caForm, owner: e.target.value })} placeholder="Name" data-testid="input-ca-owner" />
              </div>
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input type="date" value={caForm.dueDate} onChange={e => setCAForm({ ...caForm, dueDate: e.target.value })} data-testid="input-ca-due-date" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Verification Method</Label>
              <Textarea value={caForm.verificationMethod} onChange={e => setCAForm({ ...caForm, verificationMethod: e.target.value })} placeholder="How will this action be verified?" data-testid="input-ca-verification" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCADialogOpen(false)} data-testid="button-cancel-ca">Cancel</Button>
            <Button onClick={() => createCAMutation.mutate(caForm)} disabled={createCAMutation.isPending || !caForm.description || !caForm.findingId} data-testid="button-submit-ca">
              {createCAMutation.isPending ? "Creating..." : "Create Action"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface PlanDetailViewProps {
  plan: AuditPlan;
  checklist: AuditChecklist[];
  checklistLoading: boolean;
  checklistSummary: {
    conforming: number;
    nonConforming: number;
    observations: number;
    inProgress: number;
    notStarted: number;
    notApplicable: number;
    total: number;
  } | null;
  onUpdateChecklist: (id: string, data: { status?: string; evidence?: string; notes?: string }) => void;
  updatePending: boolean;
}

function PlanDetailView({ plan, checklist, checklistLoading, checklistSummary, onUpdateChecklist, updatePending }: PlanDetailViewProps) {
  const [editingChecklistId, setEditingChecklistId] = useState<string | null>(null);
  const [checklistEditData, setChecklistEditData] = useState<{ evidence: string; notes: string }>({ evidence: "", notes: "" });

  return (
    <div className="p-4 space-y-4 bg-muted/30" data-testid={`plan-detail-${plan.id}`}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Objective</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground" data-testid="plan-objective">{plan.objective}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Scope</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground" data-testid="plan-scope">{plan.scope}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Schedule</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="text-sm"><span className="text-muted-foreground">Planned:</span> {formatDate(plan.scheduledStart)} - {formatDate(plan.scheduledEnd)}</p>
            {plan.actualStart && <p className="text-sm"><span className="text-muted-foreground">Actual:</span> {formatDate(plan.actualStart)} - {formatDate(plan.actualEnd)}</p>}
          </CardContent>
        </Card>
      </div>

      {checklistSummary && (
        <Card data-testid="checklist-summary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Checklist Status Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                <span className="text-sm font-medium" data-testid="summary-conforming">{checklistSummary.conforming} conforming</span>
              </div>
              <div className="flex items-center gap-1">
                <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                <span className="text-sm font-medium" data-testid="summary-non-conforming">{checklistSummary.nonConforming} non-conforming</span>
              </div>
              <div className="flex items-center gap-1">
                <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                <span className="text-sm font-medium" data-testid="summary-observations">{checklistSummary.observations} observations</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm text-muted-foreground">{checklistSummary.inProgress} in progress</span>
              </div>
              <div className="flex items-center gap-1">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{checklistSummary.notStarted} not started</span>
              </div>
            </div>
            {checklistSummary.total > 0 && (
              <Progress
                value={Math.round(((checklistSummary.conforming + checklistSummary.nonConforming + checklistSummary.observations + checklistSummary.notApplicable) / checklistSummary.total) * 100)}
                className="mt-3 h-2"
                data-testid="progress-checklist"
              />
            )}
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Audit Checklist</h3>
        {checklistLoading ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16" />)}
          </div>
        ) : (
          <div className="space-y-2">
            {checklist.map(item => (
              <Card key={item.id} data-testid={`checklist-item-${item.id}`}>
                <CardContent className="py-3 px-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-sm">{item.controlName}</span>
                        <Badge variant="outline" className="text-xs">{item.clauseRef}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{item.question}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select
                        value={item.status}
                        onValueChange={(val) => onUpdateChecklist(item.id, { status: val })}
                      >
                        <SelectTrigger className="w-[160px]" data-testid={`select-checklist-status-${item.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="not-started">Not Started</SelectItem>
                          <SelectItem value="in-progress">In Progress</SelectItem>
                          <SelectItem value="conforming">Conforming</SelectItem>
                          <SelectItem value="non-conforming">Non-Conforming</SelectItem>
                          <SelectItem value="observation">Observation</SelectItem>
                          <SelectItem value="not-applicable">Not Applicable</SelectItem>
                        </SelectContent>
                      </Select>
                      <Badge variant="outline" className={CHECKLIST_STATUS_COLORS[item.status] || ""} data-testid={`badge-checklist-status-${item.id}`}>
                        {item.status}
                      </Badge>
                    </div>
                  </div>
                  {(item.evidence || item.notes) && (
                    <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                      {item.evidence && (
                        <div className="text-xs">
                          <span className="font-medium">Evidence:</span>
                          <span className="text-muted-foreground ml-1">{item.evidence}</span>
                        </div>
                      )}
                      {item.notes && (
                        <div className="text-xs">
                          <span className="font-medium">Notes:</span>
                          <span className="text-muted-foreground ml-1">{item.notes}</span>
                        </div>
                      )}
                    </div>
                  )}
                  {editingChecklistId === item.id ? (
                    <div className="mt-3 space-y-2 border-t pt-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Evidence</Label>
                        <Textarea
                          value={checklistEditData.evidence}
                          onChange={e => setChecklistEditData({ ...checklistEditData, evidence: e.target.value })}
                          className="text-xs"
                          data-testid={`input-checklist-evidence-${item.id}`}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Notes</Label>
                        <Textarea
                          value={checklistEditData.notes}
                          onChange={e => setChecklistEditData({ ...checklistEditData, notes: e.target.value })}
                          className="text-xs"
                          data-testid={`input-checklist-notes-${item.id}`}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => { onUpdateChecklist(item.id, checklistEditData); setEditingChecklistId(null); }}
                          disabled={updatePending}
                          data-testid={`button-save-checklist-${item.id}`}
                        >
                          Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingChecklistId(null)} data-testid={`button-cancel-checklist-${item.id}`}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => { setEditingChecklistId(item.id); setChecklistEditData({ evidence: item.evidence, notes: item.notes }); }}
                        data-testid={`button-edit-checklist-${item.id}`}
                      >
                        <Wrench className="h-3.5 w-3.5 mr-1" />Edit Evidence & Notes
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            {checklist.length === 0 && (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground text-sm">
                  No checklist items found for this plan
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}