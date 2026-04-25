import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  DollarSign,
  RefreshCw,
  Shield,
  Sparkles,
  Target,
  Zap,
  ChevronDown,
  ChevronUp,
  FileCheck,
  Bot,
} from "lucide-react";
import { useBridge } from "@/hooks/useBridge";
import {
  FRAMEWORK_METADATA,
  type Jurisdiction,
  type SharedControl,
  type CriticalGap,
} from "@/lib/crossBorderEngine";

const JURISDICTION_MULTIPLIER: Record<string, number> = {
  GDPR: 4.0,
  EU_AI_Act: 7.0,
  MiCA: 3.5,
  DORA: 3.0,
  POPIA: 2.0,
  NDPA: 1.5,
  Kenya_DPA: 1.5,
  ISO_27001: 1.0,
  NIST: 1.0,
  GLBA: 2.5,
  HIPAA: 3.0,
};

const SEVERITY_SCORES: Record<string, { likelihood: number; impact: number }> = {
  critical: { likelihood: 0.9, impact: 10 },
  high: { likelihood: 0.7, impact: 7 },
  medium: { likelihood: 0.5, impact: 4 },
};

function computeRiskScore(gap: CriticalGap): number {
  const sev = SEVERITY_SCORES[gap.severity] ?? SEVERITY_SCORES.medium;
  const jm = JURISDICTION_MULTIPLIER[gap.targetFramework] ?? 1.0;
  return Math.round(sev.likelihood * sev.impact * jm);
}

function riskLabel(score: number): { text: string; cls: string } {
  if (score >= 50) return { text: "Extreme", cls: "bg-red-600 text-white" };
  if (score >= 30) return { text: "High", cls: "bg-red-500/15 text-red-600 border-red-500/30" };
  if (score >= 15)
    return { text: "Medium", cls: "bg-amber-500/15 text-amber-600 border-amber-500/30" };
  return { text: "Low", cls: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30" };
}

function PulseRing({ percent, label }: { percent: number; label: string }) {
  const radius = 54;
  const stroke = 8;
  const circumference = 2 * Math.PI * radius;
  const filled = (percent / 100) * circumference;
  const color =
    percent >= 70 ? "text-emerald-500" : percent >= 50 ? "text-amber-500" : "text-red-500";

  return (
    <div className="flex flex-col items-center gap-3" data-testid="pulse-ring">
      <div className="relative w-[140px] h-[140px]">
        <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-muted/20"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            strokeDasharray={`${filled} ${circumference - filled}`}
            strokeLinecap="round"
            className={cn(color, "transition-all duration-700")}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold tabular-nums" data-testid="pulse-percent">
            {percent}%
          </span>
          <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
            Synced
          </span>
        </div>
      </div>
      <p className="text-sm font-medium text-center" data-testid="pulse-label">
        {label}
      </p>
    </div>
  );
}

type HeatmapStatus = "green" | "yellow" | "red" | "neutral";

interface HeatmapCell {
  framework: string;
  shortName: string;
  flag: string;
  status: HeatmapStatus;
  note: string;
}

function FrameworkHeatmap({ cells }: { cells: HeatmapCell[] }) {
  const statusConfig: Record<
    HeatmapStatus,
    { bg: string; border: string; icon: typeof CheckCircle2; label: string }
  > = {
    green: {
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30",
      icon: CheckCircle2,
      label: "Anchored",
    },
    yellow: {
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
      icon: RefreshCw,
      label: "Re-validate",
    },
    red: { bg: "bg-red-500/10", border: "border-red-500/30", icon: AlertTriangle, label: "Gap" },
    neutral: { bg: "bg-muted/30", border: "border-border", icon: Shield, label: "N/A" },
  };

  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2"
      data-testid="framework-heatmap"
    >
      {cells.map((cell) => {
        const cfg = statusConfig[cell.status];
        const Icon = cfg.icon;
        return (
          <div
            key={cell.framework}
            className={cn("rounded-lg border p-3 transition-colors", cfg.bg, cfg.border)}
            data-testid={`heatmap-cell-${cell.framework.toLowerCase()}`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-sm">{cell.flag}</span>
                <span className="text-xs font-semibold">{cell.shortName}</span>
              </div>
              <Icon
                className={cn(
                  "h-3.5 w-3.5",
                  cell.status === "green"
                    ? "text-emerald-600"
                    : cell.status === "yellow"
                      ? "text-amber-600"
                      : cell.status === "red"
                        ? "text-red-600"
                        : "text-muted-foreground",
                )}
              />
            </div>
            <Badge variant="outline" className={cn("text-[9px] font-mono", cfg.bg, cfg.border)}>
              {cfg.label}
            </Badge>
            <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">{cell.note}</p>
          </div>
        );
      })}
    </div>
  );
}

function ActionFeedCard({ gap, rank }: { gap: CriticalGap; rank: number }) {
  const [expanded, setExpanded] = useState(false);
  const riskScore = computeRiskScore(gap);
  const risk = riskLabel(riskScore);

  return (
    <div className="rounded-lg border bg-card" data-testid={`action-card-${gap.id}`}>
      <button
        className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
        onClick={() => setExpanded(!expanded)}
        data-testid={`button-expand-action-${gap.id}`}
      >
        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0">
          {rank}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">{gap.gapName}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <Badge
              variant="outline"
              className={cn(
                "text-[9px] px-1.5 py-0 font-mono",
                gap.severity === "critical"
                  ? "border-red-500/40 text-red-600"
                  : "border-amber-500/40 text-amber-600",
              )}
            >
              {gap.severity}
            </Badge>
            <Badge variant="outline" className={cn("text-[9px] px-1.5 py-0 font-mono", risk.cls)}>
              <DollarSign className="h-2.5 w-2.5 mr-0.5" />
              Risk: {riskScore}
            </Badge>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="border-t p-3 space-y-3 bg-muted/5">
          <p className="text-xs text-muted-foreground">{gap.description}</p>
          <div className="rounded-lg bg-primary/5 border border-primary/20 p-2.5">
            <div className="flex items-center gap-1.5 mb-1">
              <Bot className="h-3.5 w-3.5 text-primary" />
              <span className="text-[10px] font-semibold text-primary">
                Agent Halo — Automated Action
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">{gap.automatedAction}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {gap.suggestedToolIds.map((toolId) => (
              <Badge key={toolId} variant="outline" className="text-[9px] font-mono gap-1">
                <Zap className="h-2.5 w-2.5" /> {toolId}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function GapAnalysisDashboard() {
  const { strategy, commonality, gapControls, corridorLabel, corridorSummary, state } = useBridge();
  const [sortBy, setSortBy] = useState<"severity" | "risk">("risk");

  const heatmapCells = useMemo((): HeatmapCell[] => {
    if (!corridorSummary || !state.sourceCountry || !state.targetCountry) return [];

    const allFrameworks = [
      ...new Set([...corridorSummary.sourceFrameworks, ...corridorSummary.targetFrameworks]),
    ];
    const sharedControlMap = new Map<string, SharedControl>();
    strategy?.sharedControls.forEach((sc) => {
      const parts = sc.targetRef.split(" ");
      const fwHint = parts[0];
      sharedControlMap.set(sc.controlName, sc);
    });

    const gapFrameworks = new Set(strategy?.criticalGaps.map((g) => g.targetFramework) ?? []);
    const sharedFrameworks = new Set<string>();
    strategy?.sharedControls.forEach((sc) => {
      allFrameworks.forEach((fw) => {
        const meta = FRAMEWORK_METADATA[fw];
        if (sc.targetRef.includes(meta.shortName) || sc.sourceRef.includes(meta.shortName)) {
          sharedFrameworks.add(fw);
        }
      });
    });

    return allFrameworks.map((fw) => {
      const meta = FRAMEWORK_METADATA[fw];
      const isGap = gapFrameworks.has(fw);
      const isShared = sharedFrameworks.has(fw);

      let status: HeatmapStatus;
      let note: string;
      if (isGap) {
        status = "red";
        const gap = strategy?.criticalGaps.find((g) => g.targetFramework === fw);
        note = gap?.gapName ?? "Requires new controls";
      } else if (isShared) {
        const hasPartial = strategy?.sharedControls.some(
          (sc) =>
            sc.transferability !== "full" &&
            (sc.targetRef.includes(meta.shortName) || sc.sourceRef.includes(meta.shortName)),
        );
        status = hasPartial ? "yellow" : "green";
        note = hasPartial
          ? "Controls exist — jurisdictional re-validation needed"
          : "Controls anchored and transferable";
      } else {
        const isSource = corridorSummary.sourceFrameworks.includes(fw);
        const isTarget = corridorSummary.targetFrameworks.includes(fw);
        if (isSource && !isTarget) {
          status = "green";
          note = "Source jurisdiction — already compliant";
        } else if (isTarget && !isSource) {
          status = "red";
          note = "Target framework — new compliance required";
        } else {
          status = "neutral";
          note = "Shared baseline framework";
        }
      }

      return { framework: fw, shortName: meta.shortName, flag: meta.flag, status, note };
    });
  }, [corridorSummary, strategy, state.sourceCountry, state.targetCountry]);

  const sortedGaps = useMemo(() => {
    if (!strategy) return [];
    const gaps = [...strategy.criticalGaps];
    if (sortBy === "risk") {
      gaps.sort((a, b) => computeRiskScore(b) - computeRiskScore(a));
    } else {
      const order = { critical: 0, high: 1, medium: 2 };
      gaps.sort((a, b) => order[a.severity] - order[b.severity]);
    }
    return gaps;
  }, [strategy, sortBy]);

  const totalExposure = useMemo(() => {
    if (!strategy) return 0;
    return strategy.criticalGaps.reduce((sum, g) => sum + computeRiskScore(g), 0);
  }, [strategy]);

  if (
    !state.isActive ||
    !corridorSummary ||
    state.sourceCountry?.region === state.targetCountry?.region
  ) {
    return (
      <div
        className="flex flex-col items-center justify-center py-16 text-center"
        data-testid="gap-analysis-empty"
      >
        <Target className="h-10 w-10 text-muted-foreground/40 mb-3" />
        <p className="text-sm font-medium text-muted-foreground">Select a cross-border corridor</p>
        <p className="text-xs text-muted-foreground/70 mt-1 max-w-sm">
          Use the Bridge Picker on Mission Control to select your source and target jurisdictions,
          then return here to see your Gap-to-Goal analysis.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="gap-analysis-dashboard">
      <Card data-testid="zone-a-pulse">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <PulseRing percent={commonality} label={corridorLabel} />
            <div className="flex-1 space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-center">
                  <div
                    className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums"
                    data-testid="pulse-shared-count"
                  >
                    {strategy?.sharedControls.length ??
                      corridorSummary.equivalentCount + corridorSummary.overlappingCount}
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                    Shared
                  </div>
                </div>
                <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 text-center">
                  <div
                    className="text-xl font-bold text-amber-600 dark:text-amber-400 tabular-nums"
                    data-testid="pulse-gap-count"
                  >
                    {gapControls}
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                    Gaps
                  </div>
                </div>
                <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-3 text-center">
                  <div
                    className="text-xl font-bold text-blue-600 dark:text-blue-400 tabular-nums"
                    data-testid="pulse-weeks"
                  >
                    {corridorSummary.estimatedWeeks}w
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                    Timeline
                  </div>
                </div>
              </div>
              {strategy && (
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-primary/5 border border-primary/15">
                  <Activity className="h-4 w-4 text-primary shrink-0" />
                  <span className="text-xs text-muted-foreground">{strategy.description}</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="zone-b-heatmap">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="h-4.5 w-4.5 text-blue-500" />
            Framework Bridge Heatmap
          </CardTitle>
          <div className="flex items-center gap-3 mt-1.5">
            <div className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500/40" />
              <span className="text-[10px] text-muted-foreground">Anchored</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-sm bg-amber-500/40" />
              <span className="text-[10px] text-muted-foreground">Re-validate</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-sm bg-red-500/40" />
              <span className="text-[10px] text-muted-foreground">Gap</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <FrameworkHeatmap cells={heatmapCells} />
        </CardContent>
      </Card>

      <Card data-testid="zone-c-action-feed">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-primary" />
              Automated Action Feed
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-red-500/10 border border-red-500/20 px-2.5 py-1">
                <DollarSign className="h-3 w-3 text-red-500" />
                <span
                  className="text-[10px] font-semibold text-red-600 dark:text-red-400 tabular-nums"
                  data-testid="total-exposure"
                >
                  Exposure: {totalExposure}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant={sortBy === "risk" ? "default" : "outline"}
                  size="sm"
                  className="h-6 text-[10px] px-2"
                  onClick={() => setSortBy("risk")}
                  data-testid="button-sort-risk"
                >
                  <ArrowUpRight className="h-3 w-3 mr-0.5" />
                  Risk
                </Button>
                <Button
                  variant={sortBy === "severity" ? "default" : "outline"}
                  size="sm"
                  className="h-6 text-[10px] px-2"
                  onClick={() => setSortBy("severity")}
                  data-testid="button-sort-severity"
                >
                  <AlertTriangle className="h-3 w-3 mr-0.5" />
                  Severity
                </Button>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Sorted by{" "}
            {sortBy === "risk"
              ? "Financial Exposure (Risk = Likelihood x Impact x Jurisdiction Multiplier)"
              : "Severity Level"}
          </p>
        </CardHeader>
        <CardContent className="space-y-2">
          {sortedGaps.length > 0 ? (
            sortedGaps.map((gap, i) => <ActionFeedCard key={gap.id} gap={gap} rank={i + 1} />)
          ) : (
            <div className="text-center py-8">
              <FileCheck className="h-8 w-8 mx-auto mb-2 text-emerald-500/50" />
              <p className="text-sm text-muted-foreground">
                {strategy
                  ? "No critical gaps identified for this corridor."
                  : "Select a primary corridor (Nigeria→EU, US→EU, or Kenya→US) for detailed gap analysis."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {strategy && strategy.sharedControls.length > 0 && (
        <Card data-testid="shared-controls-detail">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
              Shared Controls — Evidence Transfer Map
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Controls that exist in both jurisdictions. Transferability indicates how much evidence
              can be reused.
            </p>
          </CardHeader>
          <CardContent className="space-y-2">
            {strategy.sharedControls.map((sc) => (
              <div
                key={sc.controlName}
                className="rounded-lg border bg-card p-3"
                data-testid={`shared-detail-${sc.controlName.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium">{sc.controlName}</span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[9px] px-1.5 py-0 font-mono",
                      sc.transferability === "full"
                        ? "border-emerald-500/40 text-emerald-600 bg-emerald-500/5"
                        : sc.transferability === "documentation-only"
                          ? "border-blue-500/40 text-blue-600 bg-blue-500/5"
                          : "border-amber-500/40 text-amber-600 bg-amber-500/5",
                    )}
                  >
                    {sc.transferability === "full"
                      ? "Full Transfer"
                      : sc.transferability === "documentation-only"
                        ? "Docs Only"
                        : "Partial Transfer"}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground mb-1.5 font-mono">
                  <span>{sc.sourceRef}</span>
                  <ArrowUpRight className="h-3 w-3" />
                  <span>{sc.targetRef}</span>
                </div>
                <p className="text-[11px] text-muted-foreground">{sc.note}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
