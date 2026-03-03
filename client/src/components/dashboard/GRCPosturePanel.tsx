import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  Shield, Target, AlertTriangle, TrendingUp, TrendingDown,
  Minus, ChevronRight, FileCheck, Siren, Clock, Landmark
} from "lucide-react";
import { useComplianceHealth, useFrameworkScores, usePriorityActions } from "@/hooks/useMissionControlData";

interface FrameworkCard {
  id: string;
  name: string;
  shortName: string;
  score: number;
  gaps: number;
  trend: "up" | "down" | "stable";
  color: string;
  bgColor: string;
  borderColor: string;
  url: string;
}

const DEFAULT_FRAMEWORKS: FrameworkCard[] = [
  {
    id: "soc2",
    name: "SOC 2 Type II",
    shortName: "SOC 2",
    score: 76,
    gaps: 8,
    trend: "up",
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/20",
    url: "/audit-readiness",
  },
  {
    id: "iso27001",
    name: "ISO 27001:2022",
    shortName: "ISO 27001",
    score: 72,
    gaps: 12,
    trend: "up",
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/20",
    url: "/iso-clause-mapping",
  },
  {
    id: "iso27701",
    name: "ISO 27701:2019",
    shortName: "ISO 27701",
    score: 65,
    gaps: 15,
    trend: "stable",
    color: "text-teal-500",
    bgColor: "bg-teal-500/10",
    borderColor: "border-teal-500/20",
    url: "/iso-clause-mapping",
  },
  {
    id: "mica",
    name: "MiCA / DORA",
    shortName: "MiCA",
    score: 58,
    gaps: 18,
    trend: "up",
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/20",
    url: "/mica-dora",
  },
];

function TrendIcon({ trend }: { trend: "up" | "down" | "stable" }) {
  if (trend === "up") return <TrendingUp className="h-3 w-3 text-emerald-500" />;
  if (trend === "down") return <TrendingDown className="h-3 w-3 text-red-500" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-500";
  if (score >= 60) return "text-amber-500";
  return "text-red-500";
}

export function GRCPosturePanel() {
  const [, setLocation] = useLocation();
  const { data: healthData } = useComplianceHealth();
  const { data: frameworksData } = useFrameworkScores();
  const { data: actionsData } = usePriorityActions();

  const overallScore = healthData?.score ?? 0;
  const overallTrend = healthData?.trend ?? "stable";

  const apiFrameworks = frameworksData?.frameworks ?? [];
  const frameworks = DEFAULT_FRAMEWORKS.map(fw => {
    const apiMatch = apiFrameworks.find(
      af => af.framework.toLowerCase().includes(fw.id) || 
            af.framework.toLowerCase().includes(fw.shortName.toLowerCase())
    );
    if (apiMatch) {
      return { ...fw, score: apiMatch.score, gaps: apiMatch.gaps };
    }
    return fw;
  });

  const priorityActions = actionsData?.actions ?? [];
  const topBlockers = priorityActions
    .filter(a => a.priority === "critical" || a.priority === "warning")
    .slice(0, 3);

  const totalGaps = frameworks.reduce((sum, fw) => sum + fw.gaps, 0);

  return (
    <Card data-testid="card-grc-posture">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-base">GRC Posture</CardTitle>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation("/audit-readiness")}
            data-testid="button-view-full-posture"
          >
            Full Report
            <ChevronRight className="h-3 w-3 ml-1" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className={cn("text-3xl font-bold tabular-nums", getScoreColor(overallScore))} data-testid="text-overall-score">
              {overallScore}%
            </div>
            <div>
              <div className="text-sm font-medium">Overall Readiness</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <TrendIcon trend={overallTrend as "up" | "down" | "stable"} />
                <span>{overallTrend === "up" ? "Improving" : overallTrend === "down" ? "Declining" : "Stable"}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 ml-auto">
            <div className="text-center">
              <div className="text-lg font-semibold tabular-nums" data-testid="text-total-gaps">{totalGaps}</div>
              <div className="text-xs text-muted-foreground">Open Gaps</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold tabular-nums">{frameworks.length}</div>
              <div className="text-xs text-muted-foreground">Frameworks</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {frameworks.map((fw) => (
            <Button
              key={fw.id}
              variant="outline"
              className="h-auto p-3 flex flex-col items-start gap-1.5"
              onClick={() => setLocation(fw.url)}
              data-testid={`button-framework-${fw.id}`}
            >
              <div className="flex items-center justify-between w-full gap-1">
                <span className="text-xs font-medium truncate">{fw.shortName}</span>
                <TrendIcon trend={fw.trend} />
              </div>
              <div className={cn("text-xl font-bold tabular-nums", getScoreColor(fw.score))}>
                {fw.score}%
              </div>
              <Progress value={fw.score} className="h-1.5" />
              <div className="flex items-center gap-1 w-full">
                {fw.gaps > 0 && (
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                    {fw.gaps} gaps
                  </Badge>
                )}
              </div>
            </Button>
          ))}
        </div>

        {topBlockers.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Top Blockers</div>
            {topBlockers.map((action) => (
              <Button
                key={action.id}
                variant="ghost"
                className="w-full h-auto p-2 justify-start text-left"
                onClick={() => setLocation(action.url)}
                data-testid={`button-blocker-${action.id}`}
              >
                <div className={cn(
                  "p-1 rounded shrink-0 mr-2",
                  action.priority === "critical" ? "bg-red-500/10" : "bg-amber-500/10"
                )}>
                  {action.priority === "critical" ? (
                    <Siren className="h-3 w-3 text-red-500" />
                  ) : (
                    <AlertTriangle className="h-3 w-3 text-amber-500" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm truncate">{action.title}</div>
                  {action.dueDate && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      Due {action.dueDate}
                    </div>
                  )}
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] ml-2 shrink-0",
                    action.priority === "critical" 
                      ? "text-red-500 border-red-500/20" 
                      : "text-amber-500 border-amber-500/20"
                  )}
                >
                  {action.priority}
                </Badge>
              </Button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
