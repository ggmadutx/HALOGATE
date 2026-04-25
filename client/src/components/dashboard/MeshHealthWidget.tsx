import { useMemo } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Globe,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Shield,
  ChevronRight,
  Network,
} from "lucide-react";
import { BRIDGE_CORRIDORS, type RegulatoryCorridor } from "@/lib/crossBorderEngine";

type CorridorHealth = "green" | "amber" | "red";

function getCorridorHealth(corridor: RegulatoryCorridor): {
  status: CorridorHealth;
  label: string;
  detail: string;
} {
  const criticalGaps = corridor.criticalGaps.filter((g) => g.severity === "critical").length;
  const highGaps = corridor.criticalGaps.filter((g) => g.severity === "high").length;

  if (criticalGaps >= 3) {
    return { status: "red", label: "Action Required", detail: `${criticalGaps} critical gaps` };
  }
  if (criticalGaps >= 1 || highGaps >= 3) {
    return {
      status: "amber",
      label: "Attention Needed",
      detail: `${criticalGaps} critical, ${highGaps} high`,
    };
  }
  return { status: "green", label: "On Track", detail: `${corridor.overlapPercent}% aligned` };
}

function getCorridorReasoning(corridor: RegulatoryCorridor): string {
  const health = getCorridorHealth(corridor);
  const criticalGaps = corridor.criticalGaps.filter((g) => g.severity === "critical");
  const highGaps = corridor.criticalGaps.filter((g) => g.severity === "high");

  if (health.status === "red" && criticalGaps.length > 0) {
    return `${corridor.label.split("→")[0].trim()} corridor blocked: ${criticalGaps[0].gapName}. ${criticalGaps.length} critical gap${criticalGaps.length > 1 ? "s" : ""} require remediation before cross-border operations.`;
  }
  if (health.status === "amber") {
    const topGap = criticalGaps[0] || highGaps[0];
    if (topGap) {
      return `${corridor.label.split("→")[0].trim()} corridor drifting: ${topGap.gapName}. ${corridor.overlapPercent}% control overlap — ${corridor.estimatedWeeks} weeks to full alignment.`;
    }
    return `${corridor.label.split("→")[0].trim()} corridor needs attention. ${corridor.overlapPercent}% overlap with ${highGaps.length} high-priority gaps remaining.`;
  }
  return `${corridor.label.split("→")[0].trim()} corridor stable at ${corridor.overlapPercent}% overlap. ${corridor.sharedControls.length} controls transfer directly between jurisdictions.`;
}

function StatusOrb({ status }: { status: "emerald" | "amber" | "red" }) {
  const colors: Record<string, string> = {
    emerald: "bg-emerald-500 shadow-emerald-500/40",
    amber: "bg-amber-500 shadow-amber-500/40",
    red: "bg-red-500 shadow-red-500/40",
  };
  return (
    <span
      className={`inline-block h-2 w-2 rounded-full shadow-sm ${colors[status]}`}
      aria-hidden="true"
    />
  );
}

const statusConfig = {
  green: {
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    text: "text-emerald-600",
    orb: "emerald" as const,
    Icon: CheckCircle2,
  },
  amber: {
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    text: "text-amber-600",
    orb: "amber" as const,
    Icon: AlertTriangle,
  },
  red: {
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    text: "text-red-600",
    orb: "red" as const,
    Icon: XCircle,
  },
};

const regionFlags: Record<string, string> = {
  Africa: "🌍",
  EU: "🇪🇺",
  US: "🇺🇸",
  International: "🌐",
};

function GriotMark({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        fill="currentColor"
        className="text-amber-400"
        d="M10 0h4v24h-4z M0 10h24v4H0z M3 2h7v2H3z M3 6h7v2H3z M14 2h7v2h-7z M14 6h7v2h-7z M3 16h7v2H3z M3 20h7v2H3z M14 16h7v2h-7z M14 20h7v2h-7z M2 3h2v7H2z M6 3h2v7H6z M2 14h2v7H2z M6 14h2v7H6z M16 3h2v7h-2z M20 3h2v7h-2z M16 14h2v7h-2z M20 14h2v7h-2z"
      />
    </svg>
  );
}

function CorridorRow({ corridor }: { corridor: RegulatoryCorridor }) {
  const health = getCorridorHealth(corridor);
  const cfg = statusConfig[health.status];
  const reasoning = getCorridorReasoning(corridor);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={`/cross-border-bridge?source=${corridor.sourceRegion}&target=${corridor.targetRegion}`}
        >
          <div
            className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
            data-testid={`corridor-health-${corridor.id}`}
          >
            <div className="flex items-center gap-1.5 min-w-[80px]">
              <span className="text-sm">{regionFlags[corridor.sourceRegion]}</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground" />
              <span className="text-sm">{regionFlags[corridor.targetRegion]}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{corridor.label.split("→")[0].trim()}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <Progress value={corridor.overlapPercent} className="h-1 flex-1 max-w-[80px]" />
                <span className="text-[10px] text-muted-foreground">
                  {corridor.overlapPercent}%
                </span>
              </div>
            </div>
            <Badge
              variant="outline"
              className={`${cfg.bg} ${cfg.border} ${cfg.text} text-[9px] gap-1 shrink-0`}
            >
              <StatusOrb status={cfg.orb} />
              {health.label}
            </Badge>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
          </div>
        </Link>
      </TooltipTrigger>
      <TooltipContent
        side="left"
        className="max-w-[280px] p-3"
        data-testid={`tooltip-corridor-${corridor.id}`}
      >
        <div className="flex items-start gap-2">
          <GriotMark size={12} />
          <div className="space-y-1">
            <p className="text-[10px] font-mono text-amber-500/70 uppercase tracking-wider">
              Griot Analysis
            </p>
            <p className="text-xs leading-relaxed">{reasoning}</p>
          </div>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

export function MeshHealthWidget() {
  const corridors = BRIDGE_CORRIDORS;

  const summary = useMemo(() => {
    const statuses = corridors.map((c) => getCorridorHealth(c).status);
    return {
      total: corridors.length,
      green: statuses.filter((s) => s === "green").length,
      amber: statuses.filter((s) => s === "amber").length,
      red: statuses.filter((s) => s === "red").length,
      avgOverlap: Math.round(
        corridors.reduce((sum, c) => sum + c.overlapPercent, 0) / corridors.length,
      ),
    };
  }, [corridors]);

  const sorted = useMemo(
    () =>
      [...corridors].sort((a, b) => {
        const order: Record<CorridorHealth, number> = { red: 0, amber: 1, green: 2 };
        return order[getCorridorHealth(a).status] - order[getCorridorHealth(b).status];
      }),
    [corridors],
  );

  return (
    <Card className="border-2 border-primary/20" data-testid="widget-mesh-health">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Network className="h-4 w-4 text-primary" />
            </div>
            Corridor Health
          </CardTitle>
          <Link href="/global-market-access">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs gap-1"
              data-testid="button-view-mesh"
            >
              View Mesh <ChevronRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-4 gap-2">
          <div className="rounded-lg bg-muted/50 p-2 text-center">
            <p className="text-lg font-bold text-foreground">{summary.total}</p>
            <p className="text-[10px] text-muted-foreground">Corridors</p>
          </div>
          <div className="rounded-lg bg-emerald-500/10 p-2 text-center">
            <p className="text-lg font-bold text-emerald-600">{summary.green}</p>
            <p className="text-[10px] text-emerald-600">On Track</p>
          </div>
          <div className="rounded-lg bg-amber-500/10 p-2 text-center">
            <p className="text-lg font-bold text-amber-600">{summary.amber}</p>
            <p className="text-[10px] text-amber-600">Attention</p>
          </div>
          <div className="rounded-lg bg-red-500/10 p-2 text-center">
            <p className="text-lg font-bold text-red-600">{summary.red}</p>
            <p className="text-[10px] text-red-600">Action Req.</p>
          </div>
        </div>

        <div className="rounded-lg border bg-muted/30 p-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
              Avg. Regulatory Overlap
            </span>
            <span className="text-sm font-bold text-primary">{summary.avgOverlap}%</span>
          </div>
          <Progress value={summary.avgOverlap} className="h-1.5" />
          <p className="text-[10px] text-muted-foreground mt-1">
            Higher overlap = more controls transfer between jurisdictions
          </p>
        </div>

        <div className="space-y-0.5 max-h-[280px] overflow-y-auto">
          {sorted.map((corridor) => (
            <CorridorRow key={corridor.id} corridor={corridor} />
          ))}
        </div>

        <div className="flex items-center gap-2 pt-1 border-t">
          <Link href="/cross-border-bridge" className="flex-1">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs gap-1.5"
              data-testid="button-open-bridge"
            >
              <Globe className="h-3.5 w-3.5" />
              Open Cross-Border Bridge
            </Button>
          </Link>
          <Link href="/global-market-access">
            <Button
              variant="outline"
              size="sm"
              className="text-xs gap-1.5"
              data-testid="button-open-mesh"
            >
              <Shield className="h-3.5 w-3.5" />
              Mesh
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
