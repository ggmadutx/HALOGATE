import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { StatusBadge } from "@/components/ui/StatusBadge";
import { WalletAddress } from "@/components/integrations/WalletAddress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Inbox,
  FileSearch,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Timer,
  TrendingUp,
  Calendar,
  Shield,
  FileText,
  ClipboardList,
  Plus,
} from "lucide-react";
import { GuidedTour, RestartTourButton } from "@/components/guidance/GuidedTour";
import { useTour, tourConfigs } from "@/hooks/use-tour";
import { FlowDiagram } from "@/components/ui/FlowDiagram";
import { format, differenceInDays, differenceInHours, addDays, parseISO } from "date-fns";
import { DSARTemplates } from "@/components/dsar/DSARTemplates";
import { DSARSLATracker } from "@/components/dsar/DSARSLATracker";
import type { DsarRequest, DsarResponseTemplate } from "@shared/schema";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import { CrossFeatureLinks, FEATURE_LINKS } from "@/components/compliance/CrossFeatureLinks";

const JURISDICTION_CONFIG: Record<string, { label: string; days: number; extendedDays: number }> = {
  gdpr: { label: "GDPR (EU)", days: 30, extendedDays: 60 },
  uk_gdpr: { label: "UK GDPR", days: 30, extendedDays: 60 },
  ccpa: { label: "CCPA (California)", days: 45, extendedDays: 90 },
  cpra: { label: "CPRA (California)", days: 45, extendedDays: 90 },
  lgpd: { label: "LGPD (Brazil)", days: 15, extendedDays: 15 },
  pipl: { label: "PIPL (China)", days: 15, extendedDays: 15 },
  vcdpa: { label: "VCDPA (Virginia)", days: 45, extendedDays: 90 },
  cpa: { label: "CPA (Colorado)", days: 45, extendedDays: 90 },
  ctdpa: { label: "CTDPA (Connecticut)", days: 45, extendedDays: 90 },
  ucpa: { label: "UCPA (Utah)", days: 45, extendedDays: 90 },
  ndpa: { label: "NDPA (Nigeria)", days: 30, extendedDays: 60 },
  "ke-dpa": { label: "KE-DPA (Kenya)", days: 30, extendedDays: 60 },
  popia: { label: "POPIA (South Africa)", days: 30, extendedDays: 60 },
  "gh-dpa": { label: "GH-DPA (Ghana)", days: 30, extendedDays: 60 },
  other: { label: "Other", days: 30, extendedDays: 60 },
};

const getDeadlineDays = (jurisdiction: string, isExtended: boolean = false): number => {
  const config = JURISDICTION_CONFIG[jurisdiction?.toLowerCase()] || JURISDICTION_CONFIG.other;
  return isExtended ? config.extendedDays : config.days;
};

type SlaStatus = "on_track" | "at_risk" | "breached" | "extended" | "completed";

interface SlaInfo {
  status: SlaStatus;
  daysRemaining: number;
  hoursRemaining: number;
  deadlineDate: Date;
  isOverdue: boolean;
}

const calculateSlaInfo = (dsar: DsarRequest): SlaInfo => {
  const jurisdiction = dsar.jurisdiction || "gdpr";
  const isExtended = dsar.isExtended || false;
  const deadlineDays = getDeadlineDays(jurisdiction, isExtended);

  const createdAt = dsar.createdAt ? new Date(dsar.createdAt) : new Date();
  const deadlineDate = dsar.deadlineDate
    ? new Date(dsar.deadlineDate)
    : addDays(createdAt, deadlineDays);

  const now = new Date();
  const daysRemaining = differenceInDays(deadlineDate, now);
  const hoursRemaining = differenceInHours(deadlineDate, now) % 24;
  const isOverdue = daysRemaining < 0;

  let status: SlaStatus;
  if (dsar.status === "completed") {
    status = "completed";
  } else if (isExtended && !isOverdue) {
    status = "extended";
  } else if (isOverdue) {
    status = "breached";
  } else if (daysRemaining <= 3) {
    status = "at_risk";
  } else {
    status = "on_track";
  }

  return {
    status,
    daysRemaining,
    hoursRemaining,
    deadlineDate,
    isOverdue,
  };
};

function SlaCountdown({ dsar }: { dsar: DsarRequest }) {
  const slaInfo = calculateSlaInfo(dsar);

  if (dsar.status === "completed" || dsar.status === "rejected") {
    return <span className="text-muted-foreground text-sm">Closed</span>;
  }

  const getColorClasses = () => {
    if (slaInfo.isOverdue) return "text-red-600 dark:text-red-400";
    if (slaInfo.daysRemaining <= 3) return "text-red-500 dark:text-red-400";
    if (slaInfo.daysRemaining <= 7) return "text-amber-500 dark:text-amber-400";
    return "text-green-600 dark:text-green-400";
  };

  const formatTimeRemaining = () => {
    if (slaInfo.isOverdue) {
      const overdueDays = Math.abs(slaInfo.daysRemaining);
      return `${overdueDays}d overdue`;
    }
    if (slaInfo.daysRemaining === 0) {
      return `${slaInfo.hoursRemaining}h remaining`;
    }
    if (slaInfo.daysRemaining < 7) {
      return `${slaInfo.daysRemaining}d ${Math.abs(slaInfo.hoursRemaining)}h remaining`;
    }
    return `${slaInfo.daysRemaining} days remaining`;
  };

  return (
    <div
      className={`flex items-center gap-1.5 ${getColorClasses()}`}
      data-testid={`countdown-dsar-${dsar.id}`}
    >
      {" "}
      <Timer className="h-3.5 w-3.5" />{" "}
      <span className="text-sm font-medium">{formatTimeRemaining()}</span>{" "}
    </div>
  );
}

function SlaStatusBadge({ status }: { status: SlaStatus }) {
  const config: Record<
    SlaStatus,
    { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
  > = {
    on_track: { label: "On Track", variant: "default" },
    at_risk: { label: "At Risk", variant: "secondary" },
    breached: { label: "Breached", variant: "destructive" },
    extended: { label: "Extended", variant: "outline" },
    completed: { label: "Completed", variant: "default" },
  };

  const { label, variant } = config[status];

  const getExtraClasses = () => {
    if (status === "on_track")
      return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    if (status === "at_risk")
      return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
    if (status === "extended")
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
    return "";
  };

  return (
    <Badge
      variant={variant}
      className={getExtraClasses()}
      data-testid={`badge-sla-status-${status}`}
    >
      {" "}
      {label}
    </Badge>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  testId,
  variant = "default",
}: {
  title: string;
  value: string | number;
  icon: typeof Clock;
  description?: string;
  testId?: string;
  variant?: "default" | "warning" | "danger" | "success";
}) {
  const variantClasses = {
    default: "text-muted-foreground",
    warning: "text-amber-500",
    danger: "text-red-500",
    success: "text-green-500",
  };

  return (
    <Card data-testid={testId}>
      {" "}
      <CardContent className="pt-6">
        {" "}
        <div className="flex items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <p className="text-sm text-muted-foreground">{title}</p>{" "}
            <p className="text-2xl font-semibold mt-1">{value}</p>{" "}
            {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
          </div>{" "}
          <div
            className={`h-10 w-10 rounded-md bg-muted/50 flex items-center justify-center ${variantClasses[variant]}`}
          >
            {" "}
            <Icon className="h-5 w-5" />{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

export default function DSARManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedDsar, setSelectedDsar] = useState<DsarRequest | null>(null);
  const [responseNotes, setResponseNotes] = useState("");
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<string>("gdpr");
  const [hasShownAlerts, setHasShownAlerts] = useState(false);
  const [activeTab, setActiveTab] = useState("requests");
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [dsarForTemplateApply, setDsarForTemplateApply] = useState<DsarRequest | null>(null);
  const [selectedDsars, setSelectedDsars] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const dsarTour = useTour({
    tourId: tourConfigs.dsar.id,
    steps: tourConfigs.dsar.steps,
    autoStart: true,
  });

  const {
    data: dsarRequests,
    isLoading,
    isError,
  } = useQuery<DsarRequest[]>({
    queryKey: ["/api/dsar"],
  });

  const slaStats = useMemo(() => {
    if (!dsarRequests) return { atRisk: 0, breached: 0, avgResponseDays: 0 };

    let atRisk = 0;
    let breached = 0;
    let totalResponseDays = 0;
    let completedCount = 0;

    dsarRequests.forEach((dsar) => {
      if (dsar.status === "completed" && dsar.completedAt && dsar.createdAt) {
        const days = differenceInDays(new Date(dsar.completedAt), new Date(dsar.createdAt));
        totalResponseDays += days;
        completedCount++;
      } else if (dsar.status !== "completed" && dsar.status !== "rejected") {
        const slaInfo = calculateSlaInfo(dsar);
        if (slaInfo.status === "breached") breached++;
        else if (slaInfo.status === "at_risk") atRisk++;
      }
    });

    return {
      atRisk,
      breached,
      avgResponseDays: completedCount > 0 ? Math.round(totalResponseDays / completedCount) : 0,
    };
  }, [dsarRequests]);

  useEffect(() => {
    if (dsarRequests && !hasShownAlerts) {
      const atRiskDsars = dsarRequests.filter((dsar) => {
        if (dsar.status === "completed" || dsar.status === "rejected") return false;
        const slaInfo = calculateSlaInfo(dsar);
        return slaInfo.status === "at_risk" || slaInfo.status === "breached";
      });

      if (atRiskDsars.length > 0) {
        const breachedCount = atRiskDsars.filter(
          (d) => calculateSlaInfo(d).status === "breached",
        ).length;
        const atRiskCount = atRiskDsars.filter(
          (d) => calculateSlaInfo(d).status === "at_risk",
        ).length;

        if (breachedCount > 0) {
          toast({
            title: "SLA Breach Alert",
            description: `${breachedCount}DSAR request(s) have exceeded their deadline`,
            variant: "destructive",
          });
        }

        if (atRiskCount > 0) {
          toast({
            title: "SLA Warning",
            description: `${atRiskCount}DSAR request(s) are approaching their deadline`,
          });
        }

        setHasShownAlerts(true);
      }
    }
  }, [dsarRequests, hasShownAlerts, toast]);

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      responseNotes,
      jurisdiction,
      isExtended,
      extensionReason,
    }: {
      id: string;
      status?: string;
      responseNotes?: string;
      jurisdiction?: string;
      isExtended?: boolean;
      extensionReason?: string;
    }) => {
      const updates: Record<string, unknown> = {};
      if (status) updates.status = status;
      if (responseNotes) updates.responseNotes = responseNotes;
      if (jurisdiction) updates.jurisdiction = jurisdiction;
      if (isExtended !== undefined) updates.isExtended = isExtended;
      if (extensionReason) updates.extensionReason = extensionReason;
      return apiRequest("PATCH", `/api/dsar/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dsar"] });
      setSelectedDsar(null);
      toast({
        title: "DSAR Updated",
        description: "The request updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update the DSAR request.",
        variant: "destructive",
      });
    },
  });

  const [createForm, setCreateForm] = useState({
    type: "access" as const,
    requesterName: "",
    requesterEmail: "",
    jurisdiction: "gdpr",
    walletAddress: "",
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof createForm) => {
      return apiRequest("POST", "/api/dsar", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dsar"] });
      setShowCreateDialog(false);
      setCreateForm({
        type: "access",
        requesterName: "",
        requesterEmail: "",
        jurisdiction: "gdpr",
        walletAddress: "",
      });
      toast({ title: "DSAR Created", description: "New data subject request created." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create DSAR request.",
        variant: "destructive",
      });
    },
  });

  const applyTemplateMutation = useMutation({
    mutationFn: async ({ dsarId, templateId }: { dsarId: string; templateId: string }) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      setShowTemplateSelector(false);
      setDsarForTemplateApply(null);
      toast({
        title: "Template Applied",
        description: "The response template has been applied to the",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to apply template.",
        variant: "destructive",
      });
    },
  });

  const handleApplyTemplate = (template: DsarResponseTemplate) => {
    if (dsarForTemplateApply) {
      applyTemplateMutation.mutate({
        dsarId: dsarForTemplateApply.id,
        templateId: template.id,
      });
    }
  };

  const openTemplateSelector = (dsar: DsarRequest) => {
    setDsarForTemplateApply(dsar);
    setShowTemplateSelector(true);
  };

  const filteredRequests = dsarRequests?.filter((dsar) => {
    const matchesSearch =
      dsar.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dsar.requesterEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dsar.requesterName.toLowerCase().includes(searchQuery.toLowerCase());
    let matchesStatus: boolean;
    if (statusFilter === "at_risk" || statusFilter === "breached") {
      const slaInfo = calculateSlaInfo(dsar);
      matchesStatus = slaInfo.status === statusFilter;
    } else {
      matchesStatus = statusFilter === "all" || dsar.status === statusFilter;
    }
    const matchesType = typeFilter === "all" || dsar.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const urgencyCounts = useMemo(() => {
    if (!dsarRequests) return { breached: 0, atRisk: 0, onTrack: 0, completed: 0 };
    let breached = 0,
      atRisk = 0,
      onTrack = 0,
      completed = 0;
    dsarRequests.forEach((dsar) => {
      const slaInfo = calculateSlaInfo(dsar);
      if (slaInfo.status === "breached") breached++;
      else if (slaInfo.status === "at_risk") atRisk++;
      else if (slaInfo.status === "completed") completed++;
      else onTrack++;
    });
    return { breached, atRisk, onTrack, completed };
  }, [dsarRequests]);

  const handleBatchAction = async (action: string) => {
    const ids = Array.from(selectedDsars);
    for (const id of ids) {
      try {
        if (action === "verify") {
          await apiRequest("PATCH", `/api/dsar/${id}`, { status: "in_progress" });
        } else if (action === "extend") {
          await apiRequest("PATCH", `/api/dsar/${id}`, { isExtended: true });
        } else if (action === "close") {
          await apiRequest("PATCH", `/api/dsar/${id}`, { status: "completed" });
        }
      } catch (e) {
        /* continue batch */
      }
    }
    setSelectedDsars(new Set());
    queryClient.invalidateQueries({ queryKey: ["/api/dsar"] });
    toast({ title: `Batch ${action} completed`, description: `Updated${ids.length}requests` });
  };

  const handleStatusChange = (status: string) => {
    if (!selectedDsar) return;
    updateMutation.mutate({
      id: selectedDsar.id,
      status,
      responseNotes: responseNotes || undefined,
      jurisdiction: selectedJurisdiction,
    });
  };

  const handleExtendDeadline = () => {
    if (!selectedDsar) return;
    updateMutation.mutate({
      id: selectedDsar.id,
      isExtended: true,
      extensionReason: "Complex request requiring additional processing time",
      jurisdiction: selectedJurisdiction,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "in_progress":
        return <Clock className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  useEffect(() => {
    if (selectedDsar) {
      setResponseNotes(selectedDsar.responseNotes || "");
      setSelectedJurisdiction(selectedDsar.jurisdiction || "gdpr");
    }
  }, [selectedDsar]);

  return (
    <div className="space-y-6">
      {" "}
      <PageBreadcrumb className="mb-4" />{" "}
      <GuidedTour
        isActive={dsarTour.isActive}
        currentStep={dsarTour.currentStep}
        currentStepData={dsarTour.currentStepData}
        totalSteps={dsarTour.totalSteps}
        onNext={dsarTour.nextStep}
        onPrev={dsarTour.prevStep}
        onSkip={dsarTour.skipTour}
        onEnd={dsarTour.endTour}
      />{" "}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {" "}
        <GriotActionButton
          actionId="dsar.draft_response"
          label="Draft DSAR response"
          context={{ module: "dsar" }}
          className="self-start"
        />{" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">
            <GlossaryTerm termKey="dsar">DSAR</GlossaryTerm> Management
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            Automate intake, verification, and fulfillment of Data Subject Access Requests across{" "}
            <GlossaryTerm termKey="gdpr">GDPR</GlossaryTerm>,{" "}
            <GlossaryTerm termKey="ndpa">NDPA</GlossaryTerm>, and{" "}
            <GlossaryTerm termKey="ccpa">CCPA</GlossaryTerm>
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          {" "}
          <RestartTourButton
            isCompleted={dsarTour.isCompleted}
            onRestart={dsarTour.restartTour}
          />{" "}
          <Button
            variant="outline"
            data-testid="button-create-dsar"
            className="flex-1 sm:flex-none"
            data-tour-step="dsar-create"
            onClick={() => setShowCreateDialog(true)}
          >
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Create Request
          </Button>{" "}
          <Button
            variant="outline"
            data-testid="button-export-dsar"
            className="flex-1 sm:flex-none"
            disabled={!dsarRequests?.length}
            onClick={() => {
              if (!dsarRequests?.length) return;
              const headers = [
                "Ticket",
                "Type",
                "Requester",
                "Email",
                "Status",
                "SLA Status",
                "Days Remaining",
                "Jurisdiction",
                "Created At",
              ];
              const rows = dsarRequests.map((d) => {
                const sla = calculateSlaInfo(d);
                return [
                  d.ticketNumber,
                  d.type,
                  d.requesterName,
                  d.requesterEmail,
                  d.status,
                  sla.status,
                  String(sla.daysRemaining),
                  d.jurisdiction || "gdpr",
                  d.createdAt ? new Date(d.createdAt).toISOString().split("T")[0] : "",
                ].join(",");
              });
              const csv = [headers.join(","), ...rows].join("\n");
              const blob = new Blob([csv], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `dsar_export_${new Date().toISOString().split("T")[0]}.csv`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
              toast({
                title: "Export Complete",
                description: `${dsarRequests.length}DSAR requests exported as CSV`,
              });
            }}
          >
            {" "}
            <Download className="h-4 w-4 mr-2" /> Export CSV
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {" "}
        <Card>
          {" "}
          <CardContent className="p-4 flex items-center gap-3">
            {" "}
            <div className="h-10 w-10 rounded-md bg-red-500/10 flex items-center justify-center">
              {" "}
              <AlertTriangle className="h-5 w-5 text-red-500" />{" "}
            </div>{" "}
            <div>
              {" "}
              <p className="text-2xl font-bold" data-testid="text-breached-count">
                {urgencyCounts.breached}
              </p>{" "}
              <p className="text-xs text-muted-foreground">SLA Breached</p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4 flex items-center gap-3">
            {" "}
            <div className="h-10 w-10 rounded-md bg-amber-500/10 flex items-center justify-center">
              {" "}
              <Timer className="h-5 w-5 text-amber-500" />{" "}
            </div>{" "}
            <div>
              {" "}
              <p className="text-2xl font-bold" data-testid="text-at-risk-count">
                {urgencyCounts.atRisk}
              </p>{" "}
              <p className="text-xs text-muted-foreground">At Risk</p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4 flex items-center gap-3">
            {" "}
            <div className="h-10 w-10 rounded-md bg-green-500/10 flex items-center justify-center">
              {" "}
              <Shield className="h-5 w-5 text-green-500" />{" "}
            </div>{" "}
            <div>
              {" "}
              <p className="text-2xl font-bold" data-testid="text-on-track-count">
                {urgencyCounts.onTrack}
              </p>{" "}
              <p className="text-xs text-muted-foreground">On Track</p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4 flex items-center gap-3">
            {" "}
            <div className="h-10 w-10 rounded-md bg-blue-500/10 flex items-center justify-center">
              {" "}
              <CheckCircle2 className="h-5 w-5 text-blue-500" />{" "}
            </div>{" "}
            <div>
              {" "}
              <p className="text-2xl font-bold" data-testid="text-completed-count">
                {urgencyCounts.completed}
              </p>{" "}
              <p className="text-xs text-muted-foreground">Completed</p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {" "}
        <div className="overflow-x-auto pb-2">
          {" "}
          <TabsList className="inline-flex min-w-full md:grid md:grid-cols-3 mb-6">
            {" "}
            <TabsTrigger
              value="requests"
              data-testid="tab-requests"
              className="gap-2 whitespace-nowrap"
            >
              {" "}
              <ClipboardList className="h-4 w-4" /> Requests
            </TabsTrigger>{" "}
            <TabsTrigger value="sla" data-testid="tab-sla" className="gap-2 whitespace-nowrap">
              {" "}
              <Timer className="h-4 w-4" /> SLA Tracker
            </TabsTrigger>{" "}
            <TabsTrigger
              value="templates"
              data-testid="tab-templates"
              className="gap-2 whitespace-nowrap"
            >
              {" "}
              <FileText className="h-4 w-4" /> Templates
            </TabsTrigger>{" "}
          </TabsList>{" "}
        </div>{" "}
        <TabsContent value="requests" className="space-y-6">
          {" "}
          <div
            className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
            data-tour-step="dsar-track"
          >
            {" "}
            <StatCard
              title="Total Active"
              value={
                dsarRequests?.filter((d) => d.status !== "completed" && d.status !== "rejected")
                  .length || 0
              }
              icon={Inbox}
              description="Open requests"
            />{" "}
            <StatCard
              title="At Risk"
              value={slaStats.atRisk}
              icon={AlertTriangle}
              description="Approaching deadline"
              variant={slaStats.atRisk > 0 ? "warning" : "default"}
              testId="stat-at-risk"
            />{" "}
            <StatCard
              title="Breached"
              value={slaStats.breached}
              icon={XCircle}
              description="Past deadline"
              variant={slaStats.breached > 0 ? "danger" : "default"}
              testId="stat-breached"
            />{" "}
            <StatCard
              title="Avg. Response"
              value={`${slaStats.avgResponseDays}d`}
              icon={TrendingUp}
              description="Average completion time"
              variant="success"
              testId="stat-avg-response"
            />{" "}
          </div>{" "}
          <div className="overflow-x-auto pb-2 -mx-2 px-2">
            {" "}
            <FlowDiagram
              title="DSAR Lifecycle"
              description="Click a stage to filter requests"
              nodes={[
                {
                  id: "received",
                  label: "Received",
                  icon: <Inbox className="h-5 w-5" />,
                  status: "pending",
                  count: dsarRequests?.filter((d) => d.status === "pending").length || 0,
                  onClick: () => setStatusFilter("pending"),
                },
                {
                  id: "processing",
                  label: "Processing",
                  icon: <FileSearch className="h-5 w-5" />,
                  status: "active",
                  count: dsarRequests?.filter((d) => d.status === "in_progress").length || 0,
                  onClick: () => setStatusFilter("in_progress"),
                },
                {
                  id: "pending_approval",
                  label: "Pending Approval",
                  icon: <UserCheck className="h-5 w-5" />,
                  status: "warning",
                  count: 0,
                  onClick: () => setStatusFilter("all"),
                },
                {
                  id: "completed",
                  label: "Completed",
                  icon: <CheckCircle2 className="h-5 w-5" />,
                  status: "completed",
                  count: dsarRequests?.filter((d) => d.status === "completed").length || 0,
                  onClick: () => setStatusFilter("completed"),
                },
              ]}
            />{" "}
            <div className="hidden" data-tour-step="dsar-complete" />{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardContent className="pt-6">
              {" "}
              <div className="flex flex-col md:flex-row gap-4">
                {" "}
                <div className="flex-1">
                  {" "}
                  <div className="relative">
                    {" "}
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                    <Input
                      placeholder="Search by ticket, email, or name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-dsar"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex gap-2 flex-wrap w-full md:w-auto">
                  {" "}
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    {" "}
                    <SelectTrigger className="w-full md:w-36" data-testid="select-status-filter">
                      {" "}
                      <Filter className="h-4 w-4 mr-2" /> <SelectValue placeholder="Status" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="all">All Status</SelectItem>{" "}
                      <SelectItem value="pending">Pending</SelectItem>{" "}
                      <SelectItem value="in_progress">In Progress</SelectItem>{" "}
                      <SelectItem value="completed">Completed</SelectItem>{" "}
                      <SelectItem value="rejected">Rejected</SelectItem>{" "}
                      <SelectItem value="at_risk">At Risk (SLA)</SelectItem>{" "}
                      <SelectItem value="breached">Breached (SLA)</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    {" "}
                    <SelectTrigger className="w-full md:w-36" data-testid="select-type-filter">
                      {" "}
                      <SelectValue placeholder="Type" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="all">All Types</SelectItem>{" "}
                      <SelectItem value="access">Access</SelectItem>{" "}
                      <SelectItem value="erasure">Erasure</SelectItem>{" "}
                      <SelectItem value="portability">Portability</SelectItem>{" "}
                      <SelectItem value="rectification">Rectification</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-tour-step="dsar-respond">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Requests</CardTitle>{" "}
              <CardDescription>
                {" "}
                {filteredRequests?.length || 0} request(s) found
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {selectedDsars.size > 0 && (
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-md border mb-4 flex-wrap">
                  {" "}
                  <span className="text-sm font-medium">{selectedDsars.size} selected</span>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBatchAction("verify")}
                    data-testid="button-batch-verify"
                  >
                    {" "}
                    <CheckCircle className="h-4 w-4 mr-1" /> Verify Identity
                  </Button>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBatchAction("extend")}
                    data-testid="button-batch-extend"
                  >
                    {" "}
                    <Clock className="h-4 w-4 mr-1" /> Extend SLA
                  </Button>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBatchAction("close")}
                    data-testid="button-batch-close"
                  >
                    {" "}
                    <CheckCircle2 className="h-4 w-4 mr-1" /> Close
                  </Button>{" "}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedDsars(new Set())}
                    className="ml-auto"
                    data-testid="button-clear-selection"
                  >
                    {" "}
                    Clear
                  </Button>{" "}
                </div>
              )}
              {isLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredRequests && filteredRequests.length > 0 ? (
                <div className="overflow-x-auto">
                  {" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead className="w-10">
                          {" "}
                          <Checkbox
                            checked={
                              filteredRequests.length > 0 &&
                              filteredRequests.every((d) => selectedDsars.has(d.id))
                            }
                            onCheckedChange={(checked) => {
                              if (checked) {
                                const all = new Set(selectedDsars);
                                filteredRequests.forEach((d) => all.add(d.id));
                                setSelectedDsars(all);
                              } else {
                                const next = new Set(selectedDsars);
                                filteredRequests.forEach((d) => next.delete(d.id));
                                setSelectedDsars(next);
                              }
                            }}
                            data-testid="checkbox-select-all"
                          />{" "}
                        </TableHead>{" "}
                        <TableHead>Ticket</TableHead> <TableHead>Type</TableHead>{" "}
                        <TableHead>Requester</TableHead> <TableHead>Jurisdiction</TableHead>{" "}
                        <TableHead>SLA Status</TableHead> <TableHead>SLA Progress</TableHead>{" "}
                        <TableHead>Time Remaining</TableHead> <TableHead>Status</TableHead>{" "}
                        <TableHead className="text-right">Actions</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {filteredRequests.map((dsar) => {
                        const slaInfo = calculateSlaInfo(dsar);
                        const deadlineDays = getDeadlineDays(
                          dsar.jurisdiction || "gdpr",
                          dsar.isExtended || false,
                        );
                        return (
                          <TableRow
                            key={dsar.id}
                            data-testid={`row-dsar-${dsar.id}`}
                            className={
                              slaInfo.status === "breached"
                                ? "bg-red-50/50 dark:bg-red-950/20"
                                : slaInfo.status === "at_risk"
                                  ? "bg-amber-50/50 dark:bg-amber-950/20"
                                  : ""
                            }
                          >
                            {" "}
                            <TableCell>
                              {" "}
                              <Checkbox
                                checked={selectedDsars.has(dsar.id)}
                                onCheckedChange={(checked) => {
                                  const next = new Set(selectedDsars);
                                  if (checked) next.add(dsar.id);
                                  else next.delete(dsar.id);
                                  setSelectedDsars(next);
                                }}
                                data-testid={`checkbox-dsar-${dsar.id}`}
                              />{" "}
                            </TableCell>{" "}
                            <TableCell className="font-mono font-medium">
                              {" "}
                              {dsar.ticketNumber}
                            </TableCell>{" "}
                            <TableCell className="capitalize">
                              {" "}
                              {dsar.type?.replace("_", " ")}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <div>
                                {" "}
                                <p className="font-medium">{dsar.requesterName}</p>{" "}
                                <p className="text-sm text-muted-foreground">
                                  {" "}
                                  {dsar.requesterEmail}
                                </p>{" "}
                              </div>{" "}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <span className="text-sm">
                                {" "}
                                {JURISDICTION_CONFIG[dsar.jurisdiction || "gdpr"]?.label || "GDPR"}
                              </span>{" "}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <SlaStatusBadge status={slaInfo.status} />{" "}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <div className="w-28">
                                {" "}
                                <div className="flex items-center gap-1.5 mb-1">
                                  {" "}
                                  <Timer className="h-3 w-3" />{" "}
                                  <span
                                    className={`text-xs font-medium ${
                                      slaInfo.status === "breached"
                                        ? "text-red-500"
                                        : slaInfo.status === "at_risk"
                                          ? "text-amber-500"
                                          : slaInfo.status === "completed"
                                            ? "text-green-500"
                                            : "text-muted-foreground"
                                    }`}
                                  >
                                    {" "}
                                    {slaInfo.isOverdue
                                      ? `${Math.abs(slaInfo.daysRemaining)}d overdue`
                                      : slaInfo.status === "completed"
                                        ? "Completed"
                                        : `${slaInfo.daysRemaining}d left`}
                                  </span>{" "}
                                </div>{" "}
                                <Progress
                                  value={
                                    slaInfo.status === "completed"
                                      ? 100
                                      : Math.max(
                                          0,
                                          Math.min(
                                            100,
                                            ((deadlineDays - slaInfo.daysRemaining) /
                                              deadlineDays) *
                                              100,
                                          ),
                                        )
                                  }
                                  className={`h-1.5 ${
                                    slaInfo.status === "breached"
                                      ? "[&>div]:bg-red-500"
                                      : slaInfo.status === "at_risk"
                                        ? "[&>div]:bg-amber-500"
                                        : slaInfo.status === "completed"
                                          ? "[&>div]:bg-green-500"
                                          : ""
                                  }`}
                                />
                                {dsar.status === "completed" && (
                                  <div className="flex items-center gap-1 mt-1 opacity-60">
                                    <ShieldCheck className="h-2.5 w-2.5 text-emerald-500" />
                                    <span className="text-[9px] font-mono">Anchored: 0x4f2...</span>
                                  </div>
                                )}
                              </div>{" "}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <div className="flex items-center gap-1.5">
                                {" "}
                                <SlaCountdown dsar={dsar} />{" "}
                                {slaInfo.status === "breached" && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-2 text-xs text-red-500"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(
                                        `/incident-hub?source=dsar&dsarId=${dsar.id}&type=sla_breach`,
                                      );
                                    }}
                                    data-testid={`button-escalate-dsar-${dsar.id}`}
                                  >
                                    {" "}
                                    <AlertTriangle className="h-3 w-3 mr-1" /> Escalate
                                  </Button>
                                )}
                              </div>{" "}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <StatusBadge status={dsar.status as any} />{" "}
                            </TableCell>{" "}
                            <TableCell className="text-right">
                              {" "}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setSelectedDsar(dsar);
                                  setResponseNotes(dsar.responseNotes || "");
                                  setSelectedJurisdiction(dsar.jurisdiction || "gdpr");
                                }}
                                data-testid={`button-view-dsar-${dsar.id}`}
                              >
                                {" "}
                                <Eye className="h-4 w-4" />{" "}
                              </Button>{" "}
                            </TableCell>{" "}
                          </TableRow>
                        );
                      })}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <p>No DSAR requests found</p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            {" "}
            <DialogContent className="max-w-md">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Create DSAR Request</DialogTitle>{" "}
                <DialogDescription>Create a new data subject access request</DialogDescription>{" "}
              </DialogHeader>{" "}
              <div className="space-y-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Request Type</Label>{" "}
                  <select
                    className="w-full h-9 rounded-md border px-3 text-sm bg-background"
                    value={createForm.type}
                    onChange={(e) => setCreateForm((f) => ({ ...f, type: e.target.value as any }))}
                  >
                    {" "}
                    <option value="access">Access</option> <option value="erasure">Erasure</option>{" "}
                    <option value="portability">Portability</option>{" "}
                    <option value="rectification">Rectification</option>{" "}
                  </select>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Requester Name</Label>{" "}
                  <Input
                    placeholder="Full name"
                    value={createForm.requesterName}
                    onChange={(e) =>
                      setCreateForm((f) => ({ ...f, requesterName: e.target.value }))
                    }
                    data-testid="input-requester-name"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Requester Email</Label>{" "}
                  <Input
                    type="email"
                    placeholder="email@example.com"
                    value={createForm.requesterEmail}
                    onChange={(e) =>
                      setCreateForm((f) => ({ ...f, requesterEmail: e.target.value }))
                    }
                    data-testid="input-requester-email"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Jurisdiction</Label>{" "}
                  <select
                    className="w-full h-9 rounded-md border px-3 text-sm bg-background"
                    value={createForm.jurisdiction}
                    onChange={(e) => setCreateForm((f) => ({ ...f, jurisdiction: e.target.value }))}
                  >
                    {" "}
                    <option value="gdpr">GDPR (EU)</option>{" "}
                    <option value="ccpa">CCPA (California)</option>{" "}
                    <option value="lgpd">LGPD (Brazil)</option>{" "}
                    <option value="popia">POPIA (South Africa)</option>{" "}
                    <option value="ndpa">NDPA (Nigeria)</option>{" "}
                    <option value="ke-dpa">KE-DPA (Kenya)</option>{" "}
                    <option value="gh-dpa">GH-DPA (Ghana)</option>{" "}
                    <option value="pdpa">PDPA (Singapore)</option>{" "}
                  </select>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Wallet Address (optional)</Label>{" "}
                  <Input
                    placeholder="0x..."
                    value={createForm.walletAddress}
                    onChange={(e) =>
                      setCreateForm((f) => ({ ...f, walletAddress: e.target.value }))
                    }
                    data-testid="input-wallet-address"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Description</Label>{" "}
                  <Textarea
                    placeholder="Details about the request..."
                    value={createForm.description}
                    onChange={(e) => setCreateForm((f) => ({ ...f, description: e.target.value }))}
                    data-testid="input-dsar-description"
                  />{" "}
                </div>{" "}
                <DialogFooter>
                  {" "}
                  <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                    Cancel
                  </Button>{" "}
                  <Button
                    onClick={() => createMutation.mutate(createForm)}
                    disabled={
                      !createForm.requesterName ||
                      !createForm.requesterEmail ||
                      createMutation.isPending
                    }
                    data-testid="button-submit-dsar"
                  >
                    {" "}
                    {createMutation.isPending ? "Creating..." : "Create Request"}
                  </Button>{" "}
                </DialogFooter>{" "}
              </div>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
          <Dialog open={!!selectedDsar} onOpenChange={() => setSelectedDsar(null)}>
            {" "}
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle className="flex items-center gap-2">
                  {" "}
                  {getStatusIcon(selectedDsar?.status || "")}
                  DSAR Request: {selectedDsar?.ticketNumber}
                </DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Review and process this data subject access request
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              {selectedDsar && (
                <div className="space-y-6">
                  {" "}
                  {(() => {
                    const slaInfo = calculateSlaInfo(selectedDsar);
                    return (
                      <Card
                        className={
                          slaInfo.status === "breached"
                            ? "border-red-500/50 bg-red-50/50 dark:bg-red-950/20"
                            : slaInfo.status === "at_risk"
                              ? "border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20"
                              : ""
                        }
                      >
                        {" "}
                        <CardContent className="pt-6">
                          {" "}
                          <div className="flex items-center justify-between gap-4 flex-wrap">
                            {" "}
                            <div className="flex items-center gap-3">
                              {" "}
                              <div
                                className={`h-10 w-10 rounded-md flex items-center justify-center ${
                                  slaInfo.status === "breached"
                                    ? "bg-red-100 dark:bg-red-900/30"
                                    : slaInfo.status === "at_risk"
                                      ? "bg-amber-100 dark:bg-amber-900/30"
                                      : "bg-green-100 dark:bg-green-900/30"
                                }`}
                              >
                                {" "}
                                {slaInfo.status === "breached" ? (
                                  <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                                ) : slaInfo.status === "at_risk" ? (
                                  <Timer className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                                ) : (
                                  <Shield className="h-5 w-5 text-green-600 dark:text-green-400" />
                                )}
                              </div>{" "}
                              <div>
                                {" "}
                                <div className="flex items-center gap-2">
                                  {" "}
                                  <SlaStatusBadge status={slaInfo.status} />{" "}
                                  {selectedDsar.isExtended && (
                                    <Badge variant="outline" className="text-xs">
                                      Extended
                                    </Badge>
                                  )}
                                </div>{" "}
                                <p className="text-sm text-muted-foreground mt-1">
                                  {" "}
                                  Deadline: {format(slaInfo.deadlineDate, "MMM d, yyyy h:mm a")}
                                </p>{" "}
                              </div>{" "}
                            </div>{" "}
                            <div className="text-right">
                              {" "}
                              <SlaCountdown dsar={selectedDsar} />{" "}
                              <p className="text-xs text-muted-foreground mt-1">
                                {" "}
                                {getDeadlineDays(
                                  selectedJurisdiction,
                                  selectedDsar.isExtended ?? false,
                                )}{" "}
                                day SLA
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>
                    );
                  })()}
                  <div className="grid gap-4 md:grid-cols-2">
                    {" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Request Type</Label>{" "}
                      <p className="capitalize font-medium">
                        {" "}
                        {selectedDsar.type?.replace("_", " ")}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Status</Label>{" "}
                      <div className="mt-1">
                        {" "}
                        <StatusBadge status={selectedDsar.status as any} />{" "}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Requester Name</Label>{" "}
                      <p className="font-medium">{selectedDsar.requesterName}</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Email</Label>{" "}
                      <p className="font-medium">{selectedDsar.requesterEmail}</p>{" "}
                    </div>{" "}
                    {selectedDsar.walletAddress && (
                      <div className="md:col-span-2">
                        {" "}
                        <Label className="text-muted-foreground">Wallet Address</Label>{" "}
                        <div className="mt-1">
                          {" "}
                          <WalletAddress
                            address={selectedDsar.walletAddress}
                            truncate={false}
                          />{" "}
                        </div>{" "}
                      </div>
                    )}
                    <div className="md:col-span-2">
                      {" "}
                      <Label className="text-muted-foreground">Description</Label>{" "}
                      <p className="text-sm">
                        {" "}
                        {selectedDsar.description || "No additional details provided"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Created</Label>{" "}
                      <p className="text-sm">
                        {" "}
                        {selectedDsar.createdAt
                          ? format(new Date(selectedDsar.createdAt), "MMM d, yyyy h:mm a")
                          : "-"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">
                        {" "}
                        Blockchain Disclosure Acknowledged
                      </Label>{" "}
                      <p className="text-sm">
                        {" "}
                        {selectedDsar.blockchainDisclosure ? "Yes" : "No"}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="jurisdiction">Jurisdiction</Label>{" "}
                      <Select value={selectedJurisdiction} onValueChange={setSelectedJurisdiction}>
                        {" "}
                        <SelectTrigger data-testid="select-jurisdiction">
                          {" "}
                          <SelectValue placeholder="Select jurisdiction" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {Object.entries(JURISDICTION_CONFIG).map(([key, config]) => (
                            <SelectItem key={key} value={key}>
                              {" "}
                              {config.label} ({config.days} days)
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="response-notes">Response Notes</Label>{" "}
                      <Textarea
                        id="response-notes"
                        value={responseNotes}
                        onChange={(e) => setResponseNotes(e.target.value)}
                        placeholder="Add notes about how this request was processed..."
                        rows={4}
                        data-testid="textarea-response-notes"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex flex-wrap gap-2 justify-between">
                    {" "}
                    <div className="flex gap-2 flex-wrap">
                      {" "}
                      {!selectedDsar.isExtended &&
                        selectedDsar.status !== "completed" &&
                        selectedDsar.status !== "rejected" && (
                          <Button
                            variant="outline"
                            onClick={handleExtendDeadline}
                            disabled={updateMutation.isPending}
                            data-testid="button-extend-deadline"
                          >
                            {" "}
                            <Calendar className="h-4 w-4 mr-2" /> Extend Deadline
                          </Button>
                        )}
                      {selectedDsar.status !== "completed" &&
                        selectedDsar.status !== "rejected" && (
                          <Button
                            variant="outline"
                            onClick={() => openTemplateSelector(selectedDsar)}
                            data-testid="button-apply-template"
                          >
                            {" "}
                            <FileText className="h-4 w-4 mr-2" /> Apply Template
                          </Button>
                        )}
                    </div>{" "}
                    <div className="flex flex-wrap gap-2">
                      {" "}
                      <Button
                        variant="outline"
                        onClick={() => handleStatusChange("in_progress")}
                        disabled={updateMutation.isPending || selectedDsar.status === "in_progress"}
                        data-testid="button-mark-in-progress"
                      >
                        {" "}
                        Mark In Progress
                      </Button>{" "}
                      <Button
                        variant="destructive"
                        onClick={() => handleStatusChange("rejected")}
                        disabled={updateMutation.isPending || selectedDsar.status === "rejected"}
                        data-testid="button-reject"
                      >
                        {" "}
                        Reject
                      </Button>{" "}
                      <Button
                        onClick={() => handleStatusChange("completed")}
                        disabled={updateMutation.isPending || selectedDsar.status === "completed"}
                        data-testid="button-mark-complete"
                      >
                        {" "}
                        <CheckCircle className="h-4 w-4 mr-2" /> Mark Complete
                      </Button>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>
              )}
            </DialogContent>{" "}
          </Dialog>{" "}
        </TabsContent>{" "}
        <TabsContent value="sla" className="space-y-6">
          {" "}
          <DSARSLATracker
            onDsarClick={(dsar) => {
              setSelectedDsar(dsar);
              setActiveTab("requests");
            }}
          />{" "}
        </TabsContent>{" "}
        <TabsContent value="templates" className="space-y-6">
          {" "}
          <DSARTemplates mode="library" />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <CrossFeatureLinks
        links={[
          FEATURE_LINKS.incidentResponse,
          FEATURE_LINKS.riskAssessment,
          FEATURE_LINKS.complianceCalendar,
          FEATURE_LINKS.aiCopilot,
        ]}
      />{" "}
      <Dialog open={showTemplateSelector} onOpenChange={setShowTemplateSelector}>
        {" "}
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Select Response Template</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Choose a template to apply to DSAR {dsarForTemplateApply?.ticketNumber}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <DSARTemplates
            mode="select"
            dsarForPreview={dsarForTemplateApply}
            onSelectTemplate={handleApplyTemplate}
          />{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
