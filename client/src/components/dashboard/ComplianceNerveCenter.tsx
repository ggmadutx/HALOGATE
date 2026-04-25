import { useQuery } from "@tanstack/react-query";
import { differenceInDays } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  Shield,
  Target,
  AlertTriangle,
  FileSearch,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowRight,
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  Zap,
  Leaf,
} from "lucide-react";
import { getFreshnessState } from "@/lib/colorUtils";

interface NerveCenterData {
  openRisks: number;
  totalControls: number;
  openIncidents: number;
  activeDsars: number;
  maturityScore: number;
  policyGaps: number;
  breachedDsars: number;
  criticalRisks: number;
}

function MetricCard({
  title,
  value,
  icon: Icon,
  href,
  trend,
  status,
  subtitle,
}: {
  title: string;
  value: number | string;
  icon: any;
  href: string;
  trend?: "up" | "down" | "neutral";
  status?: "healthy" | "warning" | "critical";
  subtitle?: string;
}) {
  const statusColors = {
    healthy: "text-green-500",
    warning: "text-amber-500",
    critical: "text-red-500",
  };

  const statusBg = {
    healthy: "bg-green-500/10",
    warning: "bg-amber-500/10",
    critical: "bg-red-500/10",
  };

  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;

  return (
    <Link href={href}>
      <div
        className="group relative p-4 rounded-xl border bg-card hover-elevate transition-all cursor-pointer"
        data-testid={`nerve-metric-${title.toLowerCase().replace(/\s+/g, "-")}`}
      >
        <div className="flex items-start justify-between mb-3">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-lg ${status ? statusBg[status] : "bg-muted"}`}
          >
            <Icon
              className={`h-4 w-4 ${status ? statusColors[status] : "text-muted-foreground"}`}
            />
          </div>
          {trend && (
            <TrendIcon
              className={`h-3.5 w-3.5 ${trend === "up" ? "text-green-500" : trend === "down" ? "text-red-500" : "text-muted-foreground"}`}
            />
          )}
        </div>
        <div className="space-y-1">
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          <p className="text-xs font-medium text-muted-foreground">{title}</p>
          {subtitle && <p className="text-[10px] text-muted-foreground/70">{subtitle}</p>}
        </div>
        <ArrowRight className="absolute bottom-4 right-4 h-3.5 w-3.5 text-muted-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </Link>
  );
}

function MiniSparkline({ data, color = "primary" }: { data: number[]; color?: string }) {
  if (data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 80;
  const height = 24;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      width={width}
      height={height}
      className="inline-block ml-2"
      viewBox={`0 0 ${width} ${height}`}
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-primary/60"
      />
    </svg>
  );
}

export function ComplianceNerveCenter() {
  const { data: counts, isLoading } = useQuery<NerveCenterData>({
    queryKey: ["/api/insights/cross-feature-counts"],
    staleTime: 30000,
  });

  const { data: evidenceItems } = useQuery<any[]>({
    queryKey: ["/api/evidence-library/items"],
    staleTime: 60000,
  });

  if (isLoading) {
    return (
      <Card data-testid="nerve-center-loading">
        <CardHeader className="pb-3">
          <Skeleton className="h-5 w-48" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const data = counts || {
    openRisks: 0,
    totalControls: 0,
    openIncidents: 0,
    activeDsars: 0,
    maturityScore: 0,
    policyGaps: 0,
    breachedDsars: 0,
    criticalRisks: 0,
  };

  const overallHealth =
    data.criticalRisks === 0 && data.breachedDsars === 0 && data.openIncidents <= 2
      ? "healthy"
      : data.criticalRisks > 3 || data.breachedDsars > 2
        ? "critical"
        : "warning";

  const freshnessStats =
    evidenceItems && evidenceItems.length > 0
      ? (() => {
          const counts = { fresh: 0, aging: 0, stale: 0, expired: 0 };
          for (const item of evidenceItems) {
            if (!item.uploadedAt) continue;
            const days = differenceInDays(new Date(), new Date(item.uploadedAt));
            counts[getFreshnessState(days)]++;
          }
          const total = counts.fresh + counts.aging + counts.stale + counts.expired;
          if (total === 0) return null;
          return {
            ...counts,
            total,
            freshPct: Math.round((counts.fresh / total) * 100),
            agingPct: Math.round((counts.aging / total) * 100),
            stalePct: Math.round((counts.stale / total) * 100),
            expiredPct: Math.round((counts.expired / total) * 100),
          };
        })()
      : null;

  const healthLabel = { healthy: "Healthy", warning: "Needs Attention", critical: "Critical" };
  const healthColor = { healthy: "bg-green-500", warning: "bg-amber-500", critical: "bg-red-500" };

  return (
    <Card className="border-primary/10" data-testid="compliance-nerve-center">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Compliance Nerve Center</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${healthColor[overallHealth]} animate-pulse`} />
            <Badge variant="outline" className="text-xs" data-testid="badge-overall-health">
              {healthLabel[overallHealth]}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard
            title="Open Risks"
            value={data.openRisks}
            icon={Target}
            href="/assessment-hub?tab=risk"
            status={data.openRisks > 10 ? "critical" : data.openRisks > 5 ? "warning" : "healthy"}
            subtitle={data.criticalRisks > 0 ? `${data.criticalRisks} critical` : undefined}
          />
          <MetricCard
            title="Controls"
            value={data.totalControls}
            icon={Shield}
            href="/controls-library"
            status="healthy"
            trend="up"
          />
          <MetricCard
            title="Open Incidents"
            value={data.openIncidents}
            icon={AlertTriangle}
            href="/incident-hub"
            status={
              data.openIncidents > 5 ? "critical" : data.openIncidents > 2 ? "warning" : "healthy"
            }
          />
          <MetricCard
            title="Active DSARs"
            value={data.activeDsars}
            icon={FileSearch}
            href="/sovereign/rights"
            status={
              data.breachedDsars > 0 ? "critical" : data.activeDsars > 5 ? "warning" : "healthy"
            }
            subtitle={data.breachedDsars > 0 ? `${data.breachedDsars} breached SLA` : undefined}
          />
          <MetricCard
            title="Maturity Score"
            value={`${data.maturityScore}%`}
            icon={BarChart3}
            href="/maturity-assessment"
            status={
              data.maturityScore >= 70
                ? "healthy"
                : data.maturityScore >= 40
                  ? "warning"
                  : "critical"
            }
            trend={data.maturityScore >= 50 ? "up" : "neutral"}
          />
          <MetricCard
            title="Policy Gaps"
            value={data.policyGaps}
            icon={XCircle}
            href="/compliance-gap-assessment"
            status={data.policyGaps > 5 ? "warning" : "healthy"}
          />
          <MetricCard
            title="Breached SLAs"
            value={data.breachedDsars}
            icon={Clock}
            href="/sovereign/rights"
            status={data.breachedDsars > 0 ? "critical" : "healthy"}
          />
          <MetricCard
            title="Critical Risks"
            value={data.criticalRisks}
            icon={Zap}
            href="/assessment-hub?tab=risk"
            status={data.criticalRisks > 0 ? "critical" : "healthy"}
          />
        </div>

        {overallHealth !== "healthy" && (
          <div
            className="mt-4 p-3 rounded-lg bg-muted/50 border border-border/50"
            data-testid="nerve-center-alert"
          >
            <div className="flex items-center gap-2 text-sm">
              <AlertTriangle
                className={`h-4 w-4 ${overallHealth === "critical" ? "text-red-500" : "text-amber-500"}`}
              />
              <span className="font-medium">
                {overallHealth === "critical"
                  ? "Immediate attention required — critical risks or breached SLAs detected"
                  : "Some areas need review — check warnings above"}
              </span>
            </div>
          </div>
        )}

        {freshnessStats && (
          <div className="mt-4 space-y-2 pt-4 border-t" data-testid="freshness-distribution">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Leaf className="h-3.5 w-3.5 text-emerald-500" />
                Evidence Freshness
              </p>
              <span className="text-xs text-muted-foreground">{freshnessStats.total} items</span>
            </div>
            <div className="flex h-2 rounded-full overflow-hidden gap-0.5">
              {freshnessStats.fresh > 0 && (
                <div
                  className="bg-emerald-500 transition-all"
                  style={{ width: `${freshnessStats.freshPct}%` }}
                  title={`Fresh: ${freshnessStats.fresh}`}
                />
              )}
              {freshnessStats.aging > 0 && (
                <div
                  className="bg-amber-500 transition-all"
                  style={{ width: `${freshnessStats.agingPct}%` }}
                  title={`Aging: ${freshnessStats.aging}`}
                />
              )}
              {freshnessStats.stale > 0 && (
                <div
                  className="bg-orange-500 transition-all"
                  style={{ width: `${freshnessStats.stalePct}%` }}
                  title={`Stale: ${freshnessStats.stale}`}
                />
              )}
              {freshnessStats.expired > 0 && (
                <div
                  className="bg-red-500 transition-all"
                  style={{ width: `${freshnessStats.expiredPct}%` }}
                  title={`Expired: ${freshnessStats.expired}`}
                />
              )}
            </div>
            <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                Fresh {freshnessStats.fresh}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                Aging {freshnessStats.aging}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-orange-500 inline-block" />
                Stale {freshnessStats.stale}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                Expired {freshnessStats.expired}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
