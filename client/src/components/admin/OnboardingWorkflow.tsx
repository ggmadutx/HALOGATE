import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  FileText,
  Scale,
  Server,
  Database,
  Activity,
  Users,
  DollarSign,
  CheckCircle2,
  Circle,
  Clock,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  Zap,
  Shield,
  FileCheck,
  Send,
  Download,
  ClipboardList,
  Building2,
  Mail,
  Receipt,
  Loader2,
  PartyPopper,
} from "lucide-react";

interface WorkflowStage {
  id: string;
  name: string;
  shortName: string;
  description: string;
  icon: React.ElementType;
  color: string;
  tasks: WorkflowTask[];
  documents: WorkflowDocument[];
}

interface WorkflowTask {
  id: string;
  title: string;
  description: string;
  automatable: boolean;
  required: boolean;
  owner: "admin" | "partner" | "system" | "client";
}

interface WorkflowDocument {
  id: string;
  name: string;
  shortName: string;
  required: boolean;
  description: string;
}

interface ClientWorkflowProgress {
  clientId: string;
  clientName: string;
  currentStage: number;
  stageProgress: StageProgress[];
  startedAt: string;
  estimatedCompletion?: string;
}

interface StageProgress {
  stageId: string;
  status: "pending" | "in_progress" | "completed" | "blocked";
  completedTasks: string[];
  completedDocuments: string[];
  startedAt?: string;
  completedAt?: string;
  notes?: string;
}

const workflowStages: WorkflowStage[] = [
  {
    id: "stage-0-deal",
    name: "Deal Registration",
    shortName: "Deal",
    description: "Partner submits client for approval",
    icon: Building2,
    color: "text-slate-500",
    tasks: [
      {
        id: "deal-1",
        title: "Partner Code Validation",
        description: "Verify partner is active and in good standing",
        automatable: true,
        required: true,
        owner: "system",
      },
      {
        id: "deal-2",
        title: "Client Details Capture",
        description: "Company name, contact, industry, tier selection",
        automatable: false,
        required: true,
        owner: "partner",
      },
      {
        id: "deal-3",
        title: "Submission Review",
        description: "Admin reviews and approves/rejects (1-2 business days)",
        automatable: false,
        required: true,
        owner: "admin",
      },
      {
        id: "deal-4",
        title: "Deal Protection Assignment",
        description: "Apply deal protection period based on partner tier",
        automatable: true,
        required: true,
        owner: "system",
      },
    ],
    documents: [],
  },
  {
    id: "stage-1-legal",
    name: "Legal & Compliance",
    shortName: "Legal",
    description: 'The "Guardrails" - Before a single byte of data is moved',
    icon: Scale,
    color: "text-blue-500",
    tasks: [
      {
        id: "legal-1",
        title: "Contract Execution",
        description: "MSA, SOW, and NDA signed and stored in central repository",
        automatable: false,
        required: true,
        owner: "admin",
      },
      {
        id: "legal-2",
        title: "DPA Alignment",
        description: "Verify regional requirements (e.g., EU data residency)",
        automatable: false,
        required: true,
        owner: "admin",
      },
      {
        id: "legal-3",
        title: "SLA Tier Assignment",
        description: "Tag client in CRM (Platinum/Gold/Silver/Bronze/Free)",
        automatable: true,
        required: true,
        owner: "system",
      },
    ],
    documents: [
      {
        id: "doc-msa",
        name: "Master Services Agreement",
        shortName: "MSA",
        required: true,
        description: "Core partnership terms, liability, IP, pricing, termination",
      },
      {
        id: "doc-sow",
        name: "Statement of Work",
        shortName: "SOW",
        required: true,
        description: "4-phase implementation lifecycle",
      },
      {
        id: "doc-dpa",
        name: "Data Processing Agreement",
        shortName: "DPA",
        required: true,
        description: "GDPR-compliant data processing, sub-processors, SCCs",
      },
      {
        id: "doc-nda",
        name: "Non-Disclosure Agreement",
        shortName: "NDA",
        required: true,
        description: "Mutual confidentiality for 3-year term",
      },
      {
        id: "doc-sla",
        name: "Service Level Agreement",
        shortName: "SLA",
        required: true,
        description: "Uptime commitments, response times, escalation",
      },
    ],
  },
  {
    id: "stage-2-provisioning",
    name: "Technical Provisioning",
    shortName: "Provisioning",
    description: 'The "Sandbox" - Automated setup to prevent human error',
    icon: Server,
    color: "text-purple-500",
    tasks: [
      {
        id: "prov-1",
        title: "Tenant ID Allocation",
        description: "Generate unique tenant_id, initialize database partition",
        automatable: true,
        required: true,
        owner: "system",
      },
      {
        id: "prov-2",
        title: "Encryption Key Generation",
        description: "Create unique KMS key for data-at-rest",
        automatable: true,
        required: true,
        owner: "system",
      },
      {
        id: "prov-3",
        title: "Resource Quotas",
        description: "Apply API Gateway RPS limits per contract tier",
        automatable: true,
        required: true,
        owner: "system",
      },
    ],
    documents: [],
  },
  {
    id: "stage-3-migration",
    name: "Data Migration & Validation",
    shortName: "Migration",
    description: "Ensuring they don't break the system on Day 1",
    icon: Database,
    color: "text-amber-500",
    tasks: [
      {
        id: "mig-1",
        title: "Schema Validation",
        description: "Test import to staging environment",
        automatable: true,
        required: true,
        owner: "system",
      },
      {
        id: "mig-2",
        title: "Regulatory Scan",
        description: "PII detection, prohibited data types check",
        automatable: true,
        required: true,
        owner: "system",
      },
      {
        id: "mig-3",
        title: "Integrity Verification",
        description: "Row counts match source manifest",
        automatable: true,
        required: true,
        owner: "system",
      },
    ],
    documents: [],
  },
  {
    id: "stage-4-monitoring",
    name: "Observability Integration",
    shortName: "Monitoring",
    description: 'The "Monitoring" - Ensuring the team isn\'t blind to the new tenant',
    icon: Activity,
    color: "text-green-500",
    tasks: [
      {
        id: "mon-1",
        title: "Dashboard Update",
        description: "Morning Pulse + Grafana pick up new tenant_id",
        automatable: true,
        required: true,
        owner: "system",
      },
      {
        id: "mon-2",
        title: "Custom Alerts",
        description: "Dedicated P99 latency alerts for SLA clients",
        automatable: true,
        required: false,
        owner: "system",
      },
      {
        id: "mon-3",
        title: "Log Filtering",
        description: "Verify logs tagged with tenant_id for triage",
        automatable: true,
        required: true,
        owner: "system",
      },
    ],
    documents: [],
  },
  {
    id: "stage-5-handover",
    name: "Handover & Training",
    shortName: "Handover",
    description: "Finalizing the human element",
    icon: Users,
    color: "text-teal-500",
    tasks: [
      {
        id: "hand-1",
        title: "Support Documentation",
        description: "1-page Tenant Profile for on-call team",
        automatable: false,
        required: true,
        owner: "admin",
      },
      {
        id: "hand-2",
        title: "Client Welcome Kit",
        description: "Credentials + How to Report a Bug guide",
        automatable: true,
        required: true,
        owner: "system",
      },
      {
        id: "hand-3",
        title: "Primary Contact Invitation",
        description: "Send platform access invitation to client admin",
        automatable: true,
        required: true,
        owner: "system",
      },
    ],
    documents: [],
  },
  {
    id: "stage-6-billing",
    name: "Billing & Invoice",
    shortName: "Invoice",
    description: "Generate first invoice and activate subscription",
    icon: DollarSign,
    color: "text-emerald-500",
    tasks: [
      {
        id: "bill-1",
        title: "Billing Account Creation",
        description: "Auto-created with org profile",
        automatable: true,
        required: true,
        owner: "system",
      },
      {
        id: "bill-2",
        title: "Payment Terms Assignment",
        description: "Net 15/30/45/60 or Due on Receipt",
        automatable: false,
        required: true,
        owner: "admin",
      },
      {
        id: "bill-3",
        title: "Tax Rate Calculation",
        description: "US state SaaS tax or country VAT",
        automatable: true,
        required: true,
        owner: "system",
      },
      {
        id: "bill-4",
        title: "Invoice Generation",
        description: "Generate first subscription invoice",
        automatable: true,
        required: true,
        owner: "system",
      },
      {
        id: "bill-5",
        title: "Invoice Delivery",
        description: "Email PDF to client billing contact",
        automatable: true,
        required: true,
        owner: "system",
      },
      {
        id: "bill-6",
        title: "Partner Commission Record",
        description: "Record commission based on partner tier",
        automatable: true,
        required: true,
        owner: "system",
      },
    ],
    documents: [
      {
        id: "doc-invoice",
        name: "Subscription Invoice",
        shortName: "INV",
        required: true,
        description: "First billing period invoice",
      },
    ],
  },
];

const sampleProgress: ClientWorkflowProgress = {
  clientId: "client-001",
  clientName: "Acme Financial Services",
  currentStage: 2,
  startedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  estimatedCompletion: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
  stageProgress: [
    {
      stageId: "stage-0-deal",
      status: "completed",
      completedTasks: ["deal-1", "deal-2", "deal-3", "deal-4"],
      completedDocuments: [],
      startedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      stageId: "stage-1-legal",
      status: "completed",
      completedTasks: ["legal-1", "legal-2", "legal-3"],
      completedDocuments: ["doc-msa", "doc-sow", "doc-dpa", "doc-nda", "doc-sla"],
      startedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      stageId: "stage-2-provisioning",
      status: "in_progress",
      completedTasks: ["prov-1"],
      completedDocuments: [],
      startedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    { stageId: "stage-3-migration", status: "pending", completedTasks: [], completedDocuments: [] },
    {
      stageId: "stage-4-monitoring",
      status: "pending",
      completedTasks: [],
      completedDocuments: [],
    },
    { stageId: "stage-5-handover", status: "pending", completedTasks: [], completedDocuments: [] },
    { stageId: "stage-6-billing", status: "pending", completedTasks: [], completedDocuments: [] },
  ],
};

interface OnboardingWorkflowProps {
  clientProgress?: ClientWorkflowProgress;
  onTaskComplete?: (stageId: string, taskId: string) => void;
  onDocumentComplete?: (stageId: string, documentId: string) => void;
  viewMode?: "pipeline" | "checklist";
}

export function OnboardingWorkflow({
  clientProgress = sampleProgress,
  onTaskComplete,
  onDocumentComplete,
  viewMode = "pipeline",
}: OnboardingWorkflowProps) {
  const [expandedStage, setExpandedStage] = useState<string | null>("stage-2-provisioning");
  const { toast } = useToast();

  const generateInvoiceMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/admin/billing/generate-onboarding-invoice", {
        method: "POST",
        body: JSON.stringify({
          clientId: clientProgress.clientId,
          clientName: clientProgress.clientName,
        }),
      });
    },
    onSuccess: () => {
      toast({
        title: "Invoice Generated",
        description: "First subscription invoice has been created and queued for delivery.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing"] });
    },
    onError: (error) => {
      toast({
        title: "Invoice Generation Failed",
        description: error.message || "Failed to generate invoice. Please try again.",
        variant: "destructive",
      });
    },
  });

  const isWorkflowComplete = clientProgress.stageProgress.every((s) => s.status === "completed");
  const billingStageComplete =
    clientProgress.stageProgress.find((s) => s.stageId === "stage-6-billing")?.status ===
    "completed";

  const getStageProgress = (stageId: string): StageProgress | undefined => {
    return clientProgress.stageProgress.find((s) => s.stageId === stageId);
  };

  const getStageCompletionPercent = (stage: WorkflowStage): number => {
    const progress = getStageProgress(stage.id);
    if (!progress) return 0;
    const totalItems =
      stage.tasks.filter((t) => t.required).length +
      stage.documents.filter((d) => d.required).length;
    const completedItems =
      progress.completedTasks.filter((t) => stage.tasks.find((st) => st.id === t)?.required)
        .length +
      progress.completedDocuments.filter((d) => stage.documents.find((sd) => sd.id === d)?.required)
        .length;
    return totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
  };

  const getOverallProgress = (): number => {
    const totalStages = workflowStages.length;
    const completedStages = clientProgress.stageProgress.filter(
      (s) => s.status === "completed",
    ).length;
    const currentStageProgress = getStageCompletionPercent(
      workflowStages[clientProgress.currentStage] || workflowStages[0],
    );
    return Math.round(((completedStages + currentStageProgress / 100) / totalStages) * 100);
  };

  const statusColors: Record<string, string> = {
    pending: "bg-muted text-muted-foreground",
    in_progress: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    completed: "bg-green-500/10 text-green-600 dark:text-green-400",
    blocked: "bg-red-500/10 text-red-600 dark:text-red-400",
  };

  const ownerLabels: Record<string, { label: string; color: string }> = {
    admin: { label: "Admin", color: "bg-purple-500/10 text-purple-600 dark:text-purple-400" },
    partner: { label: "Partner", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
    system: { label: "System", color: "bg-green-500/10 text-green-600 dark:text-green-400" },
    client: { label: "Client", color: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle className="flex items-center gap-2" data-testid="text-workflow-client">
                <Building2 className="h-5 w-5 text-primary" />
                {clientProgress.clientName}
                {clientProgress.clientId === "client-001" && (
                  <Badge
                    variant="outline"
                    className="text-xs bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
                  >
                    Sample Data
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>Client Onboarding Workflow Progress</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-2xl font-bold" data-testid="text-overall-progress">
                  {getOverallProgress()}%
                </div>
                <div className="text-xs text-muted-foreground">Overall Progress</div>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-2">
            {workflowStages.map((stage, index) => {
              const progress = getStageProgress(stage.id);
              const isCompleted = progress?.status === "completed";
              const isActive = progress?.status === "in_progress";
              const Icon = stage.icon;

              return (
                <div key={stage.id} className="flex items-center">
                  <div
                    className={`flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer transition-colors ${
                      isCompleted ? "bg-green-500/10" : isActive ? "bg-blue-500/10" : "bg-muted/50"
                    }`}
                    onClick={() => setExpandedStage(expandedStage === stage.id ? null : stage.id)}
                    data-testid={`stage-${stage.id}`}
                  >
                    <div
                      className={`p-1.5 rounded-full ${isCompleted ? "bg-green-500/20" : isActive ? "bg-blue-500/20" : "bg-muted"}`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <Icon
                          className={`h-4 w-4 ${isActive ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground"}`}
                        />
                      )}
                    </div>
                    <div className="hidden sm:block">
                      <div
                        className={`text-xs font-medium ${isCompleted ? "text-green-600 dark:text-green-400" : isActive ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground"}`}
                      >
                        {stage.shortName}
                      </div>
                    </div>
                  </div>
                  {index < workflowStages.length - 1 && (
                    <ChevronRight
                      className={`h-4 w-4 mx-1 flex-shrink-0 ${isCompleted ? "text-green-500" : "text-muted-foreground"}`}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <Progress value={getOverallProgress()} className="h-2" />
        </CardContent>
      </Card>

      <ScrollArea className="h-[calc(100vh-380px)]">
        <div className="space-y-4 pr-4">
          {workflowStages.map((stage) => {
            const progress = getStageProgress(stage.id);
            const isExpanded = expandedStage === stage.id;
            const completionPercent = getStageCompletionPercent(stage);
            const Icon = stage.icon;

            return (
              <Collapsible
                key={stage.id}
                open={isExpanded}
                onOpenChange={() => setExpandedStage(isExpanded ? null : stage.id)}
              >
                <Card className={progress?.status === "in_progress" ? "border-blue-500/50" : ""}>
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover-elevate">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`p-2 rounded-md ${progress?.status === "completed" ? "bg-green-500/10" : progress?.status === "in_progress" ? "bg-blue-500/10" : "bg-muted"}`}
                          >
                            <Icon className={`h-5 w-5 ${stage.color}`} />
                          </div>
                          <div>
                            <CardTitle className="text-base flex items-center gap-2">
                              {stage.name}
                              <Badge
                                variant="outline"
                                className={statusColors[progress?.status || "pending"]}
                              >
                                {progress?.status === "in_progress"
                                  ? "In Progress"
                                  : progress?.status === "completed"
                                    ? "Completed"
                                    : "Pending"}
                              </Badge>
                            </CardTitle>
                            <CardDescription className="text-xs mt-1">
                              {stage.description}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right hidden sm:block">
                            <div className="text-sm font-medium">{completionPercent}%</div>
                            <div className="text-xs text-muted-foreground">
                              {stage.tasks.length} tasks
                            </div>
                          </div>
                          {isExpanded ? (
                            <ChevronDown className="h-5 w-5 text-muted-foreground" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                      <Progress value={completionPercent} className="h-1 mt-3" />
                    </CardHeader>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-sm font-medium flex items-center gap-2 mb-3">
                            <ClipboardList className="h-4 w-4" />
                            Tasks (
                            {
                              stage.tasks.filter((t) => progress?.completedTasks.includes(t.id))
                                .length
                            }
                            /{stage.tasks.length})
                          </h4>
                          <div className="space-y-2">
                            {stage.tasks.map((task) => {
                              const isCompleted = progress?.completedTasks.includes(task.id);
                              const owner = ownerLabels[task.owner];

                              return (
                                <div
                                  key={task.id}
                                  className={`flex items-start gap-3 p-3 rounded-md border ${isCompleted ? "bg-green-500/5 border-green-500/20" : "bg-muted/30"}`}
                                  data-testid={`task-${task.id}`}
                                >
                                  <Checkbox
                                    checked={isCompleted}
                                    onCheckedChange={() => onTaskComplete?.(stage.id, task.id)}
                                    disabled={progress?.status === "pending"}
                                    className="mt-0.5"
                                    data-testid={`checkbox-${task.id}`}
                                  />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span
                                        className={`text-sm font-medium ${isCompleted ? "line-through text-muted-foreground" : ""}`}
                                      >
                                        {task.title}
                                      </span>
                                      {task.required && (
                                        <Badge variant="outline" className="text-[10px] px-1 py-0">
                                          Required
                                        </Badge>
                                      )}
                                      {task.automatable && (
                                        <Badge
                                          variant="outline"
                                          className="text-[10px] px-1 py-0 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                                        >
                                          <Zap className="h-2.5 w-2.5 mr-0.5" />
                                          Auto
                                        </Badge>
                                      )}
                                      <Badge
                                        variant="outline"
                                        className={`text-[10px] px-1 py-0 ${owner.color}`}
                                      >
                                        {owner.label}
                                      </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {task.description}
                                    </p>
                                  </div>
                                  {isCompleted && (
                                    <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {stage.documents.length > 0 && (
                          <>
                            <Separator />
                            <div>
                              <h4 className="text-sm font-medium flex items-center gap-2 mb-3">
                                <FileText className="h-4 w-4" />
                                Documents (
                                {
                                  stage.documents.filter((d) =>
                                    progress?.completedDocuments.includes(d.id),
                                  ).length
                                }
                                /{stage.documents.length})
                              </h4>
                              <div className="grid gap-2 sm:grid-cols-2">
                                {stage.documents.map((doc) => {
                                  const isCompleted = progress?.completedDocuments.includes(doc.id);

                                  return (
                                    <div
                                      key={doc.id}
                                      className={`flex items-center gap-3 p-3 rounded-md border ${isCompleted ? "bg-green-500/5 border-green-500/20" : "bg-muted/30"}`}
                                      data-testid={`doc-${doc.id}`}
                                    >
                                      <Checkbox
                                        checked={isCompleted}
                                        onCheckedChange={() =>
                                          onDocumentComplete?.(stage.id, doc.id)
                                        }
                                        disabled={progress?.status === "pending"}
                                        data-testid={`checkbox-doc-${doc.id}`}
                                      />
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                          <Badge variant="outline" className="text-xs font-mono">
                                            {doc.shortName}
                                          </Badge>
                                          <span
                                            className={`text-sm font-medium truncate ${isCompleted ? "line-through text-muted-foreground" : ""}`}
                                          >
                                            {doc.name}
                                          </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                          {doc.description}
                                        </p>
                                      </div>
                                      {isCompleted ? (
                                        <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                                      ) : (
                                        <FileCheck className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            );
          })}
        </div>
      </ScrollArea>

      {isWorkflowComplete && (
        <Card className="border-green-500/50 bg-green-500/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-green-500/20">
                  <PartyPopper className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-green-600 dark:text-green-400">
                    Onboarding Complete
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    All stages completed. Client is now fully onboarded and operational.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => generateInvoiceMutation.mutate()}
                  disabled={generateInvoiceMutation.isPending || billingStageComplete}
                  data-testid="button-generate-invoice"
                >
                  {generateInvoiceMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : billingStageComplete ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Invoice Generated
                    </>
                  ) : (
                    <>
                      <Receipt className="h-4 w-4 mr-2" />
                      Generate First Invoice
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function WorkflowChecklist() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-primary" />
          Master Onboarding Checklist
        </CardTitle>
        <CardDescription>Complete reference for all stages, tasks, and documents</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[calc(100vh-280px)]">
          <div className="space-y-6 pr-4">
            {workflowStages.map((stage, stageIndex) => {
              const Icon = stage.icon;
              return (
                <div key={stage.id} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted text-sm font-bold">
                      {stageIndex}
                    </div>
                    <div className={`p-2 rounded-md bg-muted`}>
                      <Icon className={`h-5 w-5 ${stage.color}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold">{stage.name}</h3>
                      <p className="text-xs text-muted-foreground">{stage.description}</p>
                    </div>
                  </div>

                  <div className="ml-11 space-y-2">
                    {stage.tasks.map((task, taskIndex) => (
                      <div key={task.id} className="flex items-start gap-2 text-sm">
                        <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                          <Circle className="h-2 w-2 text-muted-foreground" />
                        </div>
                        <div className="flex-1">
                          <span className="font-medium">{task.title}</span>
                          {task.required && <span className="text-red-500 ml-1">*</span>}
                          {task.automatable && (
                            <Badge variant="outline" className="ml-2 text-[10px] px-1 py-0">
                              <Zap className="h-2 w-2" />
                            </Badge>
                          )}
                          <span className="text-muted-foreground ml-2">({task.owner})</span>
                        </div>
                      </div>
                    ))}

                    {stage.documents.length > 0 && (
                      <div className="mt-2 pt-2 border-t">
                        <div className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1">
                          <FileText className="h-3 w-3" /> Documents Required:
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {stage.documents.map((doc) => (
                            <Badge key={doc.id} variant="outline" className="text-xs">
                              {doc.shortName}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {stageIndex < workflowStages.length - 1 && <Separator className="mt-4" />}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export { workflowStages };
export type {
  WorkflowStage,
  WorkflowTask,
  WorkflowDocument,
  ClientWorkflowProgress,
  StageProgress,
};
