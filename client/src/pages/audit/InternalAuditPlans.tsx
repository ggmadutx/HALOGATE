import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  Search,
  ClipboardList,
  Calendar,
  CheckCircle2,
  Clock,
  Pencil,
  Trash2,
  Users,
  ChevronDown,
  ChevronUp,
  Link2,
  Shield,
  BarChart3,
  AlertTriangle,
} from "lucide-react";
import { CertificationPageHeader } from "@/components/audit/CertificationPageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { getCertificationConfig } from "@/lib/certificationConfig";

function parseAuditTeam(team: any): string {
  if (Array.isArray(team))
    return team
      .map((t) => (typeof t === "object" ? t.name || JSON.stringify(t) : String(t)))
      .join("\n");
  if (typeof team === "string") {
    try {
      const p = JSON.parse(team);
      if (Array.isArray(p))
        return p
          .map((t: any) => (typeof t === "object" ? t.name || JSON.stringify(t) : String(t)))
          .join("\n");
    } catch {}
    return team;
  }
  return "";
}

const STATUSES = ["Planned", "In Progress", "Completed", "Cancelled"];
const CONFORMITY_OPTIONS = ["Conforming", "Conforming with Observations", "Non-Conforming"];
const FOLLOW_UP_STATUSES = ["Pending", "In Progress", "Closed"];

const STATUS_COLORS: Record<string, string> = {
  Planned: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  "In Progress": "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Completed: "bg-green-500/10 text-green-700 dark:text-green-400",
  Cancelled: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const FOLLOW_UP_COLORS: Record<string, string> = {
  Pending: "bg-red-500/10 text-red-700 dark:text-red-400",
  "In Progress": "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Closed: "bg-green-500/10 text-green-700 dark:text-green-400",
};

const emptyForm = {
  auditId: "",
  title: "",
  scope: "",
  objectives: "",
  leadAuditor: "",
  auditTeam: "",
  status: "Planned",
  startDate: "",
  endDate: "",
  methodology: "",
  criteria: "",
  findingsCount: 0,
  reportDate: "",
  conclusion: "",
  conformityStatement: "",
  majorNCs: 0,
  minorNCs: 0,
  observations: 0,
  opportunities: 0,
  followUpActions: "",
  followUpStatus: "Pending",
};

export function InternalAuditPlansTab() {
  return <InternalAuditPlans showHeader={false} />;
}

export default function InternalAuditPlans({ showHeader = true }: { showHeader?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [attestingId, setAttestingId] = useState<number | null>(null);
  const { toast } = useToast();

  const {
    data: plans,
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: ["/api/internal-audit-plans"],
  });

  const { data: attestations } = useQuery<any[]>({
    queryKey: ["/api/blockchain-attestations"],
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/audit-certification/seed"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/internal-audit-plans"] }),
  });

  useEffect(() => {
    if (plans && Array.isArray(plans) && plans.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [plans]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/internal-audit-plans", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audit-plans"] });
      closeDialog();
      toast({ title: "Audit plan created successfully" });
    },
    onError: () => toast({ title: "Failed to create audit plan", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("PATCH", `/api/internal-audit-plans/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audit-plans"] });
      closeDialog();
      toast({ title: "Audit plan updated successfully" });
    },
    onError: () => toast({ title: "Failed to update audit plan", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/internal-audit-plans/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audit-plans"] });
      toast({ title: "Audit plan deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete audit plan", variant: "destructive" }),
  });

  const attestMutation = useMutation({
    mutationFn: async (plan: any) => {
      const res = await apiRequest("POST", "/api/blockchain-attestations", {
        sourceType: "internal_audit",
        sourceId: String(plan.id),
        sourceTitle: plan.title,
        network: "ethereum_sepolia",
      });
      const attestation = res as any;
      if (attestation?.id) {
        await apiRequest("POST", `/api/blockchain-attestations/${attestation.id}/anchor`);
      }
      return attestation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-attestations"] });
      setAttestingId(null);
      toast({ title: "Audit report attested on blockchain" });
    },
    onError: () => {
      setAttestingId(null);
      toast({ title: "Failed to attest audit report", variant: "destructive" });
    },
  });

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditing(null);
    setForm({ ...emptyForm });
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      auditId: item.auditId || "",
      title: item.title || "",
      scope: item.scope || "",
      objectives: item.objectives || "",
      leadAuditor: item.leadAuditor || "",
      auditTeam: parseAuditTeam(item.auditTeam),
      status: item.status || "Planned",
      startDate: item.startDate || "",
      endDate: item.endDate || "",
      methodology: item.methodology || "",
      criteria: item.criteria || "",
      findingsCount: item.findingsCount || 0,
      reportDate: item.reportDate || "",
      conclusion: item.conclusion || "",
      conformityStatement: item.conformityStatement || "",
      majorNCs: item.majorNCs || 0,
      minorNCs: item.minorNCs || 0,
      observations: item.observations || 0,
      opportunities: item.opportunities || 0,
      followUpActions: item.followUpActions || "",
      followUpStatus: item.followUpStatus || "Pending",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editing) {
      updateMutation.mutate({ ...form, id: editing.id });
    } else {
      createMutation.mutate(form);
    }
  };

  const toggleRow = (id: number) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isAttested = (planId: number) => {
    return attestations?.some(
      (a: any) => a.sourceType === "internal_audit" && String(a.sourceId) === String(planId),
    );
  };

  const filtered =
    plans?.filter(
      (p) =>
        p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.auditId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.leadAuditor?.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

  const certConfig = getCertificationConfig("internal-audit-plans");

  const total = plans?.length || 0;
  const planned = plans?.filter((p) => p.status === "Planned").length || 0;
  const inProgress = plans?.filter((p) => p.status === "In Progress").length || 0;
  const completed = plans?.filter((p) => p.status === "Completed").length || 0;

  const currentYear = new Date().getFullYear();
  const totalPlannedThisYear =
    plans?.filter((p) => {
      const year = p.startDate ? new Date(p.startDate).getFullYear() : null;
      return year === currentYear && p.status !== "Cancelled";
    }).length || 0;
  const completedThisYear =
    plans?.filter((p) => {
      const year = p.startDate ? new Date(p.startDate).getFullYear() : null;
      return year === currentYear && p.status === "Completed";
    }).length || 0;
  const coveragePercent =
    totalPlannedThisYear > 0 ? Math.round((completedThisYear / totalPlannedThisYear) * 100) : 0;

  const nextScheduled = plans
    ?.filter((p) => p.status === "Planned" && p.startDate)
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())[0];

  const completedAudits = plans?.filter((p) => p.status === "Completed") || [];
  const totalFindings = completedAudits.reduce((sum, p) => sum + (p.findingsCount || 0), 0);

  if (isLoading) {
    return (
      <div
        className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}
        data-testid="loading-skeleton"
      >
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}>
      {" "}
      {showHeader && <PageBreadcrumb className="mb-4" />}
      {showHeader && certConfig && (
        <CertificationPageHeader
          isoClause={certConfig.isoClause}
          clauseTitle={certConfig.clauseTitle}
          description={certConfig.description}
          standard={certConfig.standard}
          auditorExpects={certConfig.auditorExpects.map((e, i) => ({
            ...e,
            met:
              i === 0
                ? total >= 1
                : i === 1
                  ? total >= 1
                  : i === 2
                    ? total >= 3
                    : i === 3
                      ? completed >= 1
                      : completed >= 1,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={plans?.length ?? 0}
        />
      )}
      {showHeader && (
        <div className="flex flex-col gap-2">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            Institutional Audit Architecture
          </h1>{" "}
          <p className="text-muted-foreground">
            Govern institutional audit cycles and forensic verification schedules
          </p>{" "}
        </div>
      )}
      <Card data-testid="card-audit-program-overview">
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          {" "}
          <CardTitle className="text-base font-medium">
            Annual Audit Program Overview ({currentYear})
          </CardTitle>{" "}
          <BarChart3 className="h-4 w-4 text-muted-foreground" />{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {" "}
            <div className="space-y-1">
              {" "}
              <p className="text-sm text-muted-foreground">Planned vs Completed</p>{" "}
              <p className="text-lg font-semibold" data-testid="text-planned-vs-completed">
                {completedThisYear} / {totalPlannedThisYear}
              </p>{" "}
            </div>{" "}
            <div className="space-y-1">
              {" "}
              <p className="text-sm text-muted-foreground">Coverage</p>{" "}
              <p className="text-lg font-semibold" data-testid="text-coverage-percent">
                {coveragePercent}%
              </p>{" "}
            </div>{" "}
            <div className="space-y-1">
              {" "}
              <p className="text-sm text-muted-foreground">Next Scheduled Audit</p>{" "}
              <p className="text-lg font-semibold" data-testid="text-next-scheduled">
                {" "}
                {nextScheduled ? nextScheduled.startDate : "None scheduled"}
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-1">
            {" "}
            <div className="flex items-center justify-between gap-2">
              {" "}
              <span className="text-sm text-muted-foreground">Completion Progress</span>{" "}
              <span className="text-sm font-medium">{coveragePercent}%</span>{" "}
            </div>{" "}
            <Progress
              value={coveragePercent}
              className="h-2"
              data-testid="progress-audit-completion"
            />{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-audit-plans">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Plans</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-planned-audit-plans">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Planned</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{planned}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-in-progress-audit-plans">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {inProgress}
            </div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-completed-audit-plans">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{completed}</div>
          </CardContent>
        </Card>{" "}
      </div>{" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div className="relative flex-1 min-w-[200px]">
          {" "}
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
          <Input
            placeholder="Search audit plans..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-audit-plans"
          />{" "}
        </div>{" "}
        <Button
          onClick={() => {
            setForm({ ...emptyForm });
            setIsDialogOpen(true);
          }}
          data-testid="button-add-audit-plans"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Add Audit Plan
        </Button>{" "}
      </div>{" "}
      <Card>
        {" "}
        <Table>
          {" "}
          <TableHeader>
            {" "}
            <TableRow>
              {" "}
              <TableHead className="w-8"></TableHead> <TableHead>Audit ID</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Scope</TableHead> <TableHead>Lead Auditor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Start Date</TableHead> <TableHead>End Date</TableHead>
              <TableHead>Findings</TableHead>
              <TableHead>Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="p-0">
                  <EmptyState
                    variant="forensic"
                    showGriot={true}
                    title="Architecting Institutional Audits"
                    description="No forensic audit cycles are currently scheduled. Define your institutional audit scope to ensure continuous verification maturity."
                    actions={[
                      {
                        label: "Add Audit Cycle",
                        onClick: () => {
                          setForm({ ...emptyForm });
                          setIsDialogOpen(true);
                        },
                        variant: "premium",
                      },
                    ]}
                    steps={certConfig?.gettingStartedSteps}
                  />
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((plan: any) => (
                <>
                  {" "}
                  <TableRow key={plan.id} data-testid={`row-audit-plans-${plan.id}`}>
                    {" "}
                    <TableCell>
                      {" "}
                      {plan.status === "Completed" && (
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Expand"
                          onClick={() => toggleRow(plan.id)}
                          data-testid={`button-expand-${plan.id}`}
                        >
                          {" "}
                          {expandedRows.has(plan.id) ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                    </TableCell>{" "}
                    <TableCell className="font-mono">{plan.auditId}</TableCell>{" "}
                    <TableCell className="font-medium">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {plan.title}
                        {isAttested(plan.id) && (
                          <Link2
                            className="h-4 w-4 text-green-600 dark:text-green-400"
                            data-testid={`icon-attested-${plan.id}`}
                          />
                        )}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell className="max-w-xs truncate">{plan.scope}</TableCell>{" "}
                    <TableCell>{plan.leadAuditor}</TableCell>{" "}
                    <TableCell>
                      <Badge variant="outline" className={STATUS_COLORS[plan.status] || ""}>
                        {plan.status}
                      </Badge>
                    </TableCell>{" "}
                    <TableCell>{plan.startDate}</TableCell> <TableCell>{plan.endDate}</TableCell>{" "}
                    <TableCell className="font-mono">{plan.findingsCount || 0}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-1">
                        {" "}
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Edit"
                          onClick={() => openEdit(plan)}
                          data-testid={`button-edit-audit-plans-${plan.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>{" "}
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Delete"
                          onClick={() => deleteMutation.mutate(plan.id)}
                          data-testid={`button-delete-audit-plans-${plan.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>{" "}
                        {plan.status === "Completed" && !isAttested(plan.id) && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setAttestingId(plan.id);
                              attestMutation.mutate(plan);
                            }}
                            disabled={attestMutation.isPending && attestingId === plan.id}
                            data-testid={`button-attest-${plan.id}`}
                          >
                            {" "}
                            <Shield className="h-4 w-4 mr-1" />{" "}
                            {attestMutation.isPending && attestingId === plan.id
                              ? "Attesting..."
                              : "Attest Report"}
                          </Button>
                        )}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>{" "}
                  {plan.status === "Completed" && expandedRows.has(plan.id) && (
                    <TableRow key={`expanded-${plan.id}`} data-testid={`row-expanded-${plan.id}`}>
                      {" "}
                      <TableCell colSpan={10}>
                        {" "}
                        <div className="p-4 space-y-4 border-l-2 border-green-500/30 ml-4">
                          {" "}
                          <h4 className="font-semibold text-sm">Audit Conclusion</h4>{" "}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {" "}
                            <div className="space-y-1">
                              {" "}
                              <p className="text-sm text-muted-foreground">Conclusion</p>{" "}
                              <p className="text-sm" data-testid={`text-conclusion-${plan.id}`}>
                                {plan.conclusion || "Not provided"}
                              </p>{" "}
                            </div>{" "}
                            <div className="space-y-1">
                              {" "}
                              <p className="text-sm text-muted-foreground">
                                Conformity Statement
                              </p>{" "}
                              <p className="text-sm" data-testid={`text-conformity-${plan.id}`}>
                                {" "}
                                {plan.conformityStatement ? (
                                  <Badge
                                    variant="outline"
                                    className={
                                      plan.conformityStatement === "Conforming"
                                        ? "bg-green-500/10 text-green-700 dark:text-green-400"
                                        : plan.conformityStatement === "Non-Conforming"
                                          ? "bg-red-500/10 text-red-700 dark:text-red-400"
                                          : "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
                                    }
                                  >
                                    {plan.conformityStatement}
                                  </Badge>
                                ) : (
                                  "Not specified"
                                )}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {" "}
                            <div className="space-y-1">
                              {" "}
                              <p className="text-sm text-muted-foreground">Major NCs</p>{" "}
                              <p
                                className="text-lg font-semibold text-red-600 dark:text-red-400"
                                data-testid={`text-major-ncs-${plan.id}`}
                              >
                                {plan.majorNCs || 0}
                              </p>{" "}
                            </div>{" "}
                            <div className="space-y-1">
                              {" "}
                              <p className="text-sm text-muted-foreground">Minor NCs</p>{" "}
                              <p
                                className="text-lg font-semibold text-yellow-600 dark:text-yellow-400"
                                data-testid={`text-minor-ncs-${plan.id}`}
                              >
                                {plan.minorNCs || 0}
                              </p>{" "}
                            </div>{" "}
                            <div className="space-y-1">
                              {" "}
                              <p className="text-sm text-muted-foreground">Observations</p>{" "}
                              <p
                                className="text-lg font-semibold text-blue-600 dark:text-blue-400"
                                data-testid={`text-observations-${plan.id}`}
                              >
                                {plan.observations || 0}
                              </p>{" "}
                            </div>{" "}
                            <div className="space-y-1">
                              {" "}
                              <p className="text-sm text-muted-foreground">Opportunities</p>{" "}
                              <p
                                className="text-lg font-semibold text-muted-foreground"
                                data-testid={`text-opportunities-${plan.id}`}
                              >
                                {plan.opportunities || 0}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="space-y-1">
                            {" "}
                            <p className="text-sm text-muted-foreground">
                              Follow-up Actions Required
                            </p>{" "}
                            <p className="text-sm" data-testid={`text-followup-actions-${plan.id}`}>
                              {plan.followUpActions || "None specified"}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  )}
                </>
              ))
            )}
          </TableBody>{" "}
        </Table>{" "}
      </Card>{" "}
      <Card data-testid="card-finding-followups">
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          {" "}
          <CardTitle className="text-base font-medium">Finding Follow-ups</CardTitle>{" "}
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            {" "}
            <div className="space-y-1">
              {" "}
              <p className="text-sm text-muted-foreground">
                Total Findings (Completed Audits)
              </p>{" "}
              <p className="text-lg font-semibold" data-testid="text-total-findings">
                {totalFindings}
              </p>{" "}
            </div>{" "}
            <div className="space-y-1">
              {" "}
              <p className="text-sm text-muted-foreground">Audits with Open Follow-ups</p>{" "}
              <p className="text-lg font-semibold" data-testid="text-open-followups">
                {" "}
                {completedAudits.filter((p) => p.followUpStatus !== "Closed").length}
              </p>{" "}
            </div>{" "}
            <div className="space-y-1">
              {" "}
              <p className="text-sm text-muted-foreground">Audits Fully Closed</p>{" "}
              <p
                className="text-lg font-semibold text-green-600 dark:text-green-400"
                data-testid="text-closed-followups"
              >
                {" "}
                {completedAudits.filter((p) => p.followUpStatus === "Closed").length}
              </p>{" "}
            </div>{" "}
          </div>{" "}
          {completedAudits.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No completed audits to track
            </p>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Audit ID</TableHead> <TableHead>Title</TableHead>{" "}
                  <TableHead>Findings</TableHead> <TableHead>Major NCs</TableHead>{" "}
                  <TableHead>Minor NCs</TableHead> <TableHead>Follow-up Status</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {completedAudits.map((plan: any) => (
                  <TableRow key={plan.id} data-testid={`row-followup-${plan.id}`}>
                    {" "}
                    <TableCell className="font-mono">{plan.auditId}</TableCell>{" "}
                    <TableCell className="font-medium">{plan.title}</TableCell>{" "}
                    <TableCell className="font-mono">{plan.findingsCount || 0}</TableCell>{" "}
                    <TableCell className="font-mono">{plan.majorNCs || 0}</TableCell>{" "}
                    <TableCell className="font-mono">{plan.minorNCs || 0}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant="outline"
                        className={FOLLOW_UP_COLORS[plan.followUpStatus || "Pending"] || ""}
                        data-testid={`badge-followup-status-${plan.id}`}
                      >
                        {" "}
                        {plan.followUpStatus || "Pending"}
                      </Badge>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
      >
        {" "}
        <DialogContent
          className="max-w-2xl max-h-[80vh] overflow-y-auto"
          data-testid="dialog-add-audit-plans"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{editing ? "Edit Audit Plan" : "Add Audit Plan"}</DialogTitle>{" "}
            <DialogDescription>
              Define internal audit scope, team, and schedule
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              <Label>Audit ID</Label>
              <Input
                value={form.auditId}
                onChange={(e) => setForm({ ...form, auditId: e.target.value })}
                data-testid="input-audit-id"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                data-testid="input-title"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Lead Auditor</Label>
              <Input
                value={form.leadAuditor}
                onChange={(e) => setForm({ ...form, leadAuditor: e.target.value })}
                data-testid="input-lead-auditor"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Status</Label>{" "}
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                data-testid="input-start-date"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                data-testid="input-end-date"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Findings Count</Label>
              <Input
                type="number"
                value={form.findingsCount}
                onChange={(e) => setForm({ ...form, findingsCount: parseInt(e.target.value) || 0 })}
                data-testid="input-findings-count"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Report Date</Label>
              <Input
                type="date"
                value={form.reportDate}
                onChange={(e) => setForm({ ...form, reportDate: e.target.value })}
                data-testid="input-report-date"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Scope</Label>
              <Textarea
                value={form.scope}
                onChange={(e) => setForm({ ...form, scope: e.target.value })}
                data-testid="input-scope"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Objectives</Label>
              <Textarea
                value={form.objectives}
                onChange={(e) => setForm({ ...form, objectives: e.target.value })}
                data-testid="input-objectives"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Audit Team</Label>
              <Textarea
                value={form.auditTeam}
                onChange={(e) => setForm({ ...form, auditTeam: e.target.value })}
                placeholder="One team member per line"
                data-testid="input-audit-team"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Methodology</Label>
              <Textarea
                value={form.methodology}
                onChange={(e) => setForm({ ...form, methodology: e.target.value })}
                data-testid="input-methodology"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Criteria</Label>
              <Textarea
                value={form.criteria}
                onChange={(e) => setForm({ ...form, criteria: e.target.value })}
                data-testid="input-criteria"
              />
            </div>{" "}
            <div className="col-span-2 border-t pt-4 mt-2">
              {" "}
              <h4 className="font-semibold text-sm mb-3">
                Audit Conclusion (for completed audits)
              </h4>{" "}
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Conclusion</Label>
              <Textarea
                value={form.conclusion}
                onChange={(e) => setForm({ ...form, conclusion: e.target.value })}
                placeholder="Summary of audit conclusion..."
                data-testid="input-conclusion"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Conformity Statement</Label>{" "}
              <Select
                value={form.conformityStatement}
                onValueChange={(v) => setForm({ ...form, conformityStatement: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-conformity-statement">
                  <SelectValue placeholder="Select conformity..." />
                </SelectTrigger>{" "}
                <SelectContent>
                  {CONFORMITY_OPTIONS.map((o) => (
                    <SelectItem key={o} value={o}>
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Follow-up Status</Label>{" "}
              <Select
                value={form.followUpStatus}
                onValueChange={(v) => setForm({ ...form, followUpStatus: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-followup-status">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {FOLLOW_UP_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Major NCs</Label>
              <Input
                type="number"
                value={form.majorNCs}
                onChange={(e) => setForm({ ...form, majorNCs: parseInt(e.target.value) || 0 })}
                data-testid="input-major-ncs"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Minor NCs</Label>
              <Input
                type="number"
                value={form.minorNCs}
                onChange={(e) => setForm({ ...form, minorNCs: parseInt(e.target.value) || 0 })}
                data-testid="input-minor-ncs"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Observations</Label>
              <Input
                type="number"
                value={form.observations}
                onChange={(e) => setForm({ ...form, observations: parseInt(e.target.value) || 0 })}
                data-testid="input-observations"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Opportunities for Improvement</Label>
              <Input
                type="number"
                value={form.opportunities}
                onChange={(e) => setForm({ ...form, opportunities: parseInt(e.target.value) || 0 })}
                data-testid="input-opportunities"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Follow-up Actions Required</Label>
              <Textarea
                value={form.followUpActions}
                onChange={(e) => setForm({ ...form, followUpActions: e.target.value })}
                placeholder="Describe required follow-up actions..."
                data-testid="input-followup-actions"
              />
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-submit"
            >
              {" "}
              {editing ? "Update" : "Create"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
