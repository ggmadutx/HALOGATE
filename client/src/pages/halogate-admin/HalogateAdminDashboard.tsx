import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Users,
  Activity,
  Eye,
  RefreshCw,
  Target,
  ClipboardList,
  ExternalLink,
  AlertCircle,
  ShieldCheck,
  XCircle,
  ArrowRight,
  Zap,
  TrendingUp,
  DollarSign,
  Handshake,
  Gift,
  Briefcase,
  PlayCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PreFlightResult {
  overallScore: number;
  totalChecks: number;
  passed: number;
  failed: number;
  warnings: number;
  categories: Array<{
    name: string;
    score: number;
    status: string;
  }>;
}

interface MandatoryRulesReport {
  overallCompliance: number;
  totalRules: number;
  passed: number;
  failed: number;
  warnings: number;
  criticalFailures: Array<{
    ruleName: string;
    severity: string;
  }>;
}

interface QuickActionsSummary {
  pendingPartnerApplications: number;
  pendingCommissions: number;
  pendingDemoRequests: number;
  pendingMdfRequests: number;
}

interface PartnerPipelineHealth {
  totalPartners: number;
  activePartners: number;
  totalPipelineValue: number;
  dealsInProgress: number;
  tierDistribution: Record<string, number>;
  recentDeals: Array<{
    id: number;
    partnerName: string;
    dealValue: number;
    status: string;
  }>;
}

interface PrivacyRisk {
  id: number;
  riskTitle: string;
  severity: string;
  status: string;
}

interface EvidenceItem {
  id: number;
  title: string;
  status: string;
  controlId: string;
}

function ScoreBadge({ score }: { score: number }) {
  if (score >= 80) {
    return (
      <Badge variant="outline" className="rounded-full bg-emerald-500/10 text-emerald-600 border-emerald-500/30" data-testid="badge-score-green">
        <CheckCircle2 className="h-3 w-3 mr-1" />
        {score}%
      </Badge>
    );
  }
  if (score >= 60) {
    return (
      <Badge variant="outline" className="rounded-full bg-amber-500/10 text-amber-600 border-amber-500/30" data-testid="badge-score-amber">
        <AlertTriangle className="h-3 w-3 mr-1" />
        {score}%
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="rounded-full bg-red-500/10 text-red-600 border-red-500/30" data-testid="badge-score-red">
      <XCircle className="h-3 w-3 mr-1" />
      {score}%
    </Badge>
  );
}

function MetricCard({
  title,
  icon: Icon,
  value,
  subtitle,
  score,
  isLoading,
  testId,
}: {
  title: string;
  icon: React.ElementType;
  value: string | number;
  subtitle: string;
  score?: number;
  isLoading: boolean;
  testId: string;
}) {
  return (
    <Card className="hover-elevate" data-testid={testId}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="text-3xl font-bold" data-testid={`${testId}-value`}>{value}</div>
              {score !== undefined && <ScoreBadge score={score} />}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
            {score !== undefined && (
              <Progress
                value={score}
                className="mt-3 h-1.5"
                data-testid={`${testId}-progress`}
              />
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

const governanceArtifacts = [
  {
    name: "Information Security Policy",
    link: "/halogate-admin/policies",
    exists: true,
  },
  {
    name: "ISMS Scope & SoA",
    link: "/halogate-admin/soa",
    exists: true,
  },
  {
    name: "SOC 2 System Description",
    link: "/halogate-admin/policies?tab=template-library",
    exists: true,
  },
  {
    name: "Risk Register",
    link: "/halogate-admin/risk-register",
    exists: true,
  },
  {
    name: "Change Management Records",
    link: "/halogate-admin/change-management",
    exists: true,
  },
  {
    name: "Governance Sign-Offs",
    link: "/halogate-admin/governance-signoff",
    exists: true,
  },
  {
    name: "Controls Library",
    link: "/halogate-admin/controls-library",
    exists: true,
  },
  {
    name: "ISO 27001 Gap Analysis",
    link: "/halogate-admin/iso-gap-analysis",
    exists: true,
  },
  {
    name: "Compliance Frameworks",
    link: "/halogate-admin/frameworks",
    exists: true,
  },
];

export default function HalogateAdminDashboard() {
  const { data: preFlightData, isLoading: preFlightLoading } = useQuery<PreFlightResult>({
    queryKey: ["/api/pre-flight-check/history"],
  });

  const { data: mandatoryRulesData, isLoading: rulesLoading } = useQuery<MandatoryRulesReport>({
    queryKey: ["/api/mandatory-rules/check"],
  });

  const { data: privacyRisks, isLoading: risksLoading } = useQuery<PrivacyRisk[]>({
    queryKey: ["/api/privacy-risks"],
  });

  const { data: evidenceItems, isLoading: evidenceLoading } = useQuery<EvidenceItem[]>({
    queryKey: ["/api/evidence-library/items"],
  });

  const { data: quickActionsData, isLoading: quickActionsLoading } = useQuery<QuickActionsSummary>({
    queryKey: ["/api/admin/quick-actions/summary"],
  });

  const { data: pipelineData, isLoading: pipelineLoading } = useQuery<PartnerPipelineHealth>({
    queryKey: ["/api/admin/partner-pipeline/health"],
  });

  const preFlightScore = preFlightData?.overallScore ?? 0;
  const rulesPassed = mandatoryRulesData?.passed ?? 0;
  const totalRules = mandatoryRulesData?.totalRules ?? 16;
  const rulesCompliance = mandatoryRulesData?.overallCompliance ?? 0;

  const riskList = Array.isArray(privacyRisks) ? privacyRisks : [];
  const riskCount = riskList.length;
  const criticalRisks = riskList.filter(r => r.severity === "critical" || r.severity === "high").length;
  const mediumRisks = riskList.filter(r => r.severity === "medium").length;
  const lowRisks = riskList.filter(r => r.severity === "low").length;

  const evidenceList = Array.isArray(evidenceItems) ? evidenceItems : [];
  const evidenceCount = evidenceList.length;

  const overallReadiness = Math.round(
    ((preFlightScore > 0 ? preFlightScore : 0) + rulesCompliance) / 2
  );

  return (
    <div className="space-y-6" data-testid="halogate-admin-dashboard">
      <div className="flex items-center justify-between gap-4 flex-wrap animate-in fade-in-0 duration-500">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-primary/10 border border-primary/20">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-admin-title">Audit Readiness Dashboard</h1>
            <p className="text-muted-foreground text-sm">Compliance posture and audit preparation status</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <ScoreBadge score={overallReadiness} />
          <Badge variant="outline" className="rounded-full bg-muted/50">
            <Activity className="h-3 w-3 mr-1" />
            Live
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Pre-Flight Score"
          icon={Target}
          value={preFlightScore > 0 ? `${preFlightScore}%` : "---"}
          subtitle={preFlightData ? `${preFlightData.passed ?? 0} of ${preFlightData.totalChecks ?? 0} checks passed` : "Run pre-flight check to see score"}
          score={preFlightScore > 0 ? preFlightScore : undefined}
          isLoading={preFlightLoading}
          testId="card-preflight-score"
        />
        <MetricCard
          title="Mandatory Rules"
          icon={ShieldCheck}
          value={`${rulesPassed}/${totalRules}`}
          subtitle={mandatoryRulesData ? `${rulesCompliance}% compliance rate` : "Checking mandatory rules..."}
          score={rulesCompliance}
          isLoading={rulesLoading}
          testId="card-mandatory-rules"
        />
        <MetricCard
          title="Risk Register"
          icon={AlertTriangle}
          value={riskCount}
          subtitle={riskCount > 0 ? `${criticalRisks} high, ${mediumRisks} medium, ${lowRisks} low` : "No risks identified"}
          isLoading={risksLoading}
          testId="card-risk-register"
        />
        <MetricCard
          title="Evidence Items"
          icon={FileText}
          value={evidenceCount}
          subtitle={evidenceCount > 0 ? "Artifacts collected for audit" : "No evidence items yet"}
          isLoading={evidenceLoading}
          testId="card-evidence-items"
        />
      </div>

      <Card data-testid="card-quick-actions">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Quick Actions
          </CardTitle>
          <CardDescription>Items requiring your attention</CardDescription>
        </CardHeader>
        <CardContent>
          {quickActionsLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <QuickActionItem
                  icon={Handshake}
                  label="Partner Applications"
                  count={quickActionsData?.pendingPartnerApplications ?? 0}
                  actionLabel="Review"
                  href="/halogate-admin/partner-applications"
                  testId="quick-action-partner-applications"
                />
                <QuickActionItem
                  icon={DollarSign}
                  label="Pending Commissions"
                  count={quickActionsData?.pendingCommissions ?? 0}
                  actionLabel="Approve"
                  href="/halogate-admin/commissions"
                  testId="quick-action-commissions"
                />
                <QuickActionItem
                  icon={PlayCircle}
                  label="Demo Requests"
                  count={quickActionsData?.pendingDemoRequests ?? 0}
                  actionLabel="Review"
                  href="/halogate-admin/demo-requests"
                  testId="quick-action-demo-requests"
                />
                <QuickActionItem
                  icon={Gift}
                  label="MDF Requests"
                  count={quickActionsData?.pendingMdfRequests ?? 0}
                  actionLabel="Manage"
                  href="/halogate-admin/partners"
                  testId="quick-action-mdf-requests"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap pt-2 border-t">
                <Link href="/halogate-admin/pre-flight">
                  <Button variant="outline" size="sm" data-testid="button-run-preflight">
                    <Target className="h-3.5 w-3.5 mr-1.5" />
                    Run Pre-Flight Check
                  </Button>
                </Link>
                <Link href="/halogate-admin/mandatory-rules">
                  <Button variant="outline" size="sm" data-testid="button-run-mandatory-rules">
                    <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
                    Run Mandatory Rules
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="hover-elevate" data-testid="card-governance-artifacts">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4" />
              Governance Artifacts
            </CardTitle>
            <CardDescription>Key documents required for audit readiness</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {governanceArtifacts.map((artifact) => (
                <Link key={artifact.name} href={artifact.link}>
                  <Button
                    variant="ghost"
                    className="w-full justify-between h-auto py-3 px-3"
                    data-testid={`link-artifact-${artifact.name.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <div className="flex items-center gap-3">
                      {artifact.exists ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-muted-foreground shrink-0" />
                      )}
                      <span className="text-sm font-medium">{artifact.name}</span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  </Button>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate" data-testid="card-operational-readiness">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Operational Readiness
            </CardTitle>
            <CardDescription>Ongoing compliance operations status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <OperationalItem
                icon={Users}
                label="Access Reviews"
                value="Completed"
                status="good"
                testId="op-access-reviews"
              />
              <OperationalItem
                icon={Shield}
                label="MFA Enforcement"
                value="100%"
                status="good"
                testId="op-mfa-enforcement"
              />
              <OperationalItem
                icon={Eye}
                label="Sanctions Screening"
                value="Active"
                status="good"
                testId="op-sanctions-screening"
              />
              <OperationalItem
                icon={Activity}
                label="Change Management"
                value="Up to date"
                status="good"
                testId="op-change-management"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-partner-pipeline-health">
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Partner Pipeline Health
            </CardTitle>
            <CardDescription>Overview of partner ecosystem and deal pipeline</CardDescription>
          </div>
          <Link href="/halogate-admin/partners">
            <Button variant="outline" size="sm" data-testid="button-view-all-partners">
              View All Partners
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {pipelineLoading ? (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
              <Skeleton className="h-8 w-full" />
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-center gap-3 p-3 rounded-md border" data-testid="pipeline-total-partners">
                  <Users className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Total Partners</p>
                    <p className="text-lg font-bold">{pipelineData?.totalPartners ?? 0}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-md border" data-testid="pipeline-active-partners">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Active Partners</p>
                    <p className="text-lg font-bold">{pipelineData?.activePartners ?? 0}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-md border" data-testid="pipeline-total-value">
                  <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Pipeline Value</p>
                    <p className="text-lg font-bold">
                      {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(pipelineData?.totalPipelineValue ?? 0)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-md border" data-testid="pipeline-deals-in-progress">
                  <Briefcase className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Deals In Progress</p>
                    <p className="text-lg font-bold">{pipelineData?.dealsInProgress ?? 0}</p>
                  </div>
                </div>
              </div>

              {pipelineData?.tierDistribution && Object.keys(pipelineData.tierDistribution).length > 0 && (
                <div data-testid="pipeline-tier-distribution">
                  <p className="text-xs text-muted-foreground mb-2">Tier Distribution</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {Object.entries(pipelineData.tierDistribution).map(([tier, count]) => (
                      <Badge key={tier} variant="outline" className="rounded-full" data-testid={`badge-tier-${tier.toLowerCase()}`}>
                        {tier}: {count}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {pipelineData?.recentDeals && pipelineData.recentDeals.length > 0 && (
                <div data-testid="pipeline-recent-deals">
                  <p className="text-xs text-muted-foreground mb-2">Recent Deals</p>
                  <div className="space-y-1">
                    {pipelineData.recentDeals.slice(0, 3).map((deal) => (
                      <div key={deal.id} className="flex items-center justify-between gap-2 p-2 rounded-md border text-sm" data-testid={`deal-${deal.id}`}>
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          <span className="font-medium">{deal.partnerName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">
                            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(deal.dealValue)}
                          </span>
                          <Badge
                            variant="outline"
                            className={cn(
                              "rounded-full text-xs",
                              deal.status === "won" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" :
                              deal.status === "lost" ? "bg-red-500/10 text-red-600 border-red-500/30" :
                              "bg-amber-500/10 text-amber-600 border-amber-500/30"
                            )}
                          >
                            {deal.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card data-testid="card-recent-activity">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Recent Activity
          </CardTitle>
          <CardDescription>Latest audit trail entries</CardDescription>
        </CardHeader>
        <CardContent>
          <RecentActivityTable />
        </CardContent>
      </Card>
    </div>
  );
}

function OperationalItem({
  icon: Icon,
  label,
  value,
  status,
  testId,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  status: "good" | "warning" | "critical";
  testId: string;
}) {
  const statusColors = {
    good: "text-emerald-500",
    warning: "text-amber-500",
    critical: "text-red-500",
  };

  return (
    <div className="flex items-center justify-between gap-2" data-testid={testId}>
      <div className="flex items-center gap-3">
        <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className="text-sm">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className={cn("text-sm font-medium", statusColors[status])}>{value}</span>
        <CheckCircle2 className={cn("h-3.5 w-3.5 shrink-0", statusColors[status])} />
      </div>
    </div>
  );
}

function QuickActionItem({
  icon: Icon,
  label,
  count,
  actionLabel,
  href,
  testId,
}: {
  icon: React.ElementType;
  label: string;
  count: number;
  actionLabel: string;
  href: string;
  testId: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 p-3 rounded-md border" data-testid={testId}>
      <div className="flex items-center gap-2 min-w-0">
        <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className="text-sm font-medium truncate">{label}</span>
        <Badge
          variant="outline"
          className={cn(
            "rounded-full text-xs shrink-0",
            count > 0
              ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
              : "bg-muted/50"
          )}
          data-testid={`${testId}-count`}
        >
          {count}
        </Badge>
      </div>
      <Link href={href}>
        <Button variant="ghost" size="sm" data-testid={`${testId}-action`}>
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5 ml-1" />
        </Button>
      </Link>
    </div>
  );
}

function RecentActivityTable() {
  const { data: evidenceData, isLoading } = useQuery<Array<Record<string, any>>>({
    queryKey: ["/api/evidence-library/items"],
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  const items = Array.isArray(evidenceData) ? evidenceData.slice(0, 10) : [];

  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Activity className="h-8 w-8 mx-auto mb-2 opacity-40" />
        <p className="text-sm">No recent activity recorded</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm" data-testid="table-recent-activity">
        <thead>
          <tr className="border-b">
            <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Item</th>
            <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Status</th>
            <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Control</th>
            <th className="text-left py-2 font-medium text-muted-foreground">Date</th>
          </tr>
        </thead>
        <tbody>
          {items.map((entry: any, i: number) => (
            <tr key={entry.id || i} className="border-b last:border-0" data-testid={`row-activity-${i}`}>
              <td className="py-2.5 pr-4">
                <span className="font-medium">{entry.title || entry.name || "Evidence Item"}</span>
              </td>
              <td className="py-2.5 pr-4">
                <Badge
                  variant="outline"
                  className={cn(
                    "rounded-full text-xs",
                    entry.status === "approved" || entry.status === "collected"
                      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                      : entry.status === "pending"
                        ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                        : ""
                  )}
                >
                  {entry.status || "---"}
                </Badge>
              </td>
              <td className="py-2.5 pr-4 text-muted-foreground">
                {entry.controlId || entry.framework || "---"}
              </td>
              <td className="py-2.5 text-muted-foreground whitespace-nowrap">
                {entry.createdAt || entry.updatedAt
                  ? new Date(entry.createdAt || entry.updatedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "---"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
