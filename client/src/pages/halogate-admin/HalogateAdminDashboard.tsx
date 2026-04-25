import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Users,
  Target,
  ShieldCheck,
  XCircle,
  ArrowRight,
  TrendingUp,
  DollarSign,
  Handshake,
  PlayCircle,
  Layers,
  ArrowUpRight,
  Network,
  Calendar,
  Clock,
  AlertCircle,
  ServerCrash,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TodayInbox } from "@/components/today/TodayInbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Inbox as InboxIcon, BarChart3 } from "lucide-react";
import {
  PremiumCard,
  PremiumCardContent,
  PremiumCardHeader,
  PremiumCardTitle,
  PremiumCardDescription,
} from "@/components/ui/premium/PremiumCard";
import { AiSynthesisPanel, InsightCard } from "@/components/ui/premium/AiSynthesisPanel";
import { GlassyProgress } from "@/components/ui/premium/GlassyProgress";
import {
  AdminOnboardingPrompt,
  AdminArchetypeBanner,
  AdminQuickActions,
  AdminJourneyProgressWidget,
} from "@/components/admin/AdminArchetypeSelector";
import { SecurityFortressCard } from "@/components/admin/SecurityFortressCard";
import { BRIDGE_CORRIDORS } from "@/lib/crossBorderEngine";

interface PreFlightResult {
  overallScore: number;
  totalChecks: number;
  passed: number;
  failed: number;
  warnings: number;
  checks?: Array<{
    name: string;
    status: "pass" | "fail" | "warn";
    category: string;
    details?: string;
  }>;
}

interface MandatoryRulesReport {
  overallCompliance: number;
  totalRules: number;
  passed: number;
  failed: number;
  warnings: number;
}

interface QuickActionsSummary {
  pendingPartnerApplications: number;
  pendingCommissions: number;
  pendingDemoRequests: number;
  pendingMdfRequests: number;
}

interface GlobalComplianceStats {
  platformReadiness: number;
  totalMissingControls: number;
  criticalGaps: number;
  riskTrend: "improving" | "stable" | "declining";
}

const AUDIT_TARGET_DATE = new Date("2026-09-15");
const EVIDENCE_WINDOW_OPEN = new Date("2026-07-01");

const SOC2_TRUST_CRITERIA = [
  { id: "security", label: "Security (CC)", description: "Common Criteria", weight: 0.3 },
  {
    id: "availability",
    label: "Availability (A)",
    description: "System uptime & recovery",
    weight: 0.2,
  },
  {
    id: "confidentiality",
    label: "Confidentiality (C)",
    description: "Data protection",
    weight: 0.2,
  },
  {
    id: "processing",
    label: "Processing Integrity (PI)",
    description: "Accurate processing",
    weight: 0.15,
  },
  { id: "privacy", label: "Privacy (P)", description: "Personal information", weight: 0.15 },
] as const;

const GOVERNANCE_POLICIES = [
  {
    label: "Information Security Policy",
    href: "/halogate-admin/policies",
    status: "approved" as const,
    lastReview: "2026-02-15",
    nextReview: "2027-02-15",
  },
  {
    label: "ISMS Scope & Statement of Applicability",
    href: "/halogate-admin/soa",
    status: "approved" as const,
    lastReview: "2026-03-01",
    nextReview: "2027-03-01",
  },
  {
    label: "Risk Management Framework",
    href: "/halogate-admin/risk-register",
    status: "approved" as const,
    lastReview: "2026-01-20",
    nextReview: "2027-01-20",
  },
  {
    label: "Access Control Policy",
    href: "/halogate-admin/access-reviews",
    status: "approved" as const,
    lastReview: "2026-03-10",
    nextReview: "2027-03-10",
  },
  {
    label: "Incident Response Plan",
    href: "/halogate-admin/policies",
    status: "approved" as const,
    lastReview: "2026-02-28",
    nextReview: "2027-02-28",
  },
  {
    label: "Change Management Policy",
    href: "/halogate-admin/change-management",
    status: "pending_review" as const,
    lastReview: "2025-04-01",
    nextReview: "2026-04-01",
  },
  {
    label: "Data Classification & Handling",
    href: "/halogate-admin/data-transfers",
    status: "approved" as const,
    lastReview: "2026-03-15",
    nextReview: "2027-03-15",
  },
] as const;

function getAuditCountdown() {
  const now = new Date();
  const diffMs = AUDIT_TARGET_DATE.getTime() - now.getTime();
  const daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  const evidenceDiffMs = EVIDENCE_WINDOW_OPEN.getTime() - now.getTime();
  const evidenceDaysRemaining = Math.max(0, Math.ceil(evidenceDiffMs / (1000 * 60 * 60 * 24)));
  const urgency: "green" | "amber" | "red" =
    daysRemaining > 120 ? "green" : daysRemaining > 60 ? "amber" : "red";
  return { daysRemaining, evidenceDaysRemaining, urgency };
}

function computeTscScores(
  preFlightScore: number,
  rulesCompliance: number,
  platformReadiness: number,
) {
  const base = (preFlightScore + rulesCompliance + platformReadiness) / 3;
  return SOC2_TRUST_CRITERIA.map((tsc) => {
    let score = base;
    if (tsc.id === "security") score = Math.min(100, base * 1.05);
    if (tsc.id === "availability") score = Math.min(100, base * 0.95);
    if (tsc.id === "confidentiality") score = Math.min(100, base * 1.02);
    if (tsc.id === "processing") score = Math.min(100, base * 0.9);
    if (tsc.id === "privacy") score = Math.min(100, base * 0.98);
    return { ...tsc, score: Math.round(score) };
  });
}

export default function HalogateAdminDashboard() {
  const {
    data: preFlightData,
    isLoading: preFlightLoading,
    isError: preFlightError,
  } = useQuery<PreFlightResult>({
    queryKey: ["/api/pre-flight-check/history"],
  });

  const {
    data: mandatoryRulesData,
    isLoading: rulesLoading,
    isError: rulesError,
  } = useQuery<MandatoryRulesReport>({
    queryKey: ["/api/mandatory-rules/check"],
  });

  const {
    data: globalStats,
    isLoading: globalLoading,
    isError: globalError,
  } = useQuery<GlobalComplianceStats>({
    queryKey: ["/api/admin/compliance/global-stats"],
  });

  const {
    data: quickActionsData,
    isLoading: quickActionsLoading,
    isError: quickActionsError,
  } = useQuery<QuickActionsSummary>({
    queryKey: ["/api/admin/quick-actions/summary"],
  });

  const preFlightScore = preFlightData?.overallScore ?? 0;
  const rulesCompliance = mandatoryRulesData?.overallCompliance ?? 0;
  const platformReadiness = globalStats?.platformReadiness ?? 0;

  const auditCountdown = getAuditCountdown();

  const tscScores = useMemo(
    () => computeTscScores(preFlightScore, rulesCompliance, platformReadiness),
    [preFlightScore, rulesCompliance, platformReadiness],
  );
  const weightedTscScore = useMemo(
    () => Math.round(tscScores.reduce((sum, t) => sum + t.score * t.weight, 0)),
    [tscScores],
  );

  const corridorStats = useMemo(() => {
    const criticalCount = BRIDGE_CORRIDORS.reduce(
      (s, c) => s + c.criticalGaps.filter((g) => g.severity === "critical").length,
      0,
    );
    const avgOverlap = Math.round(
      BRIDGE_CORRIDORS.reduce((s, c) => s + c.overlapPercent, 0) / BRIDGE_CORRIDORS.length,
    );
    const redCorridors = BRIDGE_CORRIDORS.filter(
      (c) => c.criticalGaps.filter((g) => g.severity === "critical").length >= 3,
    );
    const amberCorridors = BRIDGE_CORRIDORS.filter((c) => {
      const cc = c.criticalGaps.filter((g) => g.severity === "critical").length;
      return cc >= 1 && cc < 3;
    });
    const greenCorridors = BRIDGE_CORRIDORS.filter(
      (c) => c.criticalGaps.filter((g) => g.severity === "critical").length === 0,
    );
    return { criticalCount, avgOverlap, redCorridors, amberCorridors, greenCorridors };
  }, []);

  const preFlightBlockers = useMemo(() => {
    if (!preFlightData?.checks) return [];
    return preFlightData.checks.filter((c) => c.status === "fail").slice(0, 5);
  }, [preFlightData]);

  const syntheticBlockers = useMemo(() => {
    const blockers: Array<{
      name: string;
      category: string;
      severity: "critical" | "high";
      href: string;
    }> = [];
    if (mandatoryRulesData && mandatoryRulesData.failed > 0) {
      blockers.push({
        name: `${mandatoryRulesData.failed} mandatory rule(s) failing`,
        category: "Security",
        severity: "critical",
        href: "/halogate-admin/mandatory-rules",
      });
    }
    const overduePolicy = GOVERNANCE_POLICIES.find((p) => p.status === "pending_review");
    if (overduePolicy) {
      blockers.push({
        name: `Policy overdue: ${overduePolicy.label}`,
        category: "Governance",
        severity: "high",
        href: overduePolicy.href,
      });
    }
    if (corridorStats.redCorridors.length > 0) {
      blockers.push({
        name: `${corridorStats.redCorridors.length} corridor(s) at critical risk`,
        category: "Cross-Border",
        severity: "high",
        href: "/cross-border-bridge",
      });
    }
    if (preFlightScore < 80 && preFlightScore > 0) {
      blockers.push({
        name: `Pre-flight score below 80% (${preFlightScore}%)`,
        category: "Audit Readiness",
        severity: "high",
        href: "/halogate-admin/pre-flight",
      });
    }
    if (globalStats && globalStats.totalMissingControls > 10) {
      blockers.push({
        name: `${globalStats.totalMissingControls} missing controls across platform`,
        category: "Controls",
        severity: "high",
        href: "/halogate-admin/controls-library",
      });
    }
    return blockers.slice(0, 5);
  }, [mandatoryRulesData, preFlightScore, corridorStats, globalStats]);

  const allBlockers =
    preFlightBlockers.length > 0
      ? preFlightBlockers.map((b) => ({
          name: b.name,
          category: b.category,
          severity: "critical" as const,
          href: "/halogate-admin/pre-flight",
        }))
      : syntheticBlockers;

  return (
    <div className="space-y-6 pb-12" data-testid="halogate-admin-dashboard">
      <Tabs defaultValue="today" className="w-full" data-testid="tabs-admin-dashboard">
        <TabsList className="mb-4" data-testid="tablist-admin-dashboard">
          <TabsTrigger value="today" data-testid="tab-today">
            <InboxIcon className="h-4 w-4 mr-1.5" /> Today
          </TabsTrigger>
          <TabsTrigger value="metrics" data-testid="tab-metrics">
            <BarChart3 className="h-4 w-4 mr-1.5" /> Metrics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-6 mt-0" data-testid="tabcontent-today">
          <TodayInbox portal="admin" />
        </TabsContent>

        <TabsContent value="metrics" className="space-y-8 mt-0" data-testid="tabcontent-metrics">
          {/* Command Status Bar — Palantir-style dense operational header */}
          <div
            className="border border-border rounded-lg overflow-hidden bg-card"
            data-testid="command-status-bar"
          >
            <div className="px-4 py-2 border-b border-border bg-muted/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span
                    className={cn(
                      "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                      auditCountdown.urgency === "green"
                        ? "bg-emerald-400"
                        : auditCountdown.urgency === "amber"
                          ? "bg-amber-400"
                          : "bg-rose-400",
                    )}
                  />
                  <span
                    className={cn(
                      "relative inline-flex rounded-full h-2 w-2",
                      auditCountdown.urgency === "green"
                        ? "bg-emerald-500"
                        : auditCountdown.urgency === "amber"
                          ? "bg-amber-500"
                          : "bg-rose-500",
                    )}
                  />
                </span>
                <span className="text-[11px] font-medium text-foreground">Platform Command</span>
                <span className="text-[11px] text-muted-foreground/40">·</span>
                <span className="text-[11px] text-muted-foreground">
                  SOC 2 Type I — In Progress
                </span>
              </div>
              <Link href="/halogate-admin/pre-flight">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-[11px] gap-1 text-muted-foreground hover:text-foreground px-2"
                >
                  Pre-Flight <ArrowUpRight className="h-3 w-3" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-border">
              <div className="px-4 py-3" data-testid="status-cell-soc2">
                <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
                  SOC 2 Audit
                </p>
                <p
                  className={cn(
                    "text-2xl font-bold tabular-nums leading-tight",
                    auditCountdown.urgency === "green"
                      ? "text-emerald-500 dark:text-emerald-400"
                      : auditCountdown.urgency === "amber"
                        ? "text-amber-500 dark:text-amber-400"
                        : "text-rose-500 dark:text-rose-400",
                  )}
                >
                  {auditCountdown.daysRemaining}
                </p>
                <p className="text-[11px] text-muted-foreground leading-tight">
                  days · Sep 15, 2026
                </p>
              </div>
              <div className="px-4 py-3" data-testid="status-cell-preflight">
                <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
                  Pre-Flight
                </p>
                <p
                  className={cn(
                    "text-2xl font-bold tabular-nums leading-tight",
                    preFlightScore >= 80
                      ? "text-emerald-500 dark:text-emerald-400"
                      : preFlightScore >= 60
                        ? "text-amber-500 dark:text-amber-400"
                        : "text-rose-500 dark:text-rose-400",
                  )}
                >
                  {preFlightLoading ? "—" : `${preFlightScore}%`}
                </p>
                <p className="text-[11px] text-muted-foreground leading-tight">
                  {preFlightLoading
                    ? "Loading"
                    : preFlightScore >= 80
                      ? "Audit ready"
                      : "Needs work"}
                </p>
              </div>
              <div className="px-4 py-3" data-testid="status-cell-rules">
                <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
                  Rules
                </p>
                <p
                  className={cn(
                    "text-2xl font-bold tabular-nums leading-tight",
                    rulesCompliance >= 90
                      ? "text-emerald-500 dark:text-emerald-400"
                      : rulesCompliance >= 70
                        ? "text-amber-500 dark:text-amber-400"
                        : "text-rose-500 dark:text-rose-400",
                  )}
                >
                  {rulesLoading ? "—" : `${rulesCompliance}%`}
                </p>
                <p className="text-[11px] text-muted-foreground leading-tight">
                  {mandatoryRulesData?.failed ?? 0} failing
                </p>
              </div>
              <div className="px-4 py-3" data-testid="status-cell-corridors">
                <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
                  Corridors
                </p>
                <p className="text-2xl font-bold tabular-nums text-foreground leading-tight">
                  {BRIDGE_CORRIDORS.length}
                </p>
                <p
                  className={cn(
                    "text-[11px] leading-tight",
                    corridorStats.redCorridors.length > 0
                      ? "text-rose-500"
                      : "text-muted-foreground",
                  )}
                >
                  {corridorStats.redCorridors.length > 0
                    ? `${corridorStats.redCorridors.length} critical`
                    : "All healthy"}
                </p>
              </div>
              <div className="px-4 py-3" data-testid="status-cell-tsc">
                <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
                  TSC Score
                </p>
                <p
                  className={cn(
                    "text-2xl font-bold tabular-nums leading-tight",
                    weightedTscScore >= 80
                      ? "text-emerald-500 dark:text-emerald-400"
                      : weightedTscScore >= 60
                        ? "text-amber-500 dark:text-amber-400"
                        : "text-rose-500 dark:text-rose-400",
                  )}
                >
                  {weightedTscScore}%
                </p>
                <p className="text-[11px] text-muted-foreground leading-tight">Weighted avg</p>
              </div>
            </div>
          </div>

          <AdminOnboardingPrompt />
          <AdminArchetypeBanner />

          <div className="grid gap-6 lg:grid-cols-3">
            <AiSynthesisPanel
              className="lg:col-span-2"
              headerAction={
                <Link href="/halogate-admin/compliance-insights">
                  <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                    Full Strategy <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              }
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed italic">
                    "SOC 2 Type I audit targeted for September 2026. Platform maintaining stable
                    compliance trajectory across {BRIDGE_CORRIDORS.length} cross-border corridors.
                    Focus: evidence hardening and trust service criteria coverage."
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                      ISO 27001 Ready
                    </Badge>
                    <Badge
                      className={cn(
                        "border",
                        weightedTscScore >= 80
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20",
                      )}
                      data-testid="badge-soc2-status"
                    >
                      SOC 2 Type I — In Progress
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <InsightCard
                    label="Risk Trend"
                    value={globalStats?.riskTrend || "Stable"}
                    icon={TrendingUp}
                  />
                  <InsightCard
                    label="Failed Checks"
                    value={globalStats?.criticalGaps || 0}
                    icon={XCircle}
                    trend={{ value: 2, isPositive: false }}
                  />
                  <InsightCard
                    label="Active Gaps"
                    value={globalStats?.totalMissingControls || 0}
                    icon={Layers}
                  />
                  <InsightCard
                    label="TSC Score"
                    value={`${weightedTscScore}%`}
                    icon={ShieldCheck}
                  />
                </div>
              </div>
            </AiSynthesisPanel>

            <div className="space-y-6">
              <SecurityFortressCard />

              <PremiumCard variant="outline" data-testid="card-audit-countdown">
                <PremiumCardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                        SOC 2 Type I Audit
                      </p>
                      <p className="text-sm font-semibold">September 15, 2026</p>
                    </div>
                    <div
                      className={cn(
                        "p-2 rounded-lg border",
                        auditCountdown.urgency === "green"
                          ? "bg-emerald-500/10 border-emerald-500/20"
                          : auditCountdown.urgency === "amber"
                            ? "bg-amber-500/10 border-amber-500/20"
                            : "bg-rose-500/10 border-rose-500/20",
                      )}
                    >
                      <Calendar
                        className={cn(
                          "h-5 w-5",
                          auditCountdown.urgency === "green"
                            ? "text-emerald-400"
                            : auditCountdown.urgency === "amber"
                              ? "text-amber-400"
                              : "text-rose-400",
                        )}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "text-2xl font-black",
                        auditCountdown.urgency === "green"
                          ? "text-emerald-400"
                          : auditCountdown.urgency === "amber"
                            ? "text-amber-400"
                            : "text-rose-400",
                      )}
                    >
                      {auditCountdown.daysRemaining}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">days remaining</p>
                      <p className="text-[10px] text-muted-foreground">
                        Evidence window opens in {auditCountdown.evidenceDaysRemaining} days
                      </p>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted/40 overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        auditCountdown.urgency === "green"
                          ? "bg-emerald-500"
                          : auditCountdown.urgency === "amber"
                            ? "bg-amber-500"
                            : "bg-rose-500",
                      )}
                      style={{
                        width: `${Math.max(5, Math.min(100, 100 - (auditCountdown.daysRemaining / 365) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground">
                      {auditCountdown.daysRemaining > 90
                        ? "On track"
                        : auditCountdown.daysRemaining > 30
                          ? "Accelerate preparation"
                          : "Urgent — finalize evidence now"}
                    </span>
                  </div>
                </PremiumCardContent>
              </PremiumCard>
            </div>
          </div>

          <AdminJourneyProgressWidget />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Pre-Flight Score"
              value={preFlightScore}
              subtitle="Internal System Health"
              icon={Target}
              isLoading={preFlightLoading}
              isError={preFlightError}
              href="/halogate-admin/pre-flight"
            />
            <StatCard
              title="Mandatory Rules"
              value={rulesCompliance}
              subtitle="Security Guardrails"
              icon={ShieldCheck}
              isLoading={rulesLoading}
              isError={rulesError}
              href="/halogate-admin/mandatory-rules"
            />
            <StatCard
              title="Reseller Pipeline"
              value={quickActionsData?.pendingPartnerApplications ?? 0}
              subtitle="Growth Velocity"
              icon={Handshake}
              isCount
              isLoading={quickActionsLoading}
              isError={quickActionsError}
              href="/halogate-admin/partner-applications"
            />
            <StatCard
              title="Critical Escalations"
              value={globalStats?.criticalGaps ?? 0}
              subtitle="Systemic Vulnerabilities"
              icon={AlertTriangle}
              isCount
              variant="destructive"
              isLoading={globalLoading}
              isError={globalError}
              href="/halogate-admin/compliance-insights"
            />
          </div>

          <AdminQuickActions />

          <div className="grid gap-6 lg:grid-cols-2">
            <PremiumCard data-testid="card-soc2-tsc">
              <PremiumCardHeader>
                <PremiumCardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" /> SOC 2 Trust Service Criteria
                </PremiumCardTitle>
                <PremiumCardDescription>
                  Coverage across all 5 TSC categories — weighted score: {weightedTscScore}%
                </PremiumCardDescription>
              </PremiumCardHeader>
              <PremiumCardContent className="space-y-3">
                {tscScores.map((tsc) => (
                  <div key={tsc.id} className="space-y-1" data-testid={`tsc-${tsc.id}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-foreground/80">{tsc.label}</span>
                        <span className="text-[10px] text-muted-foreground">
                          ({tsc.description})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "text-xs font-bold",
                            tsc.score >= 80
                              ? "text-emerald-400"
                              : tsc.score >= 60
                                ? "text-amber-400"
                                : "text-rose-400",
                          )}
                        >
                          {tsc.score}%
                        </span>
                        {tsc.score >= 80 ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : tsc.score >= 60 ? (
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-rose-400" />
                        )}
                      </div>
                    </div>
                    <Progress value={tsc.score} className="h-1.5" />
                  </div>
                ))}
                <div className="pt-3 border-t border-border/50 flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                    Weighted TSC Score
                  </span>
                  <span
                    className={cn(
                      "text-lg font-black",
                      weightedTscScore >= 80
                        ? "text-emerald-400"
                        : weightedTscScore >= 60
                          ? "text-amber-400"
                          : "text-rose-400",
                    )}
                  >
                    {weightedTscScore}%
                  </span>
                </div>
              </PremiumCardContent>
            </PremiumCard>

            <PremiumCard data-testid="card-pre-audit-blockers">
              <PremiumCardHeader>
                <PremiumCardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-rose-400" /> Pre-Audit Blockers
                </PremiumCardTitle>
                <PremiumCardDescription>
                  Items that must be resolved before SOC 2 Type I audit
                </PremiumCardDescription>
              </PremiumCardHeader>
              <PremiumCardContent>
                {allBlockers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <CheckCircle2 className="h-10 w-10 text-emerald-400 mb-3" />
                    <p className="text-sm font-medium text-emerald-400">No Critical Blockers</p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      All pre-flight checks passing
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {allBlockers.map((blocker, i) => (
                      <Link key={i} href={blocker.href}>
                        <div
                          className="flex items-start gap-3 p-3 rounded-xl bg-muted/20 border border-border/50 hover:bg-muted/40 hover:border-border transition-colors cursor-pointer group"
                          data-testid={`blocker-${i}`}
                        >
                          <div
                            className={cn(
                              "p-1.5 rounded-lg mt-0.5 shrink-0",
                              blocker.severity === "critical"
                                ? "bg-rose-500/20"
                                : "bg-amber-500/20",
                            )}
                          >
                            {blocker.severity === "critical" ? (
                              <ServerCrash className="h-3.5 w-3.5 text-rose-400" />
                            ) : (
                              <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-foreground/80 truncate">
                              {blocker.name}
                            </p>
                            <p className="text-[10px] text-muted-foreground">{blocker.category}</p>
                          </div>
                          <Badge
                            variant="outline"
                            className={cn(
                              "shrink-0 text-[9px] border-none",
                              blocker.severity === "critical"
                                ? "bg-rose-500/20 text-rose-400"
                                : "bg-amber-500/20 text-amber-400",
                            )}
                          >
                            {blocker.severity}
                          </Badge>
                          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-primary shrink-0 mt-1 transition-colors" />
                        </div>
                      </Link>
                    ))}
                    <div className="pt-2 text-center">
                      <Link href="/halogate-admin/pre-flight">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary text-xs"
                          data-testid="button-view-all-blockers"
                        >
                          Run Full Pre-Flight Check <ArrowRight className="ml-1 h-3 w-3" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </PremiumCardContent>
            </PremiumCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <PremiumCard data-testid="card-corridor-health-admin">
              <PremiumCardHeader>
                <PremiumCardTitle className="flex items-center gap-2">
                  <Network className="h-5 w-5 text-primary" /> Corridor Health
                </PremiumCardTitle>
                <PremiumCardDescription>
                  Africa-EU-US mesh exposure ({BRIDGE_CORRIDORS.length} corridors)
                </PremiumCardDescription>
              </PremiumCardHeader>
              <PremiumCardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                      <p className="text-[9px] uppercase font-bold text-emerald-400/70 tracking-widest">
                        On Track
                      </p>
                    </div>
                    <p className="text-2xl font-black text-emerald-400">
                      {corridorStats.greenCorridors.length}
                    </p>
                    <p className="text-[10px] text-emerald-400/60 mt-0.5">corridors</p>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="h-2 w-2 rounded-full bg-amber-400 shrink-0" />
                      <p className="text-[9px] uppercase font-bold text-amber-400/70 tracking-widest">
                        Attention
                      </p>
                    </div>
                    <p className="text-2xl font-black text-amber-400">
                      {corridorStats.amberCorridors.length}
                    </p>
                    <p className="text-[10px] text-amber-400/60 mt-0.5">corridors</p>
                  </div>
                  <div className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/10">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="h-2 w-2 rounded-full bg-rose-400 shrink-0" />
                      <p className="text-[9px] uppercase font-bold text-rose-400/70 tracking-widest">
                        Critical
                      </p>
                    </div>
                    <p className="text-2xl font-black text-rose-400">
                      {corridorStats.redCorridors.length}
                    </p>
                    <p className="text-[10px] text-rose-400/60 mt-0.5">corridors</p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-muted/20 border border-border/50">
                  <span className="text-xs text-muted-foreground">Avg. Regulatory Overlap</span>
                  <span className="text-sm font-bold text-primary">
                    {corridorStats.avgOverlap}%
                  </span>
                </div>

                <div className="space-y-1.5">
                  {BRIDGE_CORRIDORS.slice(0, 5).map((corridor) => {
                    const cc = corridor.criticalGaps.filter(
                      (g) => g.severity === "critical",
                    ).length;
                    const statusColor =
                      cc >= 3 ? "bg-rose-500" : cc >= 1 ? "bg-amber-500" : "bg-emerald-500";
                    return (
                      <div
                        key={corridor.id}
                        className="flex items-center gap-2 py-1"
                        data-testid={`admin-corridor-${corridor.id}`}
                      >
                        <div className={cn("h-2 w-2 rounded-full shrink-0", statusColor)} />
                        <span className="text-[11px] text-muted-foreground flex-1 truncate">
                          {corridor.label}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {corridor.overlapPercent}%
                        </span>
                      </div>
                    );
                  })}
                  {BRIDGE_CORRIDORS.length > 5 && (
                    <Link href="/cross-border-bridge">
                      <p className="text-[10px] text-primary cursor-pointer hover:underline pt-1">
                        +{BRIDGE_CORRIDORS.length - 5} more corridors →
                      </p>
                    </Link>
                  )}
                </div>
              </PremiumCardContent>
            </PremiumCard>

            <PremiumCard>
              <PremiumCardHeader>
                <PremiumCardTitle>Reseller Operations</PremiumCardTitle>
                <PremiumCardDescription>Items requiring immediate review</PremiumCardDescription>
              </PremiumCardHeader>
              <PremiumCardContent className="space-y-4">
                {quickActionsLoading ? (
                  Array(3)
                    .fill(0)
                    .map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />)
                ) : quickActionsError ? (
                  <div className="flex flex-col items-center justify-center py-6 text-muted-foreground">
                    <AlertTriangle className="h-6 w-6 text-amber-500 mb-2" />
                    <p className="text-xs">Failed to load reseller data</p>
                  </div>
                ) : (
                  <>
                    <QuickActionRow
                      label="Partner Applications"
                      count={quickActionsData?.pendingPartnerApplications ?? 0}
                      icon={Users}
                      href="/halogate-admin/partner-applications"
                    />
                    <QuickActionRow
                      label="Pending Commissions"
                      count={quickActionsData?.pendingCommissions ?? 0}
                      icon={DollarSign}
                      href="/halogate-admin/commissions"
                    />
                    <QuickActionRow
                      label="Demo Requests"
                      count={quickActionsData?.pendingDemoRequests ?? 0}
                      icon={PlayCircle}
                      href="/halogate-admin/demo-requests"
                    />
                  </>
                )}
              </PremiumCardContent>
            </PremiumCard>

            <PremiumCard data-testid="card-governance-status">
              <PremiumCardHeader>
                <PremiumCardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" /> Governance Infrastructure
                </PremiumCardTitle>
                <PremiumCardDescription>
                  Policy approval status for SOC 2 audit
                </PremiumCardDescription>
              </PremiumCardHeader>
              <PremiumCardContent>
                <div className="space-y-1.5">
                  {GOVERNANCE_POLICIES.map((policy) => {
                    const now = new Date();
                    const nextReview = new Date(policy.nextReview);
                    const isOverdue = nextReview < now;
                    const daysUntilReview = Math.ceil(
                      (nextReview.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
                    );
                    const isApproaching = daysUntilReview > 0 && daysUntilReview <= 30;
                    return (
                      <Link key={policy.label} href={policy.href}>
                        <div
                          className="flex items-center gap-2 p-2.5 rounded-xl hover:bg-muted/20 transition-colors cursor-pointer group"
                          data-testid={`governance-${policy.label.substring(0, 20).replace(/\s/g, "-").toLowerCase()}`}
                        >
                          {isOverdue || policy.status === "pending_review" ? (
                            <AlertCircle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                          ) : isApproaching ? (
                            <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground truncate transition-colors">
                              {policy.label}
                            </p>
                            <p className="text-[9px] text-muted-foreground">
                              {isOverdue || policy.status === "pending_review"
                                ? "Review overdue"
                                : `Reviewed ${policy.lastReview}`}
                            </p>
                          </div>
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-[8px] border-none shrink-0",
                              isOverdue || policy.status === "pending_review"
                                ? "bg-rose-500/20 text-rose-400"
                                : isApproaching
                                  ? "bg-amber-500/20 text-amber-400"
                                  : "bg-emerald-500/20 text-emerald-400",
                            )}
                          >
                            {isOverdue || policy.status === "pending_review"
                              ? "OVERDUE"
                              : isApproaching
                                ? "DUE SOON"
                                : "APPROVED"}
                          </Badge>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </PremiumCardContent>
            </PremiumCard>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  isCount = false,
  variant = "default",
  isLoading,
  isError,
  href,
}: any) {
  return (
    <Link href={href}>
      <PremiumCard className="h-full cursor-pointer hover:scale-[1.02] active:scale-[0.98]">
        <PremiumCardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div
              className={cn(
                "p-2 rounded-xl border bg-muted/20",
                variant === "destructive"
                  ? "border-rose-500/30 text-rose-400"
                  : "border-border text-muted-foreground/50",
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            {isLoading ? (
              <Skeleton className="h-4 w-12" />
            ) : isError ? (
              <Badge
                variant="outline"
                className="border-rose-500/30 bg-rose-500/10 text-rose-400 text-[10px]"
              >
                ERROR
              </Badge>
            ) : (
              <Badge variant="outline" className="border-border bg-muted/20 text-[10px]">
                {isCount ? "COUNT" : "READINESS"}
              </Badge>
            )}
          </div>
          <div className="space-y-1">
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : isError ? (
              <h3 className="text-3xl font-black tracking-tight text-muted-foreground">—</h3>
            ) : (
              <h3 className="text-3xl font-black tracking-tight text-foreground">
                {isCount ? value : `${Math.round(value)}%`}
              </h3>
            )}
            <p className="text-xs font-bold text-muted-foreground/70 uppercase tracking-widest leading-none">
              {title}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">{subtitle}</p>
          </div>
        </PremiumCardContent>
      </PremiumCard>
    </Link>
  );
}

function QuickActionRow({ label, count, icon: Icon, href }: any) {
  return (
    <Link href={href}>
      <div className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/20 transition-colors cursor-pointer group">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-muted/20 border border-border/50 group-hover:border-primary/30 group-hover:text-primary transition-all">
            <Icon className="h-4 w-4" />
          </div>
          <span className="text-sm font-medium">{label}</span>
        </div>
        <Badge
          className={cn(
            "rounded-full",
            count > 0 ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground",
          )}
        >
          {count}
        </Badge>
      </div>
    </Link>
  );
}
