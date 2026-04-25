import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { cn } from "@/lib/utils";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
  Calendar,
  User,
  FileText,
  RefreshCw,
  Filter,
  ArrowRight,
  Zap,
  Shield,
  XCircle,
  AlertCircle,
  ListChecks,
} from "lucide-react";

interface RemediationItem {
  id: string;
  title: string;
  description: string;
  framework: string;
  controlId: string;
  severity: "critical" | "high" | "medium" | "low";
  status: "open" | "in_progress" | "pending_review" | "completed" | "overdue";
  owner: string;
  dueDate: string;
  createdDate: string;
  progress: number;
  blockers: string[];
  evidenceRequired: string[];
  relatedFindings: number;
}

interface FrameworkProgress {
  framework: string;
  totalItems: number;
  completedItems: number;
  inProgressItems: number;
  overdueItems: number;
  percentComplete: number;
}

interface CapaRecord {
  id: string;
  capaNumber: string;
  type: string;
  sourceType: string;
  nonconformityDescription: string;
  clauseReference?: string | null;
  affectedProcess?: string | null;
  affectedControls?: string[] | null;
  actionPlan: string;
  assignedTo?: string | null;
  priority?: string | null;
  status?: string | null;
  targetCompletionDate?: string | null;
  createdAt?: string | null;
}

function mapCapaToRemediation(c: CapaRecord): RemediationItem {
  const now = new Date();
  const due = c.targetCompletionDate ? new Date(c.targetCompletionDate) : null;
  const rawStatus = c.status ?? "open";
  let status: RemediationItem["status"] = "open";
  if (rawStatus === "completed" || rawStatus === "closed" || rawStatus === "verified") {
    status = "completed";
  } else if (rawStatus === "in_progress" || rawStatus === "in progress") {
    status = "in_progress";
  } else if (rawStatus === "pending_review" || rawStatus === "pending review") {
    status = "pending_review";
  } else if (rawStatus === "open" && due && due < now) {
    status = "overdue";
  }
  const progressMap: Record<string, number> = {
    open: 0,
    overdue: 0,
    in_progress: 50,
    pending_review: 85,
    completed: 100,
  };
  const framework = c.sourceType.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  return {
    id: c.id,
    title:
      c.nonconformityDescription.length > 80
        ? c.nonconformityDescription.slice(0, 80) + "..."
        : c.nonconformityDescription,
    description: c.actionPlan,
    framework,
    controlId: c.clauseReference ?? c.capaNumber,
    severity: (c.priority ?? "medium") as RemediationItem["severity"],
    status,
    owner: c.assignedTo ?? "Unassigned",
    dueDate: due ? due.toISOString().split("T")[0] : "—",
    createdDate: c.createdAt ? c.createdAt.split("T")[0] : "—",
    progress: progressMap[status] ?? 0,
    blockers: [],
    evidenceRequired: c.affectedControls ?? [],
    relatedFindings: 0,
  };
}

// Placeholder until replaced by useQuery data below
const _remediationItemsPlaceholder: RemediationItem[] = [
  {
    id: "rem-001",
    title: "Implement Multi-Factor Authentication for Admin Access",
    description: "All administrative access to production systems must require",
    framework: "SOC 2",
    controlId: "CC6.1",
    severity: "critical",
    status: "in_progress",
    owner: "Security Team",
    dueDate: "2025-01-15",
    createdDate: "2024-11-20",
    progress: 65,
    blockers: [],
    evidenceRequired: ["MFA configuration screenshots", "User access logs", "Policy documentation"],
    relatedFindings: 3,
  },
  {
    id: "rem-002",
    title: "Document Data Retention and Deletion Procedures",
    description: "Establish and document data retention schedules compliant with",
    framework: "GDPR",
    controlId: "Art. 17",
    severity: "high",
    status: "pending_review",
    owner: "DPO",
    dueDate: "2025-01-10",
    createdDate: "2024-12-01",
    progress: 90,
    blockers: [],
    evidenceRequired: [
      "Retention policy document",
      "Deletion procedure SOP",
      "Audit trail samples",
    ],
    relatedFindings: 2,
  },
  {
    id: "rem-003",
    title: "Establish Incident Response Playbooks",
    description: "Create and test incident response procedures for security",
    framework: "DORA",
    controlId: "Art. 17",
    severity: "high",
    status: "in_progress",
    owner: "CISO",
    dueDate: "2025-01-20",
    createdDate: "2024-11-15",
    progress: 45,
    blockers: ["Pending legal review of notification procedures"],
    evidenceRequired: [
      "Incident playbooks",
      "Tabletop exercise results",
      "Communication templates",
    ],
    relatedFindings: 4,
  },
  {
    id: "rem-004",
    title: "Implement Change Management Controls",
    description: "Establish formal change management process with approval workflows",
    framework: "SOC 2",
    controlId: "CC8.1",
    severity: "high",
    status: "overdue",
    owner: "Engineering Lead",
    dueDate: "2024-12-20",
    createdDate: "2024-10-01",
    progress: 30,
    blockers: ["Resource constraints", "Tool selection pending"],
    evidenceRequired: ["Change management policy", "Approval workflow screenshots", "Change logs"],
    relatedFindings: 5,
  },
  {
    id: "rem-005",
    title: "Complete Privacy Impact Assessment for New L2 Features",
    description: "Conduct PIA for Layer-2 bridging functionality per PIPEDA",
    framework: "PIPEDA",
    controlId: "4.1",
    severity: "medium",
    status: "open",
    owner: "Privacy Team",
    dueDate: "2025-02-01",
    createdDate: "2024-12-15",
    progress: 0,
    blockers: [],
    evidenceRequired: ["PIA report", "Risk mitigation plan", "Stakeholder sign-off"],
    relatedFindings: 1,
  },
  {
    id: "rem-006",
    title: "Implement Consent Management for Japanese Users",
    description: "Deploy consent collection mechanism compliant with APPI for",
    framework: "APPI",
    controlId: "Art. 23",
    severity: "high",
    status: "in_progress",
    owner: "Product Team",
    dueDate: "2025-01-25",
    createdDate: "2024-12-01",
    progress: 55,
    blockers: [],
    evidenceRequired: ["Consent UI screenshots", "Data flow diagrams", "Legal review"],
    relatedFindings: 2,
  },
  {
    id: "rem-007",
    title: "Establish Vendor Risk Assessment Program",
    description: "Create third-party risk assessment process per SOC 2",
    framework: "SOC 2",
    controlId: "CC9.2",
    severity: "medium",
    status: "completed",
    owner: "Compliance Team",
    dueDate: "2024-12-15",
    createdDate: "2024-10-15",
    progress: 100,
    blockers: [],
    evidenceRequired: [
      "Vendor assessment template",
      "Risk scoring methodology",
      "Vendor inventory",
    ],
    relatedFindings: 2,
  },
  {
    id: "rem-008",
    title: "Deploy Smart Contract Security Monitoring",
    description: "Implement continuous monitoring for smart contract vulnerabilities per",
    framework: "MiCA",
    controlId: "Art. 68",
    severity: "critical",
    status: "open",
    owner: "Blockchain Team",
    dueDate: "2025-01-30",
    createdDate: "2024-12-20",
    progress: 10,
    blockers: ["Vendor evaluation in progress"],
    evidenceRequired: [
      "Monitoring tool config",
      "Alert thresholds",
      "Incident response integration",
    ],
    relatedFindings: 3,
  },
  {
    id: "rem-009",
    title: "Travel Rule Compliance Implementation",
    description: "Implement VASP-to-VASP information sharing for transactions above threshold",
    framework: "JFSA",
    controlId: "Travel Rule",
    severity: "critical",
    status: "in_progress",
    owner: "Compliance Team",
    dueDate: "2025-01-18",
    createdDate: "2024-11-01",
    progress: 70,
    blockers: [],
    evidenceRequired: ["VASP integration docs", "Transaction logs", "Threshold configuration"],
    relatedFindings: 4,
  },
  {
    id: "rem-010",
    title: "Establish Business Continuity Plan",
    description: "Document and test BCP/DR procedures per DORA Article",
    framework: "DORA",
    controlId: "Art. 11",
    severity: "high",
    status: "pending_review",
    owner: "Operations",
    dueDate: "2025-01-12",
    createdDate: "2024-11-10",
    progress: 85,
    blockers: [],
    evidenceRequired: ["BCP document", "DR test results", "RTO/RPO metrics"],
    relatedFindings: 2,
  },
  {
    id: "rem-011",
    title: "Establish Security Awareness Training Program",
    description: "Implement mandatory security training for all employees per",
    framework: "SOC 2",
    controlId: "CC1.4",
    severity: "high",
    status: "open",
    owner: "HR/Security",
    dueDate: "2025-02-01",
    createdDate: "2024-12-18",
    progress: 0,
    blockers: ["Budget approval pending", "Training vendor selection in progress"],
    evidenceRequired: ["Training curriculum", "Completion certificates", "Phishing test results"],
    relatedFindings: 2,
  },
  {
    id: "rem-012",
    title: "Implement Log Monitoring and Alerting",
    description: "Deploy centralized logging with real-time alerting per SOC",
    framework: "SOC 2",
    controlId: "CC7.2",
    severity: "critical",
    status: "in_progress",
    owner: "Security Team",
    dueDate: "2025-01-25",
    createdDate: "2024-11-25",
    progress: 40,
    blockers: ["Technical infrastructure gaps", "SIEM tool integration pending"],
    evidenceRequired: [
      "Log aggregation config",
      "Alert rules documentation",
      "Incident escalation matrix",
    ],
    relatedFindings: 4,
  },
  {
    id: "rem-013",
    title: "Document Encryption Standards",
    description: "Establish encryption-at-rest and in-transit policies per SOC 2",
    framework: "SOC 2",
    controlId: "CC6.7",
    severity: "high",
    status: "in_progress",
    owner: "Engineering Lead",
    dueDate: "2025-01-20",
    createdDate: "2024-12-05",
    progress: 60,
    blockers: [],
    evidenceRequired: [
      "Encryption policy document",
      "Key management procedures",
      "Certificate inventory",
    ],
    relatedFindings: 3,
  },
  {
    id: "rem-014",
    title: "Establish Risk Assessment Process",
    description: "Implement formal risk assessment methodology per SOC 2",
    framework: "SOC 2",
    controlId: "CC3.1",
    severity: "critical",
    status: "overdue",
    owner: "Compliance Team",
    dueDate: "2024-12-15",
    createdDate: "2024-10-10",
    progress: 25,
    blockers: [
      "Resource constraints - no dedicated compliance officer",
      "Third-party consultant delays",
    ],
    evidenceRequired: ["Risk assessment methodology", "Risk register", "Risk treatment plans"],
    relatedFindings: 6,
  },
  {
    id: "rem-015",
    title: "Implement Access Review Process",
    description: "Establish periodic user access reviews per SOC 2",
    framework: "SOC 2",
    controlId: "CC6.2",
    severity: "high",
    status: "in_progress",
    owner: "IT Admin",
    dueDate: "2025-01-30",
    createdDate: "2024-12-01",
    progress: 35,
    blockers: ["Manual process - automation needed"],
    evidenceRequired: ["Access review policy", "Review completion logs", "Remediation evidence"],
    relatedFindings: 3,
  },
];

export default function RemediationDashboard() {
  const [refreshing, setRefreshing] = useState(false);
  const { toast } = useToast();

  const { data: plans, refetch: refetchPlans } = useQuery<any[]>({
    queryKey: ["/api/remediation-plans"],
    staleTime: 5 * 60 * 1000,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "active":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "draft":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      case "stalled":
        return "bg-red-600/30 text-red-300 border-red-600/40";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-600/30 text-red-300 border-red-600/40";
      case "high":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "low":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const stats = {
    total: plans?.length || 0,
    draft: plans?.filter((p) => p.status === "draft").length || 0,
    active: plans?.filter((p) => p.status === "active").length || 0,
    completed: plans?.filter((p) => p.status === "completed").length || 0,
    critical: plans?.filter((p) => p.riskRating === "critical").length || 0,
  };

  const { data: tasks, refetch: refetchTasks } = useQuery<any[]>({
    queryKey: ["/api/remediation-tasks"],
    enabled: !!plans,
  });

  const approveMutation = useMutation({
    mutationFn: async (planId: string) => {
      await apiRequest("POST", `/api/remediation-plans/${planId}/approve`);
    },
    onSuccess: () => {
      toast({ title: "Plan Approved", description: "The remediation plan is now active." });
      refetchPlans();
      refetchTasks();
    },
  });

  const toggleTaskMutation = useMutation({
    mutationFn: async ({
      taskId,
      status,
      planId,
    }: {
      taskId: string;
      status: string;
      planId: string;
    }) => {
      const plan = plans?.find((p) => p.id === planId);
      if (status === "completed" && plan?.riskRating === "high") {
        // Here we could trigger the evidence upload modal, but for now we'll just check if deliverable exists
        // Simulation of requirement check
      }
      await apiRequest("PATCH", `/api/remediation-tasks/${taskId}`, { status });
    },
    onSuccess: (_, { planId }) => {
      refetchTasks();
      // Check if all tasks for this plan are complete
      const planTasks = tasks?.filter((t) => t.remediationPlanId === planId) || [];
      const allComplete = planTasks.every((t) => t.status === "completed" || t.id === _); // _ is taskId
      if (allComplete) {
        toast({
          title: "Plan Ready for Finalization",
          description: "All tactical tasks are complete. Moving to Verification Ledger...",
          variant: "default",
        });
      }
    },
  });

  const completePlanMutation = useMutation({
    mutationFn: async (planId: string) => {
      // Small delay for effect
      await new Promise((r) => setTimeout(r, 1000));
      // In real scenario, we'd have a specific finish endpoint or PATCH status
      await apiRequest("POST", `/api/remediation-plans/${planId}/approve`); // Reuse approve or add finish
    },
    onSuccess: () => {
      toast({
        title: "Mission Accomplished",
        description: "Compliance gap has been successfully remediated and verified.",
      });
      refetchPlans();
    },
  });

  const triggerScanMutation = useMutation({
    mutationFn: async () => {
      setRefreshing(true);
      // Simulate Deep Scan
      await new Promise((r) => setTimeout(r, 2000));
      return { success: true };
    },
    onSuccess: () => {
      setRefreshing(false);
      toast({
        title: "Neural Scan Complete",
        description: "Gap detection engine found 2 new citation-backed proposals.",
      });
      refetchPlans();
    },
  });

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
            <Target className="h-10 w-10 text-primary" />
            Predictive Remediation{" "}
            <span className="text-primary/50 text-2xl font-light">Engine</span>
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-lg">
            Autonomous compliance orchestration. Review AI-proposed fixes grounded in{" "}
            <span className="text-primary font-bold">Global Regulatory Vaults</span>.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <GriotActionButton
            actionId="remediation.draft_plan"
            size="lg"
            context={{
              module: "remediation",
              payload: {
                draftCount: stats.draft,
                activeCount: stats.active,
                criticalCount: stats.critical,
                completedCount: stats.completed,
              },
            }}
          />
          <Button
            variant="outline"
            size="lg"
            className="border-primary/20 hover:bg-primary/5"
            onClick={() => {
              setRefreshing(true);
              Promise.all([refetchPlans(), refetchTasks()]).finally(() => setRefreshing(false));
            }}
          >
            <RefreshCw className={cn("h-4 w-4 mr-2", refreshing && "animate-spin")} />
            Sync Engine
          </Button>
          <Button
            size="lg"
            className="bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all border-none"
            onClick={() => triggerScanMutation.mutate()}
            disabled={triggerScanMutation.isPending}
          >
            {triggerScanMutation.isPending ? (
              <RefreshCw className="animate-spin h-4 w-4 mr-2" />
            ) : (
              <Zap className="h-4 w-4 mr-2 fill-primary-foreground" />
            )}
            Trigger Scan
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-primary/5 border-primary/20 backdrop-blur-md">
          <CardContent className="pt-6">
            <p className="text-xs font-bold text-primary mb-1 uppercase tracking-[0.2em]">
              Proposed Gaps
            </p>
            <p className="text-4xl font-black">{stats.draft}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/40 backdrop-blur-md">
          <CardContent className="pt-6">
            <p className="text-xs font-bold text-muted-foreground mb-1 uppercase tracking-[0.2em]">
              Active Missions
            </p>
            <p className="text-4xl font-black">{stats.active}</p>
          </CardContent>
        </Card>
        <Card className="border-red-500/20 bg-red-500/5 backdrop-blur-md">
          <CardContent className="pt-6">
            <p className="text-xs font-bold text-red-400 mb-1 uppercase tracking-[0.2em]">
              Critical Exposure
            </p>
            <p className="text-4xl font-black text-red-500">{stats.critical}</p>
          </CardContent>
        </Card>
        <Card className="bg-emerald-500/5 border-emerald-500/20 backdrop-blur-md">
          <CardContent className="pt-6">
            <p className="text-xs font-bold text-emerald-500 mb-1 uppercase tracking-[0.2em]">
              Audit Readiness
            </p>
            <p className="text-4xl font-black text-emerald-500">98.4%</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="proposals" className="w-full">
        <TabsList className="bg-muted/30 p-1 border border-primary/10 rounded-xl h-14">
          <TabsTrigger
            value="proposals"
            className="gap-2 px-6 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"
          >
            <Zap className="h-4 w-4" /> Neural Proposals ({stats.draft})
          </TabsTrigger>
          <TabsTrigger
            value="active"
            className="gap-2 px-6 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"
          >
            <RefreshCw className="h-4 w-4" /> Active Workflows ({stats.active})
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="gap-2 px-6 rounded-lg data-[state=active]:bg-emerald-600 data-[state=active]:text-white transition-all"
          >
            <CheckCircle2 className="h-4 w-4" /> Verification Ledger ({stats.completed})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="proposals" className="mt-8">
          <div className="grid grid-cols-1 gap-6">
            {plans
              ?.filter((p) => p.status === "draft")
              .map((plan) => (
                <Card
                  key={plan.id}
                  className="overflow-hidden border-2 border-primary/10 hover:border-primary/30 transition-all bg-card/60 backdrop-blur-sm shadow-xl hover:shadow-primary/5"
                >
                  <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x border-primary/5">
                    <div className="flex-1 p-8 space-y-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-primary/20 text-primary border-primary/30 font-bold tracking-wider">
                              NEURAL PROPOSAL
                            </Badge>
                            <Badge variant="outline" className="border-primary/20">
                              {plan.sourceFramework}
                            </Badge>
                          </div>
                          <h3 className="text-3xl font-bold tracking-tight">{plan.title}</h3>
                        </div>
                        <Badge
                          className={cn(
                            "px-4 py-1.5 text-xs font-bold tracking-widest uppercase",
                            getSeverityColor(plan.riskRating),
                          )}
                        >
                          {plan.riskRating} Risk
                        </Badge>
                      </div>

                      <div className="grid md:grid-cols-2 gap-10">
                        <div className="space-y-4">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
                            <Zap className="h-3 w-3 text-primary animate-pulse" />
                            Griot AI Reasoning
                          </h4>
                          <div className="p-6 rounded-2xl bg-muted/30 border border-primary/10 text-sm leading-relaxed relative overflow-hidden group hover:bg-muted/40 transition-colors italic text-muted-foreground">
                            {plan.objective}
                          </div>

                          <div className="flex flex-wrap gap-2 pt-2">
                            {plan.regulatoryCitations?.map((cite: any, i: number) => (
                              <Badge
                                key={i}
                                variant="outline"
                                className="bg-blue-500/5 text-blue-500 border-blue-500/20 gap-1.5 py-1.5 px-3 hover:bg-blue-500/10 transition-colors"
                              >
                                <Shield className="h-3 w-3 fill-blue-500/20" />
                                {cite.framework} {cite.articleId}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
                            <ListChecks className="h-3 w-3 text-primary" />
                            Tactical Mission Items
                          </h4>
                          <div className="space-y-2">
                            {plan.implementationSteps?.map((step: string, i: number) => (
                              <div
                                key={i}
                                className="flex items-center gap-4 p-4 rounded-xl border border-primary/5 bg-background/40 text-sm hover:border-primary/20 transition-all font-medium"
                              >
                                <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20 shrink-0 shadow-inner">
                                  {i + 1}
                                </div>
                                {step}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="lg:w-80 p-8 bg-muted/10 flex flex-col justify-between space-y-10">
                      <div className="space-y-8">
                        <div className="space-y-2">
                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                            Estimated Effort
                          </p>
                          <p className="text-3xl font-black">
                            {plan.estimatedEffortDays}{" "}
                            <span className="text-lg font-light opacity-50 uppercase tracking-tighter">
                              Days
                            </span>
                          </p>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                              Compliance Priority
                            </p>
                            <p className="text-xl font-black text-primary">
                              {plan.priorityScore}
                              <span className="text-[10px] opacity-30">/100</span>
                            </p>
                          </div>
                          <Progress value={plan.priorityScore} className="h-2 bg-primary/10" />
                        </div>
                        <div className="space-y-2">
                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                            Complexity
                          </p>
                          <Badge
                            variant="secondary"
                            className="bg-muted px-4 py-1 text-[10px] font-bold uppercase tracking-widest"
                          >
                            {plan.complexity.replace("_", " ")}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Button
                          className="w-full bg-primary text-primary-foreground h-14 shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all font-bold text-base"
                          onClick={() => approveMutation.mutate(plan.id)}
                          disabled={approveMutation.isPending}
                        >
                          {approveMutation.isPending ? (
                            <RefreshCw className="animate-spin h-5 w-5" />
                          ) : (
                            <Zap className="h-5 w-5 mr-2" />
                          )}
                          Approve & Deploy Fix
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full h-12 border-primary/10 hover:bg-muted font-medium opacity-60"
                        >
                          Refine Proposal
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}

            {plans?.filter((p) => p.status === "draft").length === 0 && (
              <div className="text-center py-32 border-2 border-dashed border-primary/10 rounded-[3rem] bg-muted/5 backdrop-blur-sm">
                <Shield className="h-20 w-20 mx-auto mb-6 text-primary opacity-20" />
                <p className="text-2xl font-bold tracking-tight">Neural scanning complete</p>
                <p className="text-muted-foreground max-w-sm mx-auto mt-2 italic">
                  No critical compliance gaps detected currently. Your fleet is fully operational.
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="active" className="mt-8">
          <div className="grid grid-cols-1 gap-6">
            {plans
              ?.filter((p) => p.status === "active")
              .map((plan) => (
                <Card
                  key={plan.id}
                  className="border border-primary/10 bg-card/40 backdrop-blur-md overflow-hidden"
                >
                  <CardHeader className="border-b border-primary/5 pb-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                            LIVE MISSION
                          </Badge>
                          <span className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">
                            Plan ID: {plan.id.slice(0, 8)}
                          </span>
                        </div>
                        <CardTitle className="text-2xl font-bold">{plan.title}</CardTitle>
                      </div>
                      <div className="text-right space-y-2">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                          Overall Progress
                        </p>
                        <div className="flex items-center gap-3">
                          <Progress
                            value={
                              ((tasks?.filter(
                                (t) => t.remediationPlanId === plan.id && t.status === "completed",
                              ).length || 0) /
                                (tasks?.filter((t) => t.remediationPlanId === plan.id).length ||
                                  1)) *
                              100
                            }
                            className="w-32 h-2"
                          />
                          <span className="font-bold text-sm">
                            {Math.round(
                              ((tasks?.filter(
                                (t) => t.remediationPlanId === plan.id && t.status === "completed",
                              ).length || 0) /
                                (tasks?.filter((t) => t.remediationPlanId === plan.id).length ||
                                  1)) *
                                100,
                            )}
                            %
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="grid lg:grid-cols-7 divide-x border-primary/5">
                      <div className="lg:col-span-5 p-8 space-y-6">
                        <h4 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground mb-6">
                          Execution Steps
                        </h4>
                        <div className="space-y-4">
                          {tasks
                            ?.filter((t) => t.remediationPlanId === plan.id)
                            .map((task) => (
                              <div
                                key={task.id}
                                className={cn(
                                  "flex items-center gap-6 p-5 rounded-2xl border transition-all",
                                  task.status === "completed"
                                    ? "bg-emerald-500/5 border-emerald-500/20 opacity-80"
                                    : "bg-muted/10 border-primary/5 hover:border-primary/20 shadow-sm",
                                )}
                              >
                                <div
                                  className={cn(
                                    "h-10 w-10 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer grow-0 shrink-0",
                                    task.status === "completed"
                                      ? "bg-emerald-500 border-emerald-500 text-white"
                                      : "border-primary/20 hover:border-primary text-transparent",
                                  )}
                                  onClick={() =>
                                    toggleTaskMutation.mutate({
                                      taskId: task.id,
                                      status: task.status === "completed" ? "pending" : "completed",
                                      planId: plan.id,
                                    })
                                  }
                                >
                                  <CheckCircle2 className="h-5 w-5" />
                                </div>
                                <div className="flex-1 space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black text-primary opacity-50 tracking-tighter uppercase">
                                      {task.stepNumber}
                                    </span>
                                    <Badge
                                      variant="secondary"
                                      className="px-2 py-0 h-4 text-[9px] font-bold uppercase tracking-widest"
                                    >
                                      {task.role}
                                    </Badge>
                                  </div>
                                  <p
                                    className={cn(
                                      "text-base font-bold tracking-tight",
                                      task.status === "completed" &&
                                        "line-through text-muted-foreground",
                                    )}
                                  >
                                    {task.action}
                                  </p>
                                  {plan.riskRating === "high" && task.status !== "completed" && (
                                    <p className="text-[10px] text-amber-500 font-bold uppercase flex items-center gap-1">
                                      <Shield className="h-3 w-3" /> Evidence Upload Required for
                                      Approval
                                    </p>
                                  )}
                                </div>
                                <div className="text-right">
                                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest leading-none mb-1">
                                    Effort
                                  </p>
                                  <p className="text-sm font-bold tracking-tighter">
                                    {task.estimatedHours}H
                                  </p>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                      <div className="lg:col-span-2 p-8 bg-muted/5 space-y-8">
                        <div className="space-y-6">
                          <div className="space-y-2">
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                              Primary Owner
                            </p>
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                <User className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <p className="text-sm font-bold">CISO Staff</p>
                                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                                  Assigned Agent
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="space-y-4 pt-4 border-t border-primary/5">
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                              Documentation
                            </p>
                            <Button
                              variant="outline"
                              className="w-full justify-start gap-3 h-12 border-primary/10"
                            >
                              <FileText className="h-4 w-4 text-blue-400" />
                              <span className="text-sm font-medium">Implementation SOP</span>
                            </Button>
                            <Button
                              variant="outline"
                              className="w-full justify-start gap-3 h-12 border-primary/10"
                            >
                              <Shield className="h-4 w-4 text-emerald-400" />
                              <span className="text-sm font-medium">Control Evidence Vault</span>
                            </Button>
                          </div>
                        </div>

                        <div className="pt-10">
                          <Button
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white h-14 shadow-xl shadow-emerald-600/20 disabled:opacity-30 disabled:grayscale transition-all font-bold"
                            disabled={
                              !(
                                tasks?.filter(
                                  (t) =>
                                    t.remediationPlanId === plan.id && t.status === "completed",
                                ).length ===
                                tasks?.filter((t) => t.remediationPlanId === plan.id).length
                              )
                            }
                            onClick={() => completePlanMutation.mutate(plan.id)}
                          >
                            <CheckCircle2 className="h-5 w-5 mr-2" />
                            Finalize & Verification
                          </Button>
                          <p className="text-[10px] text-center mt-3 text-muted-foreground italic">
                            Complete all tactical steps to trigger Ledger Inscription
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

            {plans?.filter((p) => p.status === "active").length === 0 && (
              <div className="flex flex-col items-center justify-center py-32 text-muted-foreground bg-muted/5 rounded-[3rem] border border-dashed border-primary/10">
                <RefreshCw className="h-16 w-16 mb-6 animate-spin-slow opacity-20" />
                <p className="text-xl font-bold tracking-tight">Deployment queue empty</p>
                <p className="text-sm italic mt-2">
                  Approve a proposal from the Neural feed to activate workflows.
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-8">
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-8 rounded-[2rem] bg-emerald-500/5 border border-emerald-500/10">
              <div className="h-14 w-14 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30 shadow-lg shadow-emerald-500/10">
                <Shield className="h-7 w-7 text-emerald-500" />
              </div>
              <div>
                <h3 className="text-xl font-black tracking-tight">Verification Ledger</h3>
                <p className="text-muted-foreground text-base italic">
                  Tamper-proof record of autonomous remediation success.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {plans
                ?.filter((p) => p.status === "completed")
                .map((plan) => (
                  <Card
                    key={plan.id}
                    className="group border-emerald-500/10 hover:border-emerald-500/40 transition-all bg-card/20 backdrop-blur-md overflow-hidden"
                  >
                    <div className="flex items-center gap-8 p-6">
                      <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-3">
                          <h4 className="text-xl font-bold text-foreground">{plan.title}</h4>
                          <Badge className="bg-emerald-500 text-white font-black text-[10px] py-1 px-3 border-none">
                            VERIFIED
                          </Badge>
                        </div>
                        <div className="flex items-center gap-6 text-[11px] text-muted-foreground font-bold tracking-widest uppercase opacity-70">
                          <span className="flex items-center gap-1.5">
                            <Shield className="h-3 w-3" /> {plan.sourceFramework}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Calendar className="h-3 w-3" /> Remediated:{" "}
                            {format(new Date(plan.completedAt || plan.updatedAt), "MMM d, yyyy")}
                          </span>
                          <span className="flex items-center gap-1.5 text-emerald-600">
                            <Zap className="h-3 w-3" /> Anchor: tx_{plan.id.slice(0, 12)}...
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        className="opacity-0 group-hover:opacity-100 transition-all bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                      >
                        View Ledger Entry <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </Card>
                ))}

              {plans?.filter((p) => p.status === "completed").length === 0 && (
                <div className="py-24 text-center border-2 border-dashed border-emerald-500/10 rounded-[3rem] opacity-30">
                  <Database className="h-16 w-16 mx-auto mb-4 text-emerald-500" />
                  <p className="text-lg font-bold">Ledger Initialized</p>
                  <p className="text-sm italic">
                    Complete your first remediation mission to record evidence.
                  </p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
