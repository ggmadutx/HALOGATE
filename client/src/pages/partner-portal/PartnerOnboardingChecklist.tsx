import { useState, useCallback, useMemo } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ResellerClientSubmission } from "@shared/schema";
import {
  CheckCircle2,
  Building2,
  Shield,
  AlertTriangle,
  FileCheck,
  Clock,
  Download,
  Save,
  Lightbulb,
  Users,
  Settings,
  FileText,
  Bell,
  BarChart3,
  ClipboardCheck,
  Loader2,
} from "lucide-react";

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

interface Phase {
  id: string;
  title: string;
  timeline: string;
  icon: typeof Building2;
  items: ChecklistItem[];
}

interface OnboardingProgressItem {
  id: string;
  clientId: string;
  stepId: string;
  phase: string;
  stepTitle: string;
  isCompleted: boolean;
  completedAt?: string;
  notes?: string;
}

const initialPhases: Phase[] = [
  {
    id: "phase-1",
    title: "Governance Program Infrastructure",
    timeline: "Day 1",
    icon: Building2,
    items: [
      {
        id: "p1-entity-scope",
        title: "Define Entity Scope",
        description: "Input client's legal and on-chain entities, map corporate",
        completed: false,
      },
      {
        id: "p1-risk-profile",
        title: "Risk Profile Configuration",
        description: "Select regulatory framework (MiCA, SOC2, GDPR, Custom DeFi",
        completed: false,
      },
      {
        id: "p1-policy-upload",
        title: "Policy Upload",
        description: "Upload client's existing policies (Key Management, Treasury Policy)",
        completed: false,
      },
    ],
  },
  {
    id: "phase-2",
    title: "Continuous Monitoring Setup",
    timeline: "Day 1-2",
    icon: Bell,
    items: [
      {
        id: "p2-address-whitelist",
        title: "Address Whitelisting",
        description: 'Tag "known" internal addresses, platform flags unknown/blacklisted addresses',
        completed: false,
      },
      {
        id: "p2-threshold-calibration",
        title: "Threshold Calibration",
        description: "Set alerts for large value transfers (>$50k), contract",
        completed: false,
      },
      {
        id: "p2-alert-routing",
        title: "Alert Routing",
        description: "Configure real-time alerts to reseller's Slack/Telegram/Email first",
        completed: false,
      },
    ],
  },
  {
    id: "phase-3",
    title: "Pre-Audit Prep",
    timeline: "Day 3-5",
    icon: FileCheck,
    items: [
      {
        id: "p3-gap-analysis",
        title: "Gap Analysis",
        description: 'Run "First-Pass" audit report to identify missing documentation',
        completed: false,
      },
      {
        id: "p3-evidence-mapping",
        title: "Evidence Mapping",
        description:
          'Assign transactions to "Evidence Buckets" (Proof of Solvency, Multi-sig Approval)',
        completed: false,
      },
      {
        id: "p3-remediation-tracking",
        title: "Remediation Tracking",
        description: "Use task manager to assign remediation steps to",
        completed: false,
      },
    ],
  },
  {
    id: "phase-4",
    title: "Maintenance & Recurring Reporting",
    timeline: "Monthly",
    icon: BarChart3,
    items: [
      {
        id: "p4-health-check",
        title: "Health Check",
        description: 'Conduct monthly review of "Governance Scorecard"',
        completed: false,
      },
      {
        id: "p4-audit-export",
        title: "Audit-Ready Export",
        description: 'Generate monthly "System of Record" PDF with cryptographic hash',
        completed: false,
      },
      {
        id: "p4-capacity-review",
        title: "Capacity Review",
        description: "Check User Dashboard for 100-user cap compliance",
        completed: false,
      },
    ],
  },
];

function getPhaseIcon(phaseId: string) {
  switch (phaseId) {
    case "phase-1":
      return Building2;
    case "phase-2":
      return Bell;
    case "phase-3":
      return FileCheck;
    case "phase-4":
      return BarChart3;
    default:
      return ClipboardCheck;
  }
}

export default function PartnerOnboardingChecklist({
  clients,
  clientsLoading: isLoadingClients,
  clientsError,
}: {
  clients: ResellerClientSubmission[];
  clientsLoading: boolean;
  clientsError: boolean;
}) {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [expandedPhases, setExpandedPhases] = useState<string[]>(["phase-1"]);

  const {
    data: onboardingProgress = [],
    isLoading: isLoadingProgress,
    isError: isProgressError,
    error: progressError,
  } = useQuery<OnboardingProgressItem[]>({
    queryKey: ["/api/reseller/clients", selectedClient, "onboarding"],
    enabled: !!selectedClient,
  });

  const progressMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    onboardingProgress.forEach((item) => {
      map[item.stepId] = item.isCompleted;
    });
    return map;
  }, [onboardingProgress]);

  const toggleMutation = useMutation({
    mutationFn: async ({
      phaseId,
      stepId,
      stepTitle,
      isCompleted,
    }: {
      phaseId: string;
      stepId: string;
      stepTitle: string;
      isCompleted: boolean;
    }) => {
      const response = await apiRequest(
        "PUT",
        `/api/reseller/clients/${selectedClient}/onboarding`,
        {
          phaseId,
          stepId,
          stepTitle,
          isCompleted,
        },
      );
      return response.json();
    },
    onMutate: async ({ stepId, isCompleted }) => {
      await queryClient.cancelQueries({
        queryKey: ["/api/reseller/clients", selectedClient, "onboarding"],
      });

      const previousProgress = queryClient.getQueryData<OnboardingProgressItem[]>([
        "/api/reseller/clients",
        selectedClient,
        "onboarding",
      ]);

      queryClient.setQueryData<OnboardingProgressItem[]>(
        ["/api/reseller/clients", selectedClient, "onboarding"],
        (old = []) => {
          const existingIndex = old.findIndex((item) => item.stepId === stepId);
          if (existingIndex >= 0) {
            const updated = [...old];
            updated[existingIndex] = { ...updated[existingIndex], isCompleted };
            return updated;
          }
          return [
            ...old,
            {
              id: `temp-${stepId}`,
              clientId: selectedClient,
              stepId,
              phase: "",
              stepTitle: "",
              isCompleted,
            },
          ];
        },
      );

      return { previousProgress };
    },
    onError: (error, _variables, context) => {
      if (context?.previousProgress) {
        queryClient.setQueryData(
          ["/api/reseller/clients", selectedClient, "onboarding"],
          context.previousProgress,
        );
      }
      toast({
        title: "Failed to update progress",
        description:
          error instanceof Error ? error.message : "An error occurred while saving your progress.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/reseller/clients", selectedClient, "onboarding"],
      });
    },
  });

  const getItemProgress = useCallback(
    (itemId: string): boolean => {
      return progressMap[itemId] ?? false;
    },
    [progressMap],
  );

  const toggleItem = useCallback(
    (phaseId: string, item: ChecklistItem) => {
      if (!selectedClient) {
        toast({
          title: "No Client Selected",
          description: "Please select a client before checking items.",
          variant: "destructive",
        });
        return;
      }

      const currentState = getItemProgress(item.id);
      toggleMutation.mutate({
        phaseId,
        stepId: item.id,
        stepTitle: item.title,
        isCompleted: !currentState,
      });
    },
    [selectedClient, toast, getItemProgress, toggleMutation],
  );

  const getPhaseProgress = useCallback(
    (phase: Phase): number => {
      if (!selectedClient) return 0;
      const completedItems = phase.items.filter((item) => getItemProgress(item.id)).length;
      return Math.round((completedItems / phase.items.length) * 100);
    },
    [selectedClient, getItemProgress],
  );

  const getOverallProgress = useCallback((): number => {
    if (!selectedClient) return 0;
    const allItems = initialPhases.flatMap((phase) => phase.items);
    const completedItems = allItems.filter((item) => getItemProgress(item.id)).length;
    return Math.round((completedItems / allItems.length) * 100);
  }, [selectedClient, getItemProgress]);

  const handleSaveProgress = () => {
    if (!selectedClient) {
      toast({
        title: "No Client Selected",
        description: "Please select a client to save progress.",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Progress Saved",
      description: `Onboarding progress for ${clients.find((c) => c.id === selectedClient)?.clientCompanyName} is automatically synced`,
    });
  };

  const handleExportPDF = () => {
    if (!selectedClient) {
      toast({
        title: "No Client Selected",
        description: "Please select a client to export checklist.",
        variant: "destructive",
      });
      return;
    }

    const clientName =
      clients.find((c) => c.id === selectedClient)?.clientCompanyName || "Unknown Client";
    const exportDate = new Date().toISOString().split("T")[0];
    const overallProg = getOverallProgress();

    const htmlContent = `<!DOCTYPE html>
<html>
<head> <title>Onboarding Checklist - ${clientName}</title> <style> body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
 h1 { color: #1a1a2e; border-bottom: 2px solid #4361ee; padding-bottom: 10px; }
 h2 { color: #4361ee; margin-top: 30px; }
 .meta { color: #666; margin-bottom: 30px; }
 .phase { margin-bottom: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px; }
 .phase-title { font-weight: bold; font-size: 16px; margin-bottom: 15px; }
 .item { margin: 10px 0; padding: 10px; background: white; border-radius: 4px; }
 .item-title { font-weight: 500; }
 .item-desc { color: #666; font-size: 14px; margin-top: 4px; }
 .completed { color: #22c55e; }
 .pending { color: #f59e0b; }
 .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; color: #888; font-size: 12px; }
 </style>
</head>
<body> <h1>Technical Onboarding Checklist</h1> <div class="meta"> <p><strong>Client:</strong> ${clientName}</p> <p><strong>Export Date:</strong> ${exportDate}</p> <p><strong>Overall Progress:</strong> ${overallProg}%</p> </div> ${initialPhases
      .map((phase) => {
        const phaseProgress = getPhaseProgress(phase);
        return `
 <div class="phase"> <div class="phase-title">${phase.title} (${phase.timeline}) - <span class="${phaseProgress === 100 ? "completed" : "pending"}">${phaseProgress}% Complete</span></div> ${phase.items
   .map((item) => {
     const isCompleted = getItemProgress(item.id);
     return `
 <div class="item"> <div class="item-title"><span class="${isCompleted ? "completed" : "pending"}">${isCompleted ? "[Completed]" : "[Pending]"}</span> ${item.title}</div> <div class="item-desc">${item.description}</div> </div>`;
   })
   .join("")}
 </div>`;
      })
      .join("")}
 <div class="footer"> <p>Generated by Halogate Partner Portal</p> <p>This document can be printed to PDF using your browser's print function (Ctrl+P / Cmd+P)</p> </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `onboarding-checklist-${selectedClient}-${exportDate}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Checklist Exported",
      description: "Your onboarding checklist has been downloaded",
    });
  };

  const overallProgress = getOverallProgress();

  if (clientsError) {
    return (
      <div className="space-y-6">
        {" "}
        <Alert variant="destructive" data-testid="alert-clients-error">
          {" "}
          <AlertTriangle className="h-4 w-4" /> <AlertTitle>Error Loading Clients</AlertTitle>{" "}
          <AlertDescription>
            Failed to load client list. Please try again later.
          </AlertDescription>{" "}
        </Alert>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
            {" "}
            Client Technical Onboarding
          </h1>{" "}
          <p className="text-muted-foreground" data-testid="text-page-subtitle">
            Step-by-step workflow for setting up managed GRC
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <Button
            variant="outline"
            onClick={handleSaveProgress}
            disabled={toggleMutation.isPending}
            data-testid="button-save-progress"
          >
            {" "}
            {toggleMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Progress
          </Button>{" "}
          <Button variant="outline" onClick={handleExportPDF} data-testid="button-export-pdf">
            {" "}
            <Download className="h-4 w-4 mr-2" /> Export PDF
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-4">
          {" "}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                {" "}
                <Users className="h-5 w-5 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <CardTitle className="text-base">Select Client</CardTitle>{" "}
                <CardDescription>Choose the client being onboarded</CardDescription>{" "}
              </div>{" "}
            </div>{" "}
            {isLoadingClients ? (
              <Skeleton className="w-full sm:w-[280px] h-10" />
            ) : (
              <Select value={selectedClient} onValueChange={setSelectedClient}>
                {" "}
                <SelectTrigger className="w-full sm:w-[280px]" data-testid="select-client">
                  {" "}
                  <SelectValue placeholder="Select a client..." />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {clients.length === 0 ? (
                    <SelectItem value="no-clients" disabled>
                      {" "}
                      No clients available
                    </SelectItem>
                  ) : (
                    clients.map((client) => (
                      <SelectItem
                        key={client.id}
                        value={client.id}
                        data-testid={`select-client-${client.id}`}
                      >
                        {" "}
                        {client.clientCompanyName}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>{" "}
              </Select>
            )}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="space-y-2">
            {" "}
            <div className="flex items-center justify-between text-sm">
              {" "}
              <span className="text-muted-foreground">Overall Progress</span>{" "}
              <span className="font-medium" data-testid="text-overall-progress">
                {" "}
                {isLoadingProgress && selectedClient ? (
                  <Loader2 className="h-4 w-4 animate-spin inline" />
                ) : (
                  `${overallProgress}% Complete`
                )}
              </span>{" "}
            </div>{" "}
            <Progress value={overallProgress} className="h-2" data-testid="progress-overall" />{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {progressError && selectedClient && (
        <Alert variant="destructive">
          {" "}
          <AlertTriangle className="h-4 w-4" /> <AlertTitle>Error Loading Progress</AlertTitle>{" "}
          <AlertDescription>
            {" "}
            {progressError instanceof Error
              ? progressError.message
              : "Failed to load onboarding progress."}
          </AlertDescription>{" "}
        </Alert>
      )}
      <Accordion
        type="multiple"
        value={expandedPhases}
        onValueChange={setExpandedPhases}
        className="space-y-4"
      >
        {" "}
        {initialPhases.map((phase) => {
          const PhaseIcon = getPhaseIcon(phase.id);
          const phaseProgress = getPhaseProgress(phase);
          const isComplete = phaseProgress === 100;

          return (
            <AccordionItem
              key={phase.id}
              value={phase.id}
              className="border rounded-lg overflow-hidden"
            >
              {" "}
              <AccordionTrigger
                className="px-4 py-4 hover:no-underline hover:bg-muted/50"
                data-testid={`accordion-${phase.id}`}
              >
                {" "}
                <div className="flex items-center gap-4 flex-1">
                  {" "}
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      isComplete
                        ? "bg-green-500/10 text-green-600 dark:text-green-400"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {" "}
                    {isComplete ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <PhaseIcon className="h-5 w-5" />
                    )}
                  </div>{" "}
                  <div className="flex-1 text-left">
                    {" "}
                    <div className="flex items-center gap-2 flex-wrap">
                      {" "}
                      <span className="font-semibold">{phase.title}</span>{" "}
                      <Badge variant="outline" className="text-xs">
                        {" "}
                        <Clock className="h-3 w-3 mr-1" /> {phase.timeline}
                      </Badge>{" "}
                      {isComplete && (
                        <Badge className="bg-green-500/10 text-green-600 dark:text-green-400 text-xs">
                          {" "}
                          Complete
                        </Badge>
                      )}
                    </div>{" "}
                    <div className="flex items-center gap-2 mt-1">
                      {" "}
                      <Progress value={phaseProgress} className="h-1.5 w-24" />{" "}
                      <span className="text-xs text-muted-foreground"> {phaseProgress}%</span>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </AccordionTrigger>{" "}
              <AccordionContent className="px-4 pb-4">
                {" "}
                <div className="space-y-3 pt-2">
                  {" "}
                  {isLoadingProgress && selectedClient
                    ? Array.from({ length: phase.items.length }).map((_, idx) => (
                        <Skeleton key={idx} className="h-20 w-full" />
                      ))
                    : phase.items.map((item) => {
                        const isChecked = selectedClient ? getItemProgress(item.id) : false;
                        const isToggling =
                          toggleMutation.isPending && toggleMutation.variables?.stepId === item.id;

                        return (
                          <div
                            key={item.id}
                            className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                              isChecked
                                ? "bg-green-500/5 border-green-500/20"
                                : "bg-muted/30 hover:bg-muted/50"
                            }`}
                          >
                            {" "}
                            <div className="relative mt-0.5">
                              {" "}
                              {isToggling ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Checkbox
                                  id={item.id}
                                  checked={isChecked}
                                  onCheckedChange={() => toggleItem(phase.id, item)}
                                  disabled={!selectedClient || toggleMutation.isPending}
                                  data-testid={`checkbox-${item.id}`}
                                />
                              )}
                            </div>{" "}
                            <label htmlFor={item.id} className="flex-1 cursor-pointer">
                              {" "}
                              <div
                                className={`font-medium text-sm ${
                                  isChecked ? "line-through text-muted-foreground" : ""
                                }`}
                              >
                                {" "}
                                {item.title}
                              </div>{" "}
                              <div className="text-sm text-muted-foreground mt-0.5">
                                {" "}
                                {item.description}
                              </div>{" "}
                            </label>{" "}
                            {isChecked && (
                              <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400 shrink-0" />
                            )}
                          </div>
                        );
                      })}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>
          );
        })}
      </Accordion>{" "}
      <Alert className="border-primary/20 bg-primary/5">
        {" "}
        <Lightbulb className="h-4 w-4 text-primary" />{" "}
        <AlertTitle className="text-primary">Pro Tip: Reseller Margin Script</AlertTitle>{" "}
        <AlertDescription className="text-muted-foreground">
          {" "}
          When handing over the monthly report, say: "Our continuous monitoring system flagged three
          minor treasury deviations this month, which we remediated within 2 hours. Here is the
          cryptographically verified evidence log for your next audit."
        </AlertDescription>{" "}
      </Alert>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-base flex items-center gap-2">
            {" "}
            <Settings className="h-4 w-4" /> Quick Actions
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {" "}
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate("/lifecycle/onboarding")}
              data-testid="button-quick-entity-setup"
            >
              {" "}
              <Building2 className="h-4 w-4 mr-2" /> Entity Setup
            </Button>{" "}
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate("/assessment-hub?tab=risk")}
              data-testid="button-quick-risk-config"
            >
              {" "}
              <Shield className="h-4 w-4 mr-2" /> Risk Config
            </Button>{" "}
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate("/settings")}
              data-testid="button-quick-alert-rules"
            >
              {" "}
              <AlertTriangle className="h-4 w-4 mr-2" /> Alert Rules
            </Button>{" "}
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate("/compliance-gap-assessment")}
              data-testid="button-quick-gap-report"
            >
              {" "}
              <FileText className="h-4 w-4 mr-2" /> Gap Report
            </Button>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
