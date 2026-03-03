import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Shield,
  FileCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  Users,
  Target,
  Activity,
  BookOpen,
  FolderCheck,
  Wrench,
  ServerCrash,
  PlayCircle,
  ListChecks,
  Link,
  Hash,
  Anchor,
  MailCheck,
  BarChart3,
} from "lucide-react";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { useToast } from "@/hooks/use-toast";
import { CertificationPageHeader } from "@/components/audit/CertificationPageHeader";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface EvidenceGap {
  controlId: string;
  controlName: string;
  domain: string;
  evidenceCount: number;
  status: string;
}

interface EvidenceGapsData {
  gapsByDomain: EvidenceGap[];
  totalControls: number;
  controlsWithEvidence: number;
  controlsMissingEvidence: number;
  completionPercent: number;
}

interface FindingStatusCount {
  status: string;
  count: number;
}

interface Finding {
  id: string;
  title: string;
  status: string;
  severity: string;
  createdAt: string;
  closedAt?: string;
  capaLinked: boolean;
}

interface FindingLifecycleData {
  totalFindings: number;
  byStatus: Record<string, number>;
  avgDaysToClose: number;
  overdueCount: number;
  capaLinkagePercent: number;
  recentFindings: Array<{
    id: number;
    findingNumber: string;
    title: string;
    severity: string;
    status: string;
    targetRemediationDate: string | null;
    identifiedAt: string | null;
  }>;
}

interface ReviewField {
  field: string;
  completedCount: number;
  totalCount: number;
}

interface ManagementReviewData {
  totalReviews: number;
  completedReviews: number;
  reviewsWithFullInputs: number;
  reviewsWithFullOutputs: number;
  inputCompleteness: ReviewField[];
  outputCompleteness: ReviewField[];
  nextScheduledReview: string | null;
  averageInputCompletion: number;
  averageOutputCompletion: number;
}

interface RiskTreatmentPlan {
  id: number;
  planNumber: string;
  riskTitle: string;
  treatmentOption: string;
  status: string;
  ownerId: string | null;
  nextReviewDate: string | null;
  isOverdue: boolean;
}

interface RiskTreatmentData {
  totalPlans: number;
  byStatus: Record<string, number>;
  overdueCount: number;
  withOwner: number;
  withAcceptance: number;
  avgImplementationProgress: number;
  planDetails: RiskTreatmentPlan[];
}

interface ControlMetric {
  id: number;
  controlName: string;
  metricName: string;
  currentValue: number;
  targetValue: number;
  status: string;
  trend: string;
}

interface ControlMonitoringCategory {
  category: string;
  metrics: ControlMetric[];
}

interface ControlMonitoringData {
  totalMetrics: number;
  healthy: number;
  warning: number;
  critical: number;
  byCategory: ControlMonitoringCategory[];
  overallHealthPercent: number;
}

interface CapaTrackerData {
  totalCapas: number;
  byStatus: Record<string, number>;
  byType: Record<string, number>;
  byPriority: Record<string, number>;
  overdueCount: number;
  verificationRate: number;
  avgDaysToClose: number;
  rootCauseDistribution: Record<string, number>;
  recentCapas: Array<{
    id: string;
    capaNumber: string;
    type: string;
    nonconformityDescription: string;
    status: string;
    priority: string;
    targetCompletionDate: string | null;
    identifiedDate: string | null;
    effectivenessConfirmed: boolean | null;
  }>;
}

interface BcdrReadinessData {
  totalPlans: number;
  totalTests: number;
  plansByType: Record<string, number>;
  testsByStatus: Record<string, number>;
  overdueTests: number;
  avgRtoAchieved: number;
  avgRpoAchieved: number;
  rtoComplianceRate: number;
  plans: Array<{
    id: string;
    planName: string;
    planType: string;
    rto: number | null;
    rpo: number | null;
    lastTestDate: string | null;
    nextTestDate: string | null;
  }>;
  recentTests: Array<{
    id: string;
    testName: string;
    testType: string;
    testDate: string;
    status: string;
    rtoAchieved: number | null;
    rpoAchieved: number | null;
    planId: string;
  }>;
}

interface CompetenceAwarenessData {
  totalModules: number;
  totalAssignments: number;
  completedAssignments: number;
  completionRate: number;
  overdueAssignments: number;
  byModuleType: Record<string, number>;
  byStatus: Record<string, number>;
  recentCompletions: Array<{
    id: string;
    moduleId: string;
    status: string;
    completedAt: string | null;
    score: number | null;
  }>;
}

interface DocumentControlData {
  totalDocuments: number;
  byStatus: Record<string, number>;
  reviewCompliance: number;
  overdueReviews: number;
  avgDocumentAge: number;
  versionControlled: number;
  recentUpdates: Array<{
    id: string;
    title: string;
    status: string;
    version: string | null;
    updatedAt: string | null;
    nextReviewDate: string | null;
  }>;
}

interface AuditReadinessScore {
  overallScore: number;
  dimensions: {
    evidence: number;
    audit: number;
    managementReview: number;
    riskTreatment: number;
    controlMonitoring: number;
  };
  criticalGaps: Array<{
    id: string;
    title: string;
    description: string;
    severity: string;
    dimension: string;
  }>;
}

interface PreFlightCheckItem {
  id: string;
  title: string;
  description: string;
  severity: "critical" | "high" | "medium" | "low";
  category: string;
  fixAction: string;
  link?: string;
  affectedItems?: string[];
}

interface PreFlightCategoryResult {
  category: string;
  score: number;
  status: string;
  passed: number;
  total: number;
}

interface PreFlightCheckResult {
  overallReadiness: number;
  status: "ready" | "needs_work" | "critical_gaps";
  criticalBlockers: PreFlightCheckItem[];
  warnings: PreFlightCheckItem[];
  recommendations: PreFlightCheckItem[];
  estimatedAuditDuration: string;
  checksPassed: number;
  checksTotal: number;
  categories: PreFlightCategoryResult[];
  runAt: Date;
}

function getStatusColor(status: string): string {
  const s = status.toLowerCase();
  if (["healthy", "good", "closed", "completed", "compliant", "met"].includes(s)) {
    return "text-emerald-600 dark:text-emerald-400";
  }
  if (["warning", "in_progress", "in progress", "pending", "partial"].includes(s)) {
    return "text-amber-600 dark:text-amber-400";
  }
  return "text-red-600 dark:text-red-400";
}

function getStatusBadgeVariant(status: string): "default" | "destructive" | "secondary" | "outline" {
  const s = status.toLowerCase();
  if (["healthy", "good", "closed", "completed", "compliant", "met"].includes(s)) {
    return "default";
  }
  if (["critical", "overdue", "non_compliant", "open"].includes(s)) {
    return "destructive";
  }
  if (["warning", "in_progress", "in progress", "pending", "partial"].includes(s)) {
    return "secondary";
  }
  return "outline";
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "N/A";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4" data-testid="loading-skeleton">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-4 w-32" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-2 w-full" />
              <Skeleton className="h-3 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function Stage2ReadinessTab() {
  return <AuditStage2Readiness showHeader={false} />;
}

export default function AuditStage2Readiness({ showHeader = true }: { showHeader?: boolean }) {
  const { data: evidenceData, isLoading: evidenceLoading } = useQuery<EvidenceGapsData>({
    queryKey: ["/api/audit-stage2/evidence-gaps"],
  });

  const { data: findingData, isLoading: findingLoading } = useQuery<FindingLifecycleData>({
    queryKey: ["/api/audit-stage2/finding-lifecycle"],
  });

  const { data: reviewData, isLoading: reviewLoading } = useQuery<ManagementReviewData>({
    queryKey: ["/api/audit-stage2/management-review-status"],
  });

  const { data: riskData, isLoading: riskLoading } = useQuery<RiskTreatmentData>({
    queryKey: ["/api/audit-stage2/risk-treatment-progress"],
  });

  const { data: monitoringData, isLoading: monitoringLoading } = useQuery<ControlMonitoringData>({
    queryKey: ["/api/audit-stage2/control-monitoring"],
  });

  const { data: scoreData, isLoading: scoreLoading } = useQuery<AuditReadinessScore>({
    queryKey: ["/api/audit-readiness/score"],
  });

  const { data: capaData, isLoading: capaLoading } = useQuery<CapaTrackerData>({
    queryKey: ["/api/audit-stage2/capa-tracker"],
  });

  const { data: bcdrData, isLoading: bcdrLoading } = useQuery<BcdrReadinessData>({
    queryKey: ["/api/audit-stage2/bcdr-readiness"],
  });

  const { data: competenceData, isLoading: competenceLoading } = useQuery<CompetenceAwarenessData>({
    queryKey: ["/api/audit-stage2/competence-awareness"],
  });

  const { data: docControlData, isLoading: docControlLoading } = useQuery<DocumentControlData>({
    queryKey: ["/api/audit-stage2/document-control"],
  });

  const chainStatsQuery = useQuery({
    queryKey: ["/api/evidence-chain/stats"],
  });
  const chainStats = chainStatsQuery.data as any;

  const effectivenessSummaryQuery = useQuery({
    queryKey: ["/api/effectiveness-rollups/summary"],
  });
  const effectivenessSummary = effectivenessSummaryQuery.data as any;

  const effectivenessRollupsQuery = useQuery({
    queryKey: ["/api/effectiveness-rollups"],
  });
  const rollups = (effectivenessRollupsQuery.data as any[]) ?? [];

  const auditorRequestsStatsQuery = useQuery({
    queryKey: ["/api/auditor-requests/stats"],
  });
  const requestStats = auditorRequestsStatsQuery.data as any;

  const auditorRequestsQuery = useQuery({
    queryKey: ["/api/auditor-requests"],
  });
  const auditorRequests = (auditorRequestsQuery.data as any[]) ?? [];

  const chainVerificationsQuery = useQuery({
    queryKey: ["/api/evidence-chain/verifications"],
  });
  const verifications = (chainVerificationsQuery.data as any[]) ?? [];

  const { toast } = useToast();
  const preFlightMutation = useMutation<PreFlightCheckResult>({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/pre-flight-check/run");
      return res.json();
    },
    onError: (error: Error) => {
      toast({
        title: "Pre-Flight Check Failed",
        description: error.message || "Unable to run pre-flight check. Please try again.",
        variant: "destructive",
      });
    },
  });

  const isAnyLoading = evidenceLoading || findingLoading || reviewLoading || riskLoading || monitoringLoading || scoreLoading || capaLoading || bcdrLoading || competenceLoading || docControlLoading;
  const overallScore = scoreData?.overallScore ?? 0;

  const closedCount = Object.entries(findingData?.byStatus || {}).filter(([k]) => k === 'closed' || k === 'verified').reduce((s, [, v]) => s + v, 0);
  const closureRate = findingData?.totalFindings ? Math.round((closedCount / findingData.totalFindings) * 100) : 0;
  const statusDistribution: FindingStatusCount[] = Object.entries(findingData?.byStatus || {}).map(([status, count]) => ({ status, count }));
  const allMetrics: ControlMetric[] = (monitoringData?.byCategory || []).flatMap((cat) => cat.metrics);

  return (
    <div className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"} data-testid="page-audit-stage2-readiness">
      {showHeader && <PageBreadcrumb className="mb-4" />}

      {showHeader && (
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">
            Stage 2 Audit Readiness
          </h1>
          <p className="text-muted-foreground mt-1" data-testid="text-overall-readiness">
            Overall readiness: {scoreLoading ? "..." : `${overallScore}%`}
          </p>
        </div>
      )}

      {showHeader && <CertificationPageHeader
        isoClause="Clauses 4-10"
        clauseTitle="Full ISMS Scope — Stage 2 Certification Readiness"
        description="Comprehensive readiness assessment across all ISO 27001:2022 and ISO 27701:2019 requirements for Stage 2 certification audit."
        standard="Both"
        auditorExpects={[
          { label: "Evidence of ISMS implementation across all clauses", met: (evidenceData?.completionPercent ?? 0) >= 80 },
          { label: "Internal audit findings addressed with corrective actions", met: closureRate >= 80 },
          { label: "Management review conducted with documented outputs", met: (reviewData?.averageOutputCompletion ?? 0) >= 80 },
          { label: "Risk treatment plans implemented and monitored", met: (riskData?.overdueCount ?? 1) === 0 },
          { label: "Control effectiveness measured and reported", met: (monitoringData?.overallHealthPercent ?? 0) >= 70 },
          { label: "Continual improvement process demonstrated", met: (overallScore) >= 75 },
          { label: "Corrective actions tracked with verified effectiveness", met: (capaData?.verificationRate ?? 0) >= 80 },
          { label: "Business continuity tested with documented results", met: (bcdrData?.rtoComplianceRate ?? 0) >= 70 },
          { label: "Staff competence and awareness training completed", met: (competenceData?.completionRate ?? 0) >= 80 },
          { label: "Document control with current review cycles", met: (docControlData?.reviewCompliance ?? 0) >= 80 },
        ]}
        completionPercent={overallScore}
      />}

      <Tabs defaultValue="overview" className="space-y-4" data-testid="tabs-stage2-readiness">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-13" data-testid="tabs-list">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="evidence" data-testid="tab-evidence">Evidence Gaps</TabsTrigger>
          <TabsTrigger value="lifecycle" data-testid="tab-lifecycle">Audit Lifecycle</TabsTrigger>
          <TabsTrigger value="review" data-testid="tab-review">Management Review</TabsTrigger>
          <TabsTrigger value="risk" data-testid="tab-risk">Risk Treatment</TabsTrigger>
          <TabsTrigger value="monitoring" data-testid="tab-monitoring">Control Monitoring</TabsTrigger>
          <TabsTrigger value="capa" data-testid="tab-capa">CAPA</TabsTrigger>
          <TabsTrigger value="bcdr" data-testid="tab-bcdr">BCP/DR</TabsTrigger>
          <TabsTrigger value="competence" data-testid="tab-competence">Competence</TabsTrigger>
          <TabsTrigger value="documents" data-testid="tab-documents">Documents</TabsTrigger>
          <TabsTrigger value="chain" data-testid="tab-chain">Evidence Chain</TabsTrigger>
          <TabsTrigger value="effectiveness" data-testid="tab-effectiveness">Effectiveness</TabsTrigger>
          <TabsTrigger value="auditor-requests" data-testid="tab-auditor-requests">Auditor Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" data-testid="tab-content-overview">
          {isAnyLoading ? (
            <LoadingSkeleton />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card data-testid="card-evidence-completeness">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Evidence Completeness</CardTitle>
                    <FileCheck className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${getStatusColor(
                      (evidenceData?.completionPercent ?? 0) >= 80 ? "healthy" : (evidenceData?.completionPercent ?? 0) >= 60 ? "warning" : "critical"
                    )}`}>
                      {evidenceData?.completionPercent ?? 0}%
                    </div>
                    <Progress value={evidenceData?.completionPercent ?? 0} className="h-2 mt-2" />
                    <p className="text-xs text-muted-foreground mt-2">
                      {evidenceData?.controlsWithEvidence ?? 0} / {evidenceData?.totalControls ?? 0} controls with evidence
                    </p>
                  </CardContent>
                </Card>

                <Card data-testid="card-audit-lifecycle">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Internal Audit Lifecycle</CardTitle>
                    <Shield className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${getStatusColor(
                      closureRate >= 80 ? "healthy" : closureRate >= 60 ? "warning" : "critical"
                    )}`}>
                      {closureRate}%
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Finding closure rate</p>
                    {(findingData?.overdueCount ?? 0) > 0 && (
                      <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                        {findingData?.overdueCount} overdue findings
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card data-testid="card-management-review">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Management Review</CardTitle>
                    <Users className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline gap-3">
                      <div>
                        <span className={`text-2xl font-bold ${getStatusColor(
                          (reviewData?.averageInputCompletion ?? 0) >= 80 ? "healthy" : "warning"
                        )}`}>
                          {reviewData?.averageInputCompletion ?? 0}%
                        </span>
                        <p className="text-xs text-muted-foreground">Inputs</p>
                      </div>
                      <div>
                        <span className={`text-2xl font-bold ${getStatusColor(
                          (reviewData?.averageOutputCompletion ?? 0) >= 80 ? "healthy" : "warning"
                        )}`}>
                          {reviewData?.averageOutputCompletion ?? 0}%
                        </span>
                        <p className="text-xs text-muted-foreground">Outputs</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="card-risk-treatment">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Risk Treatment</CardTitle>
                    <Target className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {riskData?.byStatus?.completed ?? 0} / {riskData?.totalPlans ?? 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Plans completed</p>
                    {(riskData?.overdueCount ?? 0) > 0 && (
                      <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                        {riskData?.overdueCount} overdue
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card data-testid="card-control-monitoring">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Control Monitoring</CardTitle>
                    <Activity className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${getStatusColor(
                      (monitoringData?.overallHealthPercent ?? 0) >= 80 ? "healthy" : (monitoringData?.overallHealthPercent ?? 0) >= 60 ? "warning" : "critical"
                    )}`}>
                      {monitoringData?.overallHealthPercent ?? 0}%
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Overall health</p>
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      <span className="text-emerald-600 dark:text-emerald-400">{monitoringData?.healthy ?? 0} healthy</span>
                      <span className="text-amber-600 dark:text-amber-400">{monitoringData?.warning ?? 0} warning</span>
                      <span className="text-red-600 dark:text-red-400">{monitoringData?.critical ?? 0} critical</span>
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="card-readiness-score">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Audit Readiness Score</CardTitle>
                    <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${getStatusColor(
                      overallScore >= 80 ? "healthy" : overallScore >= 60 ? "warning" : "critical"
                    )}`}>
                      {overallScore}%
                    </div>
                    <Progress value={overallScore} className="h-2 mt-2" />
                    <p className="text-xs text-muted-foreground mt-2">
                      {overallScore >= 80 ? "Ready for Stage 2 audit" : overallScore >= 60 ? "Additional preparation needed" : "Significant gaps remain"}
                    </p>
                  </CardContent>
                </Card>

                <Card data-testid="card-capa-summary">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">CAPA Tracker</CardTitle>
                    <Wrench className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {capaData?.totalCapas ?? 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Total corrective actions</p>
                    {(capaData?.overdueCount ?? 0) > 0 && (
                      <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                        {capaData?.overdueCount} overdue
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card data-testid="card-bcdr-summary">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">BCP/DR Readiness</CardTitle>
                    <ServerCrash className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${getStatusColor(
                      (bcdrData?.rtoComplianceRate ?? 0) >= 80 ? "healthy" : (bcdrData?.rtoComplianceRate ?? 0) >= 60 ? "warning" : "critical"
                    )}`}>
                      {bcdrData?.rtoComplianceRate ?? 0}%
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">RTO compliance</p>
                    <p className="text-xs text-muted-foreground">{bcdrData?.totalPlans ?? 0} plans</p>
                  </CardContent>
                </Card>

                <Card data-testid="card-competence-summary">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Competence & Training</CardTitle>
                    <BookOpen className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${getStatusColor(
                      (competenceData?.completionRate ?? 0) >= 80 ? "healthy" : (competenceData?.completionRate ?? 0) >= 60 ? "warning" : "critical"
                    )}`}>
                      {competenceData?.completionRate ?? 0}%
                    </div>
                    <Progress value={competenceData?.completionRate ?? 0} className="h-2 mt-2" />
                    <p className="text-xs text-muted-foreground mt-2">Training completion rate</p>
                  </CardContent>
                </Card>

                <Card data-testid="card-doccontrol-summary">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Document Control</CardTitle>
                    <FolderCheck className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${getStatusColor(
                      (docControlData?.reviewCompliance ?? 0) >= 80 ? "healthy" : (docControlData?.reviewCompliance ?? 0) >= 60 ? "warning" : "critical"
                    )}`}>
                      {docControlData?.reviewCompliance ?? 0}%
                    </div>
                    <Progress value={docControlData?.reviewCompliance ?? 0} className="h-2 mt-2" />
                    <p className="text-xs text-muted-foreground mt-2">Review compliance</p>
                  </CardContent>
                </Card>
              </div>

              {scoreData?.criticalGaps && scoreData.criticalGaps.length > 0 && (
                <Card data-testid="card-critical-gaps">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                      Critical Gaps
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {scoreData.criticalGaps.map((gap) => (
                      <div
                        key={gap.id}
                        className="flex items-start gap-3 p-3 rounded-md bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800"
                        data-testid={`alert-gap-${gap.id}`}
                      >
                        <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium">{gap.title}</span>
                            <Badge variant="destructive" className="text-xs">{gap.severity}</Badge>
                            <Badge variant="outline" className="text-xs">{gap.dimension}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{gap.description}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              <Card data-testid="card-gap-closure-actions">
                <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ListChecks className="w-5 h-5 text-muted-foreground" />
                    Gap Closure Actions
                  </CardTitle>
                  <Button
                    onClick={() => preFlightMutation.mutate()}
                    disabled={preFlightMutation.isPending}
                    data-testid="button-run-preflight-check"
                  >
                    <PlayCircle className="w-4 h-4 mr-2" />
                    {preFlightMutation.isPending ? "Running Check..." : "Run Pre-Flight Check"}
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!preFlightMutation.data && !preFlightMutation.isPending && (
                    <p className="text-sm text-muted-foreground" data-testid="text-preflight-prompt">
                      Run a pre-flight check to identify actionable gap closure steps before your audit.
                    </p>
                  )}

                  {preFlightMutation.isPending && (
                    <div className="space-y-3" data-testid="loading-preflight">
                      <Skeleton className="h-16 w-full" />
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                    </div>
                  )}

                  {preFlightMutation.data && (
                    <div className="space-y-4" data-testid="preflight-results">
                      <div className="flex items-center gap-4 p-4 rounded-md bg-muted/50 flex-wrap" data-testid="preflight-summary-bar">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Readiness:</span>
                          <span className={`text-2xl font-bold ${getStatusColor(
                            preFlightMutation.data.overallReadiness >= 80 ? "healthy" : preFlightMutation.data.overallReadiness >= 60 ? "warning" : "critical"
                          )}`} data-testid="text-preflight-readiness">
                            {preFlightMutation.data.overallReadiness}%
                          </span>
                        </div>
                        <Progress value={preFlightMutation.data.overallReadiness} className="h-2 flex-1 min-w-[100px]" />
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground" data-testid="text-preflight-checks-passed">
                            {preFlightMutation.data.checksPassed}/{preFlightMutation.data.checksTotal} checks passed
                          </span>
                          <Badge
                            variant={getStatusBadgeVariant(
                              preFlightMutation.data.status === "ready" ? "completed" : preFlightMutation.data.status === "needs_work" ? "warning" : "critical"
                            )}
                            data-testid="badge-preflight-status"
                          >
                            {preFlightMutation.data.status === "ready" ? "Ready" : preFlightMutation.data.status === "needs_work" ? "Needs Work" : "Critical Gaps"}
                          </Badge>
                        </div>
                      </div>

                      {preFlightMutation.data.criticalBlockers.length > 0 && (
                        <div className="space-y-2" data-testid="preflight-critical-blockers">
                          <h4 className="text-sm font-semibold text-red-600 dark:text-red-400 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4" />
                            Critical Blockers ({preFlightMutation.data.criticalBlockers.length})
                          </h4>
                          {preFlightMutation.data.criticalBlockers.map((blocker) => (
                            <div
                              key={blocker.id}
                              className="flex items-start gap-3 p-3 rounded-md bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800"
                              data-testid={`preflight-blocker-${blocker.id}`}
                            >
                              <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm font-medium">{blocker.title}</span>
                                  <Badge variant="destructive" className="text-xs">{blocker.severity}</Badge>
                                  <Badge variant="outline" className="text-xs">{blocker.category}</Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">{blocker.description}</p>
                                <p className="text-xs font-medium text-red-700 dark:text-red-300 mt-1" data-testid={`text-fix-action-${blocker.id}`}>
                                  Action: {blocker.fixAction}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {preFlightMutation.data.warnings.length > 0 && (
                        <div className="space-y-2" data-testid="preflight-warnings">
                          <h4 className="text-sm font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4" />
                            Warnings ({preFlightMutation.data.warnings.length})
                          </h4>
                          {preFlightMutation.data.warnings.map((warning) => (
                            <div
                              key={warning.id}
                              className="flex items-start gap-3 p-3 rounded-md bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800"
                              data-testid={`preflight-warning-${warning.id}`}
                            >
                              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm font-medium">{warning.title}</span>
                                  <Badge variant="secondary" className="text-xs">{warning.severity}</Badge>
                                  <Badge variant="outline" className="text-xs">{warning.category}</Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">{warning.description}</p>
                                <p className="text-xs font-medium text-amber-700 dark:text-amber-300 mt-1" data-testid={`text-fix-action-${warning.id}`}>
                                  Action: {warning.fixAction}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {preFlightMutation.data.categories.length > 0 && (
                        <div data-testid="preflight-category-breakdown">
                          <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                            <Target className="w-4 h-4 text-muted-foreground" />
                            Category Breakdown
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {preFlightMutation.data.categories.map((cat) => (
                              <div
                                key={cat.category}
                                className="flex items-center justify-between gap-3 p-3 rounded-md border"
                                data-testid={`preflight-category-${cat.category.toLowerCase().replace(/\s+/g, '-')}`}
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium truncate">{cat.category}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Progress value={cat.score} className="h-1.5 flex-1" />
                                    <span className={`text-xs font-medium ${getStatusColor(
                                      cat.score >= 75 ? "healthy" : cat.score >= 50 ? "warning" : "critical"
                                    )}`}>
                                      {cat.score}%
                                    </span>
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-1">{cat.passed}/{cat.total} passed</p>
                                </div>
                                <Badge
                                  variant={getStatusBadgeVariant(cat.status === "pass" ? "completed" : cat.status === "error" ? "critical" : "warning")}
                                  className="text-xs shrink-0"
                                  data-testid={`badge-category-status-${cat.category.toLowerCase().replace(/\s+/g, '-')}`}
                                >
                                  {cat.status}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="evidence" data-testid="tab-content-evidence">
          {evidenceLoading ? (
            <LoadingSkeleton />
          ) : !evidenceData?.gapsByDomain?.length ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <FileCheck className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-1">No Evidence Gaps Found</h3>
                <p className="text-sm text-muted-foreground">All controls have associated evidence.</p>
              </CardContent>
            </Card>
          ) : (
            <Card data-testid="card-evidence-table">
              <CardHeader>
                <CardTitle className="text-base">Controls Missing Evidence</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Control ID</TableHead>
                      <TableHead>Control Name</TableHead>
                      <TableHead>Domain</TableHead>
                      <TableHead className="text-right">Evidence Count</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {evidenceData.gapsByDomain.map((gap) => (
                      <TableRow
                        key={gap.controlId}
                        className={gap.evidenceCount === 0 ? "bg-amber-50 dark:bg-amber-900/10" : ""}
                        data-testid={`row-evidence-${gap.controlId}`}
                      >
                        <TableCell className="font-mono text-sm">{gap.controlId}</TableCell>
                        <TableCell>{gap.controlName}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">{gap.domain}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={gap.evidenceCount === 0 ? "text-red-600 dark:text-red-400 font-medium" : ""}>
                            {gap.evidenceCount}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(gap.status)} className="text-xs">
                            {gap.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="lifecycle" data-testid="tab-content-lifecycle">
          {findingLoading ? (
            <LoadingSkeleton />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card data-testid="card-closure-rate">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Days to Close</CardTitle>
                    <Clock className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{findingData?.avgDaysToClose ?? 0}</div>
                    <p className="text-xs text-muted-foreground">days average</p>
                  </CardContent>
                </Card>

                <Card data-testid="card-capa-linkage">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">CAPA Linkage</CardTitle>
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${getStatusColor(
                      (findingData?.capaLinkagePercent ?? 0) >= 80 ? "healthy" : "warning"
                    )}`}>
                      {findingData?.capaLinkagePercent ?? 0}%
                    </div>
                    <p className="text-xs text-muted-foreground">findings linked to CAPA</p>
                  </CardContent>
                </Card>

                <Card data-testid="card-overdue-findings">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Overdue Findings</CardTitle>
                    <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${(findingData?.overdueCount ?? 0) > 0 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                      {findingData?.overdueCount ?? 0}
                    </div>
                    <p className="text-xs text-muted-foreground">require immediate attention</p>
                  </CardContent>
                </Card>
              </div>

              {statusDistribution.length > 0 && (
                <Card data-testid="card-status-distribution">
                  <CardHeader>
                    <CardTitle className="text-base">Finding Status Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 flex-wrap">
                      {statusDistribution.map((item) => (
                        <div key={item.status} className="flex items-center gap-2" data-testid={`status-count-${item.status}`}>
                          <Badge variant={getStatusBadgeVariant(item.status)} className="text-xs">
                            {item.status}
                          </Badge>
                          <span className="text-sm font-medium">{item.count}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {findingData?.recentFindings && findingData.recentFindings.length > 0 && (
                <Card data-testid="card-recent-findings">
                  <CardHeader>
                    <CardTitle className="text-base">Recent Findings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Title</TableHead>
                          <TableHead>Severity</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Created</TableHead>
                          <TableHead>CAPA</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {findingData.recentFindings.map((finding) => (
                          <TableRow key={finding.id} data-testid={`row-finding-${finding.id}`}>
                            <TableCell className="font-medium">{finding.title}</TableCell>
                            <TableCell>
                              <Badge variant={getStatusBadgeVariant(finding.severity)} className="text-xs">
                                {finding.severity}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatusBadgeVariant(finding.status)} className="text-xs">
                                {finding.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">{formatDate(finding.createdAt)}</TableCell>
                            <TableCell>
                              {finding.capaLinked ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <span className="text-xs text-muted-foreground">--</span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="review" data-testid="tab-content-review">
          {reviewLoading ? (
            <LoadingSkeleton />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card data-testid="card-review-inputs">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      ISO 9.3 Input Completeness
                      <Badge variant="secondary" className="text-xs">{reviewData?.averageInputCompletion ?? 0}%</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {reviewData?.inputCompleteness?.length ? (
                        reviewData.inputCompleteness.map((input, i) => (
                          <div key={i} className="flex items-center gap-2" data-testid={`review-input-${i}`}>
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 ${
                                input.completedCount === input.totalCount
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-muted-foreground/40"
                              }`}
                            />
                            <span className={`text-sm ${input.completedCount === input.totalCount ? "" : "text-muted-foreground"}`}>
                              {input.field}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground">No input data available.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="card-review-outputs">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      ISO 9.3 Output Completeness
                      <Badge variant="secondary" className="text-xs">{reviewData?.averageOutputCompletion ?? 0}%</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {reviewData?.outputCompleteness?.length ? (
                        reviewData.outputCompleteness.map((output, i) => (
                          <div key={i} className="flex items-center gap-2" data-testid={`review-output-${i}`}>
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 ${
                                output.completedCount === output.totalCount
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-muted-foreground/40"
                              }`}
                            />
                            <span className={`text-sm ${output.completedCount === output.totalCount ? "" : "text-muted-foreground"}`}>
                              {output.field}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground">No output data available.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card data-testid="card-review-schedule">
                <CardHeader>
                  <CardTitle className="text-base">Review Schedule</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Schedule</p>
                      <p className="text-sm font-medium">{reviewData?.reviewSchedule ?? "Not configured"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Last Review</p>
                      <p className="text-sm font-medium">{formatDate(reviewData?.lastReviewDate)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Next Review</p>
                      <p className="text-sm font-medium">{formatDate(reviewData?.nextScheduledReview)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="risk" data-testid="tab-content-risk">
          {riskLoading ? (
            <LoadingSkeleton />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card data-testid="card-total-plans">
                  <CardContent className="pt-4">
                    <p className="text-xs text-muted-foreground">Total Plans</p>
                    <p className="text-2xl font-bold">{riskData?.totalPlans ?? 0}</p>
                  </CardContent>
                </Card>
                <Card data-testid="card-completed-plans">
                  <CardContent className="pt-4">
                    <p className="text-xs text-muted-foreground">Completed</p>
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{riskData?.byStatus?.completed ?? 0}</p>
                  </CardContent>
                </Card>
                <Card data-testid="card-in-progress-plans">
                  <CardContent className="pt-4">
                    <p className="text-xs text-muted-foreground">In Progress</p>
                    <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{riskData?.byStatus?.in_progress ?? 0}</p>
                  </CardContent>
                </Card>
                <Card data-testid="card-overdue-plans">
                  <CardContent className="pt-4">
                    <p className="text-xs text-muted-foreground">Overdue</p>
                    <p className={`text-2xl font-bold ${(riskData?.overdueCount ?? 0) > 0 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                      {riskData?.overdueCount ?? 0}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {riskData?.planDetails && riskData.planDetails.length > 0 ? (
                <Card data-testid="card-risk-plans-table">
                  <CardHeader>
                    <CardTitle className="text-base">Risk Treatment Plans</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Plan #</TableHead>
                          <TableHead>Risk Title</TableHead>
                          <TableHead>Treatment</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Owner</TableHead>
                          <TableHead>Next Review</TableHead>
                          <TableHead>Overdue</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {riskData.planDetails.map((plan) => (
                          <TableRow key={plan.id} data-testid={`row-plan-${plan.id}`}>
                            <TableCell className="font-mono text-sm">{plan.planNumber}</TableCell>
                            <TableCell className="font-medium">{plan.riskTitle}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">{plan.treatmentOption}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatusBadgeVariant(plan.status)} className="text-xs">
                                {plan.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">{plan.ownerId || 'Unassigned'}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">{formatDate(plan.nextReviewDate)}</TableCell>
                            <TableCell>
                              {plan.isOverdue ? (
                                <Badge variant="destructive" className="text-xs">Overdue</Badge>
                              ) : (
                                <span className="text-xs text-muted-foreground">--</span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                    <Target className="w-12 h-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-1">No Risk Treatment Plans</h3>
                    <p className="text-sm text-muted-foreground">No risk treatment plans have been created yet.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="monitoring" data-testid="tab-content-monitoring">
          {monitoringLoading ? (
            <LoadingSkeleton />
          ) : !allMetrics.length ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Activity className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-1">No Control Metrics</h3>
                <p className="text-sm text-muted-foreground">No control monitoring metrics have been configured yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(() => {
                  return (monitoringData?.byCategory || []).map(({ category, metrics: categoryMetrics }) => {
                    return (
                      <Card key={category} data-testid={`card-category-${category}`}>
                        <CardHeader>
                          <CardTitle className="text-sm font-medium">{category}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {categoryMetrics.map((metric) => (
                            <div key={metric.id} className="space-y-1" data-testid={`metric-${metric.id}`}>
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="text-xs font-medium truncate">{metric.metricName}</span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <Badge variant={getStatusBadgeVariant(metric.status)} className="text-xs">
                                    {metric.status}
                                  </Badge>
                                  {metric.trend === "up" && <TrendingUp className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
                                  {metric.trend === "down" && <TrendingUp className="w-3 h-3 text-red-600 dark:text-red-400 rotate-180" />}
                                  {metric.trend === "stable" && <span className="text-xs text-muted-foreground">--</span>}
                                </div>
                              </div>
                              <p className="text-xs text-muted-foreground">{metric.controlName}</p>
                              <div className="flex items-center gap-2 text-xs">
                                <span className={getStatusColor(metric.status)}>
                                  {metric.currentValue}
                                </span>
                                <span className="text-muted-foreground">/</span>
                                <span className="text-muted-foreground">{metric.targetValue} target</span>
                              </div>
                              <Progress
                                value={Math.min((metric.currentValue / metric.targetValue) * 100, 100)}
                                className="h-1.5"
                              />
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    );
                  });
                })()}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="capa" data-testid="tab-content-capa">
          {capaLoading ? <LoadingSkeleton /> : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card data-testid="card-total-capas">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total CAPAs</CardTitle>
                    <Wrench className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{capaData?.totalCapas ?? 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">{capaData?.overdueCount ?? 0} overdue</p>
                  </CardContent>
                </Card>
                <Card data-testid="card-verification-rate">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Verification Rate</CardTitle>
                    <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{capaData?.verificationRate ?? 0}%</p>
                    <Progress value={capaData?.verificationRate ?? 0} className="h-1.5 mt-2" />
                  </CardContent>
                </Card>
                <Card data-testid="card-avg-closure-time">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Days to Close</CardTitle>
                    <Clock className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{capaData?.avgDaysToClose ?? 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">Target: &lt;30 days</p>
                  </CardContent>
                </Card>
                <Card data-testid="card-capa-by-priority">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">By Priority</CardTitle>
                    <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1">
                      {Object.entries(capaData?.byPriority ?? {}).map(([priority, cnt]) => (
                        <div key={priority} className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-xs capitalize">{priority}</span>
                          <Badge variant={getStatusBadgeVariant(priority === "critical" || priority === "high" ? "critical" : priority)} className="text-xs">{cnt as number}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
              <Card data-testid="card-capa-table">
                <CardHeader>
                  <CardTitle className="text-base">Recent Corrective Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>CAPA #</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Target Date</TableHead>
                        <TableHead>Verified</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(capaData?.recentCapas ?? []).map((capa) => (
                        <TableRow key={capa.id} data-testid={`row-capa-${capa.id}`}>
                          <TableCell className="font-mono text-xs">{capa.capaNumber}</TableCell>
                          <TableCell><Badge variant="outline" className="text-xs capitalize">{capa.type}</Badge></TableCell>
                          <TableCell className="max-w-xs truncate text-xs">{capa.nonconformityDescription}</TableCell>
                          <TableCell><Badge variant={getStatusBadgeVariant(capa.priority === "critical" || capa.priority === "high" ? "critical" : capa.priority)} className="text-xs capitalize">{capa.priority}</Badge></TableCell>
                          <TableCell><Badge variant={getStatusBadgeVariant(capa.status)} className="text-xs">{capa.status.replace(/_/g, " ")}</Badge></TableCell>
                          <TableCell className="text-xs">{formatDate(capa.targetCompletionDate ?? undefined)}</TableCell>
                          <TableCell>{capa.effectivenessConfirmed ? <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <span className="text-xs text-muted-foreground">-</span>}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="bcdr" data-testid="tab-content-bcdr">
          {bcdrLoading ? <LoadingSkeleton /> : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card data-testid="card-bcdr-plans">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">BC/DR Plans</CardTitle>
                    <Shield className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{bcdrData?.totalPlans ?? 0}</p>
                    <div className="flex items-center gap-2 flex-wrap mt-1">
                      {Object.entries(bcdrData?.plansByType ?? {}).map(([type, cnt]) => (
                        <Badge key={type} variant="outline" className="text-xs uppercase">{type}: {cnt as number}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                <Card data-testid="card-bcdr-tests">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Test Exercises</CardTitle>
                    <ServerCrash className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{bcdrData?.totalTests ?? 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">{bcdrData?.overdueTests ?? 0} overdue</p>
                  </CardContent>
                </Card>
                <Card data-testid="card-rto-compliance">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">RTO Compliance</CardTitle>
                    <Target className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{bcdrData?.rtoComplianceRate ?? 0}%</p>
                    <Progress value={bcdrData?.rtoComplianceRate ?? 0} className="h-1.5 mt-2" />
                  </CardContent>
                </Card>
                <Card data-testid="card-avg-rto-rpo">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg RTO / RPO</CardTitle>
                    <Clock className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{bcdrData?.avgRtoAchieved ?? 0}h / {bcdrData?.avgRpoAchieved ?? 0}h</p>
                    <p className="text-xs text-muted-foreground mt-1">Achieved in tests</p>
                  </CardContent>
                </Card>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card data-testid="card-bcdr-plans-table">
                  <CardHeader>
                    <CardTitle className="text-base">BC/DR Plans</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Plan</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>RTO</TableHead>
                          <TableHead>RPO</TableHead>
                          <TableHead>Last Test</TableHead>
                          <TableHead>Next Test</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(bcdrData?.plans ?? []).map((plan) => (
                          <TableRow key={plan.id} data-testid={`row-plan-${plan.id}`}>
                            <TableCell className="text-xs font-medium">{plan.planName}</TableCell>
                            <TableCell><Badge variant="outline" className="text-xs uppercase">{plan.planType}</Badge></TableCell>
                            <TableCell className="text-xs">{plan.rto ?? "-"}h</TableCell>
                            <TableCell className="text-xs">{plan.rpo ?? "-"}h</TableCell>
                            <TableCell className="text-xs">{formatDate(plan.lastTestDate ?? undefined)}</TableCell>
                            <TableCell className="text-xs">{formatDate(plan.nextTestDate ?? undefined)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
                <Card data-testid="card-bcdr-tests-table">
                  <CardHeader>
                    <CardTitle className="text-base">Recent Test Exercises</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Test</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>RTO</TableHead>
                          <TableHead>RPO</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(bcdrData?.recentTests ?? []).map((test) => (
                          <TableRow key={test.id} data-testid={`row-test-${test.id}`}>
                            <TableCell className="text-xs font-medium">{test.testName}</TableCell>
                            <TableCell><Badge variant="outline" className="text-xs">{test.testType.replace(/_/g, " ")}</Badge></TableCell>
                            <TableCell className="text-xs">{formatDate(test.testDate)}</TableCell>
                            <TableCell><Badge variant={getStatusBadgeVariant(test.status === "passed" || test.status === "passed_with_findings" ? "completed" : test.status)} className="text-xs">{test.status.replace(/_/g, " ")}</Badge></TableCell>
                            <TableCell className="text-xs">{test.rtoAchieved ?? "-"}h</TableCell>
                            <TableCell className="text-xs">{test.rpoAchieved ?? "-"}h</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="competence" data-testid="tab-content-competence">
          {competenceLoading ? <LoadingSkeleton /> : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card data-testid="card-completion-rate">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                    <BookOpen className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{competenceData?.completionRate ?? 0}%</p>
                    <Progress value={competenceData?.completionRate ?? 0} className="h-1.5 mt-2" />
                  </CardContent>
                </Card>
                <Card data-testid="card-total-assignments">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
                    <Users className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{competenceData?.totalAssignments ?? 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">{competenceData?.completedAssignments ?? 0} completed</p>
                  </CardContent>
                </Card>
                <Card data-testid="card-overdue-training">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Overdue</CardTitle>
                    <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{competenceData?.overdueAssignments ?? 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">Assignments past due</p>
                  </CardContent>
                </Card>
                <Card data-testid="card-training-by-status">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">By Status</CardTitle>
                    <Activity className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1">
                      {Object.entries(competenceData?.byStatus ?? {}).map(([status, cnt]) => (
                        <div key={status} className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-xs capitalize">{status.replace(/_/g, " ")}</span>
                          <Badge variant={getStatusBadgeVariant(status)} className="text-xs">{cnt as number}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
              {Object.keys(competenceData?.byModuleType ?? {}).length > 0 && (
                <Card data-testid="card-training-by-type">
                  <CardHeader>
                    <CardTitle className="text-base">Training by Module Type</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                      {Object.entries(competenceData?.byModuleType ?? {}).map(([type, cnt]) => (
                        <div key={type} className="text-center p-3 rounded-md border">
                          <p className="text-lg font-bold">{cnt as number}</p>
                          <p className="text-xs text-muted-foreground capitalize">{type.replace(/_/g, " ")}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="documents" data-testid="tab-content-documents">
          {docControlLoading ? <LoadingSkeleton /> : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card data-testid="card-total-documents">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
                    <FolderCheck className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{docControlData?.totalDocuments ?? 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">{docControlData?.versionControlled ?? 0} version controlled</p>
                  </CardContent>
                </Card>
                <Card data-testid="card-review-compliance">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Review Compliance</CardTitle>
                    <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{docControlData?.reviewCompliance ?? 0}%</p>
                    <Progress value={docControlData?.reviewCompliance ?? 0} className="h-1.5 mt-2" />
                  </CardContent>
                </Card>
                <Card data-testid="card-overdue-reviews">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Overdue Reviews</CardTitle>
                    <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{docControlData?.overdueReviews ?? 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">Require immediate attention</p>
                  </CardContent>
                </Card>
                <Card data-testid="card-doc-by-status">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">By Status</CardTitle>
                    <FileCheck className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1">
                      {Object.entries(docControlData?.byStatus ?? {}).map(([status, cnt]) => (
                        <div key={status} className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-xs capitalize">{status.replace(/_/g, " ")}</span>
                          <Badge variant={getStatusBadgeVariant(status)} className="text-xs">{cnt as number}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
              <Card data-testid="card-recent-docs">
                <CardHeader>
                  <CardTitle className="text-base">Recently Updated Documents</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Document</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Version</TableHead>
                        <TableHead>Updated</TableHead>
                        <TableHead>Next Review</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(docControlData?.recentUpdates ?? []).map((doc) => (
                        <TableRow key={doc.id} data-testid={`row-doc-${doc.id}`}>
                          <TableCell className="text-xs font-medium max-w-xs truncate">{doc.title}</TableCell>
                          <TableCell><Badge variant={getStatusBadgeVariant(doc.status)} className="text-xs capitalize">{doc.status.replace(/_/g, " ")}</Badge></TableCell>
                          <TableCell className="text-xs font-mono">{doc.version ?? "-"}</TableCell>
                          <TableCell className="text-xs">{formatDate(doc.updatedAt ?? undefined)}</TableCell>
                          <TableCell className="text-xs">{formatDate(doc.nextReviewDate ?? undefined)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="chain" data-testid="tab-content-chain">
          {chainStatsQuery.isLoading ? (
            <LoadingSkeleton />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card data-testid="card-total-chains">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Chains</CardTitle>
                    <Link className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{chainStats?.totalChains ?? 0}</div>
                  </CardContent>
                </Card>
                <Card data-testid="card-total-entries">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
                    <Hash className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{chainStats?.totalEntries ?? 0}</div>
                  </CardContent>
                </Card>
                <Card data-testid="card-verified-chains">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Verified Chains</CardTitle>
                    <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{chainStats?.verifiedChains ?? 0}</div>
                  </CardContent>
                </Card>
                <Card data-testid="card-anchored-entries">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Blockchain Anchored</CardTitle>
                    <Anchor className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{chainStats?.anchoredEntries ?? 0}</div>
                  </CardContent>
                </Card>
              </div>

              <Card data-testid="card-verification-history">
                <CardHeader>
                  <CardTitle className="text-base">Verification History</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Verification ID</TableHead>
                        <TableHead>Chain ID</TableHead>
                        <TableHead>Entries Verified</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Verified At</TableHead>
                        <TableHead>Verified By</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {verifications.map((v: any) => (
                        <TableRow key={v.verificationId} data-testid={`row-verification-${v.verificationId}`}>
                          <TableCell className="text-xs font-mono">{v.verificationId}</TableCell>
                          <TableCell className="text-xs font-mono">{v.chainId}</TableCell>
                          <TableCell className="text-xs">{v.entriesVerified ?? 0}</TableCell>
                          <TableCell>
                            <Badge variant={v.status?.toLowerCase() === "intact" ? "default" : "destructive"} className="text-xs capitalize">
                              {v.status ?? "Unknown"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">{v.method ?? "-"}</TableCell>
                          <TableCell className="text-xs">{formatDate(v.verifiedAt)}</TableCell>
                          <TableCell className="text-xs">{v.verifiedBy ?? "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="effectiveness" data-testid="tab-content-effectiveness">
          {effectivenessSummaryQuery.isLoading ? (
            <LoadingSkeleton />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <Card data-testid="card-total-controls">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Controls</CardTitle>
                    <BarChart3 className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{effectivenessSummary?.totalControls ?? 0}</div>
                  </CardContent>
                </Card>
                <Card data-testid="card-effective-count">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Effective</CardTitle>
                    <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{effectivenessSummary?.effectiveCount ?? 0}</div>
                  </CardContent>
                </Card>
                <Card data-testid="card-partial-count">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Partially Effective</CardTitle>
                    <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{effectivenessSummary?.partialCount ?? 0}</div>
                  </CardContent>
                </Card>
                <Card data-testid="card-ineffective-count">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Ineffective</CardTitle>
                    <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-600 dark:text-red-400">{effectivenessSummary?.ineffectiveCount ?? 0}</div>
                  </CardContent>
                </Card>
                <Card data-testid="card-overall-effectiveness">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Overall</CardTitle>
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{effectivenessSummary?.overallEffectivenessPercent ?? 0}%</div>
                    <Progress value={effectivenessSummary?.overallEffectivenessPercent ?? 0} className="h-2 mt-2" />
                  </CardContent>
                </Card>
              </div>

              <Card data-testid="card-rollups-table">
                <CardHeader>
                  <CardTitle className="text-base">Control Effectiveness Rollups</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Control</TableHead>
                        <TableHead>Framework</TableHead>
                        <TableHead>Total Tests</TableHead>
                        <TableHead>Passed</TableHead>
                        <TableHead>Failed</TableHead>
                        <TableHead>Effectiveness %</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Sample Method</TableHead>
                        <TableHead>Locked</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rollups.map((r: any) => (
                        <TableRow key={r.rollupId} data-testid={`row-rollup-${r.rollupId}`}>
                          <TableCell className="text-xs font-medium">{r.controlName ?? r.controlId}</TableCell>
                          <TableCell className="text-xs">{r.framework ?? "-"}</TableCell>
                          <TableCell className="text-xs">{r.totalTests ?? 0}</TableCell>
                          <TableCell className="text-xs text-emerald-600 dark:text-emerald-400">{r.passed ?? 0}</TableCell>
                          <TableCell className="text-xs text-red-600 dark:text-red-400">{r.failed ?? 0}</TableCell>
                          <TableCell className="text-xs font-medium">{r.effectivenessPercent ?? 0}%</TableCell>
                          <TableCell>
                            <Badge variant={
                              r.status?.toLowerCase() === "effective" ? "default" :
                              r.status?.toLowerCase() === "partially_effective" ? "secondary" :
                              r.status?.toLowerCase() === "ineffective" ? "destructive" : "outline"
                            } className="text-xs capitalize">
                              {(r.status ?? "not_tested").replace(/_/g, " ")}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">{r.sampleMethod ?? "-"}</TableCell>
                          <TableCell>
                            <Badge variant={r.locked ? "default" : "outline"} className="text-xs">
                              {r.locked ? "Locked" : "Open"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="auditor-requests" data-testid="tab-content-auditor-requests">
          {auditorRequestsStatsQuery.isLoading ? (
            <LoadingSkeleton />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card data-testid="card-total-requests">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
                    <MailCheck className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{requestStats?.totalRequests ?? 0}</div>
                  </CardContent>
                </Card>
                <Card data-testid="card-open-requests">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Open</CardTitle>
                    <Clock className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{requestStats?.openCount ?? 0}</div>
                  </CardContent>
                </Card>
                <Card data-testid="card-overdue-requests">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Overdue</CardTitle>
                    <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${(requestStats?.overdueCount ?? 0) > 0 ? "text-red-600 dark:text-red-400" : ""}`}>
                      {requestStats?.overdueCount ?? 0}
                    </div>
                  </CardContent>
                </Card>
                <Card data-testid="card-sla-compliance">
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">SLA Compliance</CardTitle>
                    <Target className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{requestStats?.slaCompliancePercent ?? 0}%</div>
                    <Progress value={requestStats?.slaCompliancePercent ?? 0} className="h-2 mt-2" />
                  </CardContent>
                </Card>
              </div>

              <Card data-testid="card-auditor-requests-table">
                <CardHeader>
                  <CardTitle className="text-base">Auditor Evidence Requests</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Request #</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>ISO Clause</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Assigned To</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Responses</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {auditorRequests.map((req: any) => (
                        <TableRow key={req.id} data-testid={`row-request-${req.id}`}>
                          <TableCell className="text-xs font-mono">{req.requestNumber ?? req.id}</TableCell>
                          <TableCell className="text-xs font-medium max-w-xs truncate">{req.title}</TableCell>
                          <TableCell className="text-xs">{req.isoClause ?? "-"}</TableCell>
                          <TableCell>
                            <Badge variant={
                              req.priority?.toLowerCase() === "critical" ? "destructive" :
                              req.priority?.toLowerCase() === "high" ? "destructive" :
                              req.priority?.toLowerCase() === "medium" ? "secondary" : "outline"
                            } className="text-xs capitalize">
                              {req.priority ?? "normal"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={
                              req.status?.toLowerCase() === "accepted" ? "default" :
                              req.status?.toLowerCase() === "open" ? "secondary" :
                              req.status?.toLowerCase() === "in_progress" ? "secondary" :
                              req.status?.toLowerCase() === "overdue" ? "destructive" :
                              req.status?.toLowerCase() === "rejected" ? "destructive" : "outline"
                            } className="text-xs capitalize">
                              {(req.status ?? "pending").replace(/_/g, " ")}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">{req.assignedTo ?? "-"}</TableCell>
                          <TableCell className="text-xs">{formatDate(req.dueDate)}</TableCell>
                          <TableCell className="text-xs">{req.responseCount ?? 0}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
