import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  AlertTriangle,
  Clock,
  FileWarning,
  ShieldAlert,
  CalendarClock,
  CheckCircle2,
  TrendingUp,
  ChevronRight,
  ChevronDown,
  Target,
  LucideIcon,
  Shield,
  FileText,
  Users,
  BookOpen,
  Zap,
  Sparkles,
  ArrowRight,
  BarChart3,
  Settings2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";

const iconMap: Record<string, LucideIcon> = {
  CalendarClock,
  AlertTriangle,
  Clock,
  FileWarning,
  ShieldAlert,
  CheckCircle2,
  Target,
  Shield,
  FileText,
  Users,
  BookOpen,
  Zap,
};

export type PriorityLevel = "critical" | "warning" | "info";

export interface PriorityAction {
  id: string;
  title: string;
  description: string;
  priority: PriorityLevel;
  dueDate?: string;
  url: string;
  icon: any;
  category: string;
}

export interface FrameworkScore {
  framework: string;
  score: number;
  gaps: number;
}

export interface AIRecommendation {
  id: string;
  title: string;
  description: string;
  impact?: string;
  url?: string;
}

export interface ComplianceHealthPanelProps {
  score: number;
  trend: string;
  frameworks?: FrameworkScore[];
  priorityActions: PriorityAction[];
  recommendations?: AIRecommendation[];
  lastUpdated?: string;
  onViewReport?: () => void;
  onFixTopIssues?: () => void;
}

const priorityStyles: Record<
  PriorityLevel,
  { bg: string; border: string; text: string; badge: string }
> = {
  critical: {
    bg: "bg-red-500/5",
    border: "border-red-500/20",
    text: "text-red-500",
    badge: "bg-red-500/10 text-red-500 border-red-500/20",
  },
  warning: {
    bg: "bg-amber-500/5",
    border: "border-amber-500/20",
    text: "text-amber-500",
    badge: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  info: {
    bg: "bg-blue-500/5",
    border: "border-blue-500/20",
    text: "text-blue-500",
    badge: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  },
};

function ComplianceScoreArc({
  score,
  trend,
  size = "large",
}: {
  score: number;
  trend: string;
  size?: "small" | "large";
}) {
  const isLarge = size === "large";
  const svgSize = isLarge ? 200 : 128;
  const radius = isLarge ? 86 : 54;
  const strokeWidth = isLarge ? 14 : 8;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const dashOffset = circumference - progress;
  const center = svgSize / 2;

  const getScoreColor = (s: number) => {
    if (s >= 90)
      return { stroke: "stroke-emerald-500", text: "text-emerald-500", bg: "bg-emerald-500" };
    if (s >= 70) return { stroke: "stroke-amber-500", text: "text-amber-500", bg: "bg-amber-500" };
    return { stroke: "stroke-red-500", text: "text-red-500", bg: "bg-red-500" };
  };

  const colors = getScoreColor(score);

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg width={svgSize} height={svgSize} className="transform -rotate-90">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/20"
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className={cn(colors.stroke, "transition-all duration-1000 ease-out")}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className={cn("font-bold", isLarge ? "text-5xl" : "text-3xl")}>{score}%</div>
        <div
          className={cn(
            "font-medium flex items-center gap-1",
            colors.text,
            isLarge ? "text-sm mt-1" : "text-xs",
          )}
        >
          <TrendingUp className={isLarge ? "h-4 w-4" : "h-3 w-3"} />
          {trend}
        </div>
      </div>
    </div>
  );
}

function HeroPriorityCard({
  action,
  isTopPriority = false,
}: {
  action: PriorityAction;
  isTopPriority?: boolean;
}) {
  const [, setLocation] = useLocation();
  const Icon =
    typeof action.icon === "string" ? iconMap[action.icon] || AlertTriangle : action.icon;
  const styles = priorityStyles[action.priority];

  return (
    <Card
      className={cn(
        "hover-elevate cursor-pointer transition-all group",
        styles.border,
        isTopPriority && "ring-2 ring-primary/20",
      )}
      onClick={() => setLocation(action.url)}
      data-testid={`card-priority-${action.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={cn("p-2 rounded-md shrink-0", styles.bg, styles.border, "border")}>
            <Icon className={cn("h-5 w-5", styles.text)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge
                variant="outline"
                className={cn("text-[10px] px-1.5 py-0 border", styles.badge)}
              >
                {action.priority === "critical"
                  ? "Critical"
                  : action.priority === "warning"
                    ? "Warning"
                    : "Info"}
              </Badge>
              {action.dueDate && (
                <span className={cn("text-[10px] font-medium", styles.text)}>{action.dueDate}</span>
              )}
            </div>
            <div className="font-medium text-sm leading-tight">{action.title}</div>
            <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
              {action.description}
            </div>
          </div>
          <Button
            size="sm"
            className={cn("shrink-0 gap-1", isTopPriority && "bg-primary")}
            onClick={(e) => {
              e.stopPropagation();
              setLocation(action.url);
            }}
            data-testid={`button-fix-${action.id}`}
          >
            Fix
            <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function ComplianceHealthPanel({
  score,
  trend,
  frameworks = [],
  priorityActions,
  recommendations = [],
  lastUpdated = "2 min ago",
  onViewReport,
  onFixTopIssues,
}: ComplianceHealthPanelProps) {
  const [showAllActions, setShowAllActions] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [hasProgram, setHasProgram] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const savedProgram = localStorage.getItem("comprehensiveProgram");
    setHasProgram(!!savedProgram);
  }, []);

  const criticalCount = priorityActions.filter((a) => a.priority === "critical").length;
  const totalGaps = frameworks.reduce((sum, f) => sum + f.gaps, 0);
  const potentialScore = Math.min(100, score + totalGaps);

  const sortedActions = [...priorityActions].sort((a, b) => {
    const priorityOrder = { critical: 0, warning: 1, info: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const topPriority = sortedActions[0];
  const top3Actions = sortedActions.slice(0, 3);
  const remainingActions = sortedActions.slice(3);

  if (priorityActions.length === 0) {
    return (
      <Card className="border-emerald-500/20 bg-emerald-500/5 relative overflow-hidden">
        <CardContent className="py-8">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full bg-emerald-500/20"
                style={{
                  left: `${15 + i * 15}%`,
                  top: `${20 + (i % 3) * 20}%`,
                  animation: `pulse 2s ease-in-out ${i * 0.3}s infinite`,
                }}
              />
            ))}
          </div>
          <div className="flex flex-col items-center text-center gap-4 relative z-10">
            <div className="relative">
              <ComplianceScoreArc score={100} trend="Perfect score" size="large" />
              <div
                className="absolute inset-0 rounded-full border-2 border-emerald-500/30 animate-ping"
                style={{ animationDuration: "2s" }}
              />
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="font-semibold text-lg">All caught up</span>
              </div>
              <p className="text-muted-foreground max-w-md">
                No priority actions at this time. Your compliance program is operating at peak
                performance.
              </p>
              <div className="text-xs text-muted-foreground mt-3 flex items-center justify-center gap-1">
                <Clock className="h-3 w-3" />
                Updated {lastUpdated}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-col lg:flex-row">
          <div className="flex-shrink-0 p-6 lg:p-8 flex flex-col items-center justify-center bg-muted/30 lg:w-64">
            <ComplianceScoreArc score={score} trend={trend} size="large" />
            <div className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Updated {lastUpdated}
            </div>
          </div>

          <div className="flex-1 p-6 lg:p-8">
            <div className="mb-6">
              <div className="text-sm text-muted-foreground uppercase tracking-wider mb-1">
                Your Top Priority
              </div>
              {topPriority && (
                <h2 className="text-xl lg:text-2xl font-bold leading-tight">{topPriority.title}</h2>
              )}
              <p className="text-muted-foreground mt-1">
                Resolve {priorityActions.length}{" "}
                {priorityActions.length === 1 ? "action" : "actions"} to reach{" "}
                <span className="text-emerald-500 font-semibold">{potentialScore}%</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-3 mb-6">
              {topPriority && (
                <Button
                  size="lg"
                  className="gap-2 font-semibold"
                  onClick={() => setLocation(topPriority.url)}
                  data-testid="button-fix-top-issue"
                >
                  <Target className="h-4 w-4" />
                  Fix Top Issue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
              {onViewReport && (
                <Button
                  size="lg"
                  variant="outline"
                  onClick={onViewReport}
                  className="gap-2"
                  data-testid="button-view-report"
                >
                  <BarChart3 className="h-4 w-4" />
                  View Full Report
                </Button>
              )}
              {hasProgram ? (
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => setLocation("/comprehensive-program")}
                  className="gap-2"
                  data-testid="button-view-program"
                >
                  <Target className="h-4 w-4" />
                  View Program
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => setLocation("/security-questionnaire")}
                  className="gap-2"
                  data-testid="button-build-program"
                >
                  <Target className="h-4 w-4" />
                  Build Your Program
                </Button>
              )}
            </div>

            <div className="space-y-3">
              <div className="text-sm font-medium text-muted-foreground mb-2">Priority Actions</div>
              {top3Actions.map((action, idx) => (
                <HeroPriorityCard key={action.id} action={action} isTopPriority={idx === 0} />
              ))}

              {remainingActions.length > 0 && (
                <Collapsible open={showAllActions} onOpenChange={setShowAllActions}>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className="w-full justify-center gap-2 text-muted-foreground"
                      data-testid="button-view-all-actions"
                    >
                      {showAllActions ? "Hide" : `View all ${priorityActions.length} actions`}
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform",
                          showAllActions && "rotate-180",
                        )}
                      />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-3 mt-3">
                    {remainingActions.map((action) => (
                      <HeroPriorityCard key={action.id} action={action} />
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              )}
            </div>
          </div>
        </div>

        <Collapsible open={showDetails} onOpenChange={setShowDetails}>
          <div className="border-t">
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-between px-6 py-4 h-auto rounded-none"
                data-testid="button-toggle-details"
              >
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Settings2 className="h-4 w-4" />
                  Details & Framework Breakdown
                </span>
                <ChevronDown
                  className={cn("h-4 w-4 transition-transform", showDetails && "rotate-180")}
                />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="px-6 pb-6 space-y-6">
                {frameworks.length > 0 && (
                  <div>
                    <div className="text-sm font-medium mb-3">Framework Breakdown</div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {frameworks.map((fw) => (
                        <div key={fw.framework} className="p-4 rounded-lg border bg-muted/30">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-sm">{fw.framework}</span>
                            <Badge variant="outline" className="text-xs">
                              {fw.gaps} {fw.gaps === 1 ? "gap" : "gaps"}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3">
                            <Progress value={fw.score} className="h-2 flex-1" />
                            <span className="text-sm font-medium w-10 text-right">{fw.score}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {recommendations.length > 0 && (
                  <div>
                    <div className="text-sm font-medium mb-3 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-purple-500" />
                      AI Recommendations
                    </div>
                    <div className="space-y-2">
                      {recommendations.slice(0, 3).map((rec, idx) => (
                        <div
                          key={rec.id}
                          className="flex items-start gap-3 p-3 rounded-lg bg-purple-500/5 border border-purple-500/10"
                        >
                          <div className="font-medium text-sm text-muted-foreground shrink-0">
                            {idx + 1}.
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium">{rec.title}</div>
                            <div className="text-xs text-muted-foreground">{rec.description}</div>
                            {rec.impact && (
                              <div className="text-xs text-emerald-500 mt-1">{rec.impact}</div>
                            )}
                          </div>
                          {rec.url && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 shrink-0"
                              onClick={() => rec.url && setLocation(rec.url)}
                            >
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>
      </CardContent>
    </Card>
  );
}

export const useMockPriorityActions = (): PriorityAction[] => {
  return [
    {
      id: "dsar-1",
      title: "3 DSARs overdue",
      description: "Data subject requests past 30-day deadline",
      priority: "critical",
      dueDate: "Overdue",
      url: "/dsar?filter=overdue",
      icon: FileWarning,
      category: "Rights",
    },
    {
      id: "cert-1",
      title: "SOC 2 audit in 14 days",
      description: "Evidence collection 78% complete",
      priority: "warning",
      dueDate: "Jan 18",
      url: "/audit-readiness",
      icon: CalendarClock,
      category: "Audit",
    },
    {
      id: "control-1",
      title: "5 controls need attention",
      description: "MiCA framework gaps detected",
      priority: "warning",
      url: "/enterprise-controls?status=gap",
      icon: ShieldAlert,
      category: "Controls",
    },
    {
      id: "policy-1",
      title: "2 policies pending review",
      description: "Annual review cycle due",
      priority: "info",
      dueDate: "Jan 31",
      url: "/policy-workspace?filter=pending",
      icon: Clock,
      category: "Policy",
    },
  ];
};

export const useMockFrameworks = (): FrameworkScore[] => {
  return [
    { framework: "GDPR", score: 95, gaps: 2 },
    { framework: "MiCA", score: 88, gaps: 5 },
    { framework: "SOC 2", score: 94, gaps: 3 },
  ];
};
