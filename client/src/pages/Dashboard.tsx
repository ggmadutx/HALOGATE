import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Clock,
  Rocket,
  TrendingUp,
  Users,
  AlertTriangle,
  GraduationCap,
  Shield,
  FileCheck,
  Database,
  Zap,
  ChevronRight,
  ChevronDown,
  PartyPopper,
  Target,
  Lock,
  Bot,
  Workflow,
  Brain,
  Crown,
  CalendarDays,
  Blocks,
  Flame,
  Trophy,
  Activity,
  Sparkles,
  Settings,
  Globe,
  Inbox,
  ClipboardList,
  FileText,
} from "lucide-react";
import { Link } from "wouter";
import type { RoadmapTask, OrgProfile } from "@shared/schema";
import { getTruthConfidence } from "@shared/oracle-agent";
import { MilestoneNudge } from "@/components/ui/UpgradeNudge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { PATHWAY_SUMMARIES } from "@/lib/jurisdictionMesh";
import { useAuth, isPlatformStaff } from "@/hooks/use-auth";
import { useFeatureAccess, getTierLabel, type PremiumFeature } from "@/hooks/use-entitlements";
import { GuidedTour, RestartTourButton } from "@/components/guidance/GuidedTour";
import { SmartRecommendations } from "@/components/guidance/SmartRecommendations";
import { useTour, tourConfigs } from "@/hooks/use-tour";
import { TodayInbox } from "@/components/today/TodayInbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Inbox as InboxIconLR, BarChart3 as BarChart3IconLR } from "lucide-react";
import {
 Collapsible,
 CollapsibleContent,
 CollapsibleTrigger} from "@/components/ui/collapsible";
import { BridgePicker } from "@/components/bridge/BridgePicker";
import { BRIDGE_CORRIDORS as BRIDGE_CORRIDORS_IMPORT } from "@/lib/crossBorderEngine";
import { GriotOnboardingModal } from "@/components/dashboard/GriotOnboardingModal";
import { SovereignManifestWidget } from "@/components/dashboard/SovereignManifestWidget";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SovereignIntelligenceCenter } from "@/components/dashboard/SovereignIntelligenceCenter";
import { WorkflowModeActivator } from "@/components/dashboard/WorkflowContextPanel";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
const priorityLabels: Record<string, string> = {
 high: "High",
 medium: "Medium",
 low: "Low"};

const deadlineTypeLabels: Record<string, string> = {
 compliance_audit: "Compliance Audit",
 policy_review: "Policy Review",
 regulatory_deadline: "Regulatory Deadline",
 training_due: "Training Due",
 certification_renewal: "Certification Renewal",
 vendor_review: "Vendor Review",
 risk_assessment: "Risk Assessment",
 dsar_deadline: "DSAR Deadline"};

const formatDeadlineType = (type: string): string => {
 if (deadlineTypeLabels[type]) return deadlineTypeLabels[type];
 return type
 .split("_")
 .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
 .join(" ");
};

const formatPriority = (priority: string): string => {
 return priorityLabels[priority] || priority.charAt(0).toUpperCase() + priority.slice(1);
};

interface DashboardStats {
 activeDsars: number;
 pendingDpias: number;
 openIncidents: number;
 daysToSoc2: number;
 totalUsers: number;
 dataCategories: number;
 encryptionKeys: number;
 trainingCompletion: number;
}

interface DashboardReadinessPath {
  id: string;
  frameworkId: string;
  jurisdiction: string;
  jurisdictionCode: string | null;
  stage: string;
  requiredControls: number;
  completedControls: number;
}

interface UpcomingDeadline {
 id: string;
 title: string;
 dueDate: string;
 type: string;
 priority: "high" | "medium" | "low";
}

const journeyPhases = [
  { id: "discovery", label: "Map Sovereignty", icon: Globe },
  { id: "policy_legal", label: "Bridge Strategic Gaps", icon: Target },
  { id: "technical", label: "Forensic Control Verification", icon: Shield },
  { id: "operationalization", label: "Commit Integrity Ledger", icon: Database },
  { id: "testing", label: "Institutional Attestation", icon: FileCheck },
  { id: "verification", label: "Market Access Authorization", icon: CheckCircle2 },
];

function ConfidenceBadge({ lastUpdated, framework = "default" }: { lastUpdated: string | Date; framework?: string }) {
  const { score, label, color } = getTruthConfidence(lastUpdated, framework);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className={cn(
          "flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-semibold transition-all cursor-help hover:opacity-80",
          color
        )} data-testid="confidence-badge">
          <div className="flex items-center gap-1">
            <span className="relative flex h-1.5 w-1.5">
              <span className={cn(
                "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                score >= 95 ? "bg-blue-400" : score >= 75 ? "bg-amber-400" : "bg-red-400"
              )}></span>
              <span className={cn(
                "relative inline-flex rounded-full h-1.5 w-1.5",
                score >= 95 ? "bg-blue-500" : score >= 75 ? "bg-amber-500" : "bg-red-500"
              )}></span>
            </span>
            <span>{score}% Truth</span>
          </div>
        </div>
      </TooltipTrigger>
      <TooltipContent className="max-w-[200px] text-[10px] p-2">
        <div className="flex items-center gap-1.5 font-bold mb-1">
          <AlertCircle className="h-3 w-3" />
          Epistemic Integrity Notice
        </div>
        This represents the confidence score in the underlying technical evidence.
        Fresh data (refreshed in the last 24h) scales to 100%. Older data decays automatically.
      </TooltipContent>
    </Tooltip>
  );
}

function HealthScoreRing({ score, size = 120, compact = false }: { score: number; size?: number; compact?: boolean }) {
  const strokeWidth = compact ? 3 : 6;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const color = score >= 80 ? "text-emerald-500" : score >= 60 ? "text-amber-500" : "text-red-500";
  const strokeColor = score >= 80 ? "stroke-emerald-500" : score >= 60 ? "stroke-amber-500" : "stroke-red-500";

  return (
    <div className="relative inline-flex items-center justify-center" data-testid="health-score-ring">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/30"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          className={cn(strokeColor, "transition-all duration-1000 ease-out")}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("font-bold tabular-nums", color, compact ? "text-xs" : "text-2xl")} data-testid="text-health-score">{score}</span>
        {!compact && <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Health</span>}
      </div>
    </div>
  );
}

function StreakCounter({ days }: { days: number }) {
  if (days <= 0) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20" data-testid="streak-counter">
          <Flame className="h-4 w-4 text-orange-500" />
          <span className="text-sm font-semibold text-orange-600 dark:text-orange-400 tabular-nums">{days}</span>
          <span className="text-xs text-muted-foreground">day streak</span>
        </div>
      </TooltipTrigger>
      <TooltipContent>Consecutive days with no compliance gaps</TooltipContent>
    </Tooltip>
  );
}

function ProgressMilestone({ progress, phases, getPhaseProgress }: {
  progress: number;
  phases: typeof journeyPhases;
  getPhaseProgress: (id: string) => number;
}) {
  const completedPhases = phases.filter(p => getPhaseProgress(p.id) === 100).length;
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <Card data-testid="card-journey-progress">
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-3 cursor-pointer hover:bg-accent/50 transition-colors rounded-t-lg" data-testid="button-toggle-journey">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10">
                  <Trophy className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-sm font-semibold">Program Journey</CardTitle>
                  <p className="text-xs text-muted-foreground">{completedPhases}/{phases.length} phases complete</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Progress value={progress} className="h-2 w-24" />
                  <span className="text-sm font-medium tabular-nums">{progress}%</span>
                </div>
                <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", isExpanded && "rotate-180")} />
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {phases.map((phase) => {
                const phaseProgress = getPhaseProgress(phase.id);
                const isComplete = phaseProgress === 100;
                const Icon = phase.icon;
                return (
                  <div
                    key={phase.id}
                    className={cn(
                      "flex flex-col items-center gap-2 p-3 rounded-lg border transition-all",
                      isComplete ? "border-emerald-500/30 bg-emerald-500/5" : "border-border"
                    )}
                    data-testid={`journey-phase-${phase.id}`}
                  >
                    <div className={cn(
                      "flex items-center justify-center w-8 h-8 rounded-full",
                      isComplete ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"
                    )}>
                      {isComplete ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    </div>
                    <span className="text-xs font-medium text-center">{phase.label}</span>
                    <span className="text-[10px] text-muted-foreground tabular-nums">{phaseProgress}%</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

type WorkItemType = "corridor_blocker" | "evidence_review" | "incident" | "dsar" | "assessment" | "deadline" | "training";
type WorkItemPriority = "critical" | "high" | "medium" | "low";

interface WorkItem {
  id: string;
  type: WorkItemType;
  title: string;
  description: string;
  href: string;
  priority: WorkItemPriority;
  icon: React.ElementType;
  badge?: string;
  meta?: string;
}

const WORK_ITEM_TYPE_CONFIG: Record<WorkItemType, { bg: string; color: string }> = {
  corridor_blocker: { bg: "bg-orange-500/10", color: "text-orange-500" },
  evidence_review:  { bg: "bg-primary/10",    color: "text-primary" },
  incident:         { bg: "bg-red-500/10",     color: "text-red-500" },
  dsar:             { bg: "bg-blue-500/10",    color: "text-blue-500" },
  assessment:       { bg: "bg-amber-500/10",   color: "text-amber-500" },
  deadline:         { bg: "bg-muted",          color: "text-muted-foreground" },
  training:         { bg: "bg-indigo-500/10",  color: "text-indigo-500" },
};

const PRIORITY_DOT: Record<WorkItemPriority, string> = {
  critical: "bg-red-500",
  high:     "bg-orange-500",
  medium:   "bg-amber-500",
  low:      "bg-blue-400",
};

const INBOX_INITIAL = 7;

function WorkInbox({
  stats,
  upcomingDeadlines,
  roadmapTasks,
}: {
  stats?: DashboardStats;
  upcomingDeadlines: UpcomingDeadline[];
  roadmapTasks?: RoadmapTask[];
}) {
  const [showAll, setShowAll] = useState(false);

  const items = useMemo((): WorkItem[] => {
    const out: WorkItem[] = [];

    // ① Corridor blockers — highest visibility
    BRIDGE_CORRIDORS_IMPORT.forEach(c => {
      const health = getCorridorStatus(c);
      if (health.status === "red" || health.status === "amber") {
        out.push({
          id: `blocker-${c.id}`,
          type: "corridor_blocker",
          title: c.label,
          description: health.blocker ?? (health.status === "red" ? "Corridor blocked — requires immediate action" : "Needs attention before market access"),
          href: `/cross-border-bridge?source=${c.sourceRegion}&target=${c.targetRegion}`,
          priority: health.status === "red" ? "critical" : "high",
          icon: Globe,
          badge: health.label,
        });
      }
    });

    // ② Griot-collected evidence awaiting authorization
    (roadmapTasks ?? [])
      .filter(t => t.isAiGenerated && t.validationStatus === "draft_only" && !t.isCompleted)
      .forEach(task => {
        out.push({
          id: `evidence-${task.id}`,
          type: "evidence_review",
          title: task.title,
          description: "Griot collected — awaiting your review",
          href: "/compliance-governance?tab=approvals",
          priority: "high",
          icon: Sparkles,
          badge: "Review",
        });
      });

    // ③ Open incidents
    if (stats?.openIncidents && stats.openIncidents > 0) {
      out.push({
        id: "incidents",
        type: "incident",
        title: `${stats.openIncidents} Open Incident${stats.openIncidents > 1 ? "s" : ""}`,
        description: "Security incidents requiring response",
        href: "/incident-hub",
        priority: "high",
        icon: AlertTriangle,
      });
    }

    // ④ Active DSARs
    if (stats?.activeDsars && stats.activeDsars > 0) {
      out.push({
        id: "dsars",
        type: "dsar",
        title: `${stats.activeDsars} Active DSAR${stats.activeDsars > 1 ? "s" : ""}`,
        description: "Subject access requests awaiting action",
        href: "/sovereign/rights",
        priority: "medium",
        icon: Users,
      });
    }

    // ⑤ Pending assessments
    if (stats?.pendingDpias && stats.pendingDpias > 0) {
      out.push({
        id: "dpias",
        type: "assessment",
        title: `${stats.pendingDpias} Pending Assessment${stats.pendingDpias > 1 ? "s" : ""}`,
        description: "Privacy impact assessments need review",
        href: "/privacy-assessments",
        priority: "medium",
        icon: FileCheck,
      });
    }

    // ⑥ Upcoming deadlines
    upcomingDeadlines.forEach(d => {
      out.push({
        id: `deadline-${d.id}`,
        type: "deadline",
        title: d.title || formatDeadlineType(d.type),
        description: `Due ${new Date(d.dueDate).toLocaleDateString()}`,
        href: "/compliance-calendar",
        priority: d.priority === "high" ? "high" : d.priority === "medium" ? "medium" : "low",
        icon: Clock,
        meta: formatDeadlineType(d.type),
      });
    });

    // ⑦ Training gap
    if (stats?.trainingCompletion !== undefined && stats.trainingCompletion < 100) {
      out.push({
        id: "training",
        type: "training",
        title: `Training ${stats.trainingCompletion}% Complete`,
        description: "Required training modules incomplete",
        href: "/training",
        priority: "low",
        icon: GraduationCap,
      });
    }

    const order: Record<WorkItemPriority, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    return out.sort((a, b) => order[a.priority] - order[b.priority]);
  }, [stats, upcomingDeadlines, roadmapTasks]);

  const urgentCount = items.filter(i => i.priority === "critical" || i.priority === "high").length;
  const visible = showAll ? items : items.slice(0, INBOX_INITIAL);

  if (items.length === 0) {
    return (
      <Card data-testid="card-work-inbox-empty">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Inbox className="h-4 w-4 text-primary" />
            Work Inbox
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 mb-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="text-sm font-medium">All clear</p>
          <p className="text-xs text-muted-foreground mt-1">No items need your attention right now</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-work-inbox">
      <CardHeader className="pb-3 border-b">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Inbox className="h-4 w-4 text-primary" />
              Work Inbox
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              {items.length} item{items.length !== 1 ? "s" : ""} need your attention
            </p>
          </div>
          <div className="flex items-center gap-2">
            {urgentCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 border border-red-200 dark:border-red-800 px-2 py-0.5 text-[10px] font-semibold text-red-600 dark:text-red-400">
                {urgentCount} urgent
              </span>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {visible.map(item => {
            const ItemIcon = item.icon;
            const cfg = WORK_ITEM_TYPE_CONFIG[item.type];
            return (
              <Link href={item.href} key={item.id}>
                <div
                  className="flex items-start gap-3 px-4 py-3 hover:bg-accent/50 transition-colors group cursor-pointer"
                  data-testid={`inbox-item-${item.id}`}
                >
                  <div className={cn("flex items-center justify-center h-8 w-8 rounded-lg shrink-0 mt-0.5", cfg.bg)}>
                    <ItemIcon className={cn("h-4 w-4", cfg.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", PRIORITY_DOT[item.priority])} />
                      <p className="text-sm font-medium truncate">{item.title}</p>
                      {item.badge && (
                        <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-px rounded bg-primary/10 text-primary border border-primary/20 shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {item.meta ? `${item.meta} · ` : ""}{item.description}
                    </p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 shrink-0 mt-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Link>
            );
          })}
        </div>
        {items.length > INBOX_INITIAL && (
          <button
            className="flex w-full items-center justify-center gap-1.5 py-2.5 text-xs text-muted-foreground hover:text-foreground transition-colors border-t"
            onClick={() => setShowAll(v => !v)}
            data-testid="button-inbox-show-more"
          >
            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", showAll && "rotate-180")} />
            {showAll ? "Show less" : `Show ${items.length - INBOX_INITIAL} more`}
          </button>
        )}
      </CardContent>
    </Card>
  );
}

interface DashboardExtras {
  predictiveAlertCount: number;
  jurisdictionsActive: number;
  frameworksMapped: number;
  micaReadiness: number;
}

interface MetricDefinition {
  id: string;
  label: string;
  getValue: (stats?: DashboardStats, extras?: DashboardExtras) => string | number;
  href: string;
  icon: React.ElementType;
  getColor: (stats?: DashboardStats, extras?: DashboardExtras) => string;
  getBgColor: (stats?: DashboardStats, extras?: DashboardExtras) => string;
  getTrend?: (stats?: DashboardStats, extras?: DashboardExtras) => string | undefined;
}

const METRIC_OPTIONS: MetricDefinition[] = [
  {
    id: "active-dsars",
    label: "Sovereignty Requests",
    getValue: (s) => s?.activeDsars ?? 0,
    href: "/sovereign/rights",
    icon: Users,
    getColor: () => "text-blue-500",
    getBgColor: () => "bg-blue-500/10",
    getTrend: (s) => s?.activeDsars === 0 ? "None pending" : undefined,
  },
  {
    id: "open-incidents",
    label: "Active Threat Intelligence",
    getValue: (s) => s?.openIncidents ?? 0,
    href: "/incident-hub",
    icon: AlertTriangle,
    getColor: (s) => (s?.openIncidents ?? 0) > 0 ? "text-red-500" : "text-emerald-500",
    getBgColor: (s) => (s?.openIncidents ?? 0) > 0 ? "bg-red-500/10" : "bg-emerald-500/10",
    getTrend: (s) => s?.openIncidents === 0 ? "All clear" : undefined,
  },
  {
    id: "training",
    label: "Institutional Readiness",
    getValue: (s) => `${s?.trainingCompletion ?? 0}%`,
    href: "/training",
    icon: GraduationCap,
    getColor: () => "text-indigo-500",
    getBgColor: () => "bg-indigo-500/10",
    getTrend: () => "institutional context",
  },
  {
    id: "data-assets",
    label: "Forensic Asset Inventory",
    getValue: (s) => s?.dataCategories ?? 0,
    href: "/sovereign/inventory",
    icon: Database,
    getColor: () => "text-amber-500",
    getBgColor: () => "bg-amber-500/10",
    getTrend: (s) => s?.dataCategories === 0 ? "Not inventoried" : undefined,
  },
  {
    id: "early-warnings",
    label: "Intelligence Alerts",
    getValue: (_, extras) => extras?.predictiveAlertCount ?? 0,
    href: "/lifecycle",
    icon: Brain,
    getColor: (_, extras) => (extras?.predictiveAlertCount ?? 0) > 0 ? "text-orange-500" : "text-emerald-500",
    getBgColor: (_, extras) => (extras?.predictiveAlertCount ?? 0) > 0 ? "bg-orange-500/10" : "bg-emerald-500/10",
    getTrend: (_, extras) => (extras?.predictiveAlertCount ?? 0) === 0 ? "All clear" : "predictive alerts",
  },
  {
    id: "total-users",
    label: "Governance Stakeholders",
    getValue: (s) => s?.totalUsers ?? 0,
    href: "/settings",
    icon: Users,
    getColor: () => "text-cyan-500",
    getBgColor: () => "bg-cyan-500/10",
  },
  {
    id: "encryption-keys",
    label: "Cryptographic Sovereignty",
    getValue: (s) => s?.encryptionKeys ?? 0,
    href: "/crypto-shredding",
    icon: Lock,
    getColor: () => "text-emerald-500",
    getBgColor: () => "bg-emerald-500/10",
  },
  {
    id: "pending-assessments",
    label: "Pending DPIAs",
    getValue: (s) => s?.pendingDpias ?? 0,
    href: "/privacy-assessments",
    icon: FileCheck,
    getColor: (s) => (s?.pendingDpias ?? 0) > 0 ? "text-amber-500" : "text-emerald-500",
    getBgColor: (s) => (s?.pendingDpias ?? 0) > 0 ? "bg-amber-500/10" : "bg-emerald-500/10",
    getTrend: (s) => s?.pendingDpias === 0 ? "All clear" : undefined,
  },
  {
    id: "jurisdictions-active",
    label: "Jurisdictional Mesh",
    getValue: (_, extras) => extras?.jurisdictionsActive ?? 0,
    href: "/market/mesh",
    icon: Globe,
    getColor: (_, extras) => (extras?.jurisdictionsActive ?? 0) > 0 ? "text-teal-500" : "text-muted-foreground",
    getBgColor: (_, extras) => (extras?.jurisdictionsActive ?? 0) > 0 ? "bg-teal-500/10" : "bg-muted",
    getTrend: (_, extras) => (extras?.jurisdictionsActive ?? 0) > 0 ? "active markets" : "→ Map regions",
  },
  {
    id: "frameworks-mapped",
    label: "Regulatory Blueprints",
    getValue: (_, extras) => extras?.frameworksMapped ?? 0,
    href: "/compliance-autopilot",
    icon: Blocks,
    getColor: () => "text-indigo-500",
    getBgColor: () => "bg-indigo-500/10",
    getTrend: (_, extras) => (extras?.frameworksMapped ?? 0) > 0 ? "mapped" : "→ Align blueprints",
  },
  {
    id: "mica-readiness",
    label: "Capital Corridors",
    getValue: (_, extras) => `${extras?.micaReadiness ?? 0}%`,
    href: "/market/mica-dora",
    icon: TrendingUp,
    getColor: (_, extras) => {
      const r = extras?.micaReadiness ?? 0;
      return r >= 80 ? "text-emerald-500" : r >= 50 ? "text-amber-500" : "text-red-500";
    },
    getBgColor: (_, extras) => {
      const r = extras?.micaReadiness ?? 0;
      return r >= 80 ? "bg-emerald-500/10" : r >= 50 ? "bg-amber-500/10" : "bg-red-500/10";
    },
    getTrend: (_, extras) => (extras?.micaReadiness ?? 0) > 0 ? "readiness" : "→ Initiate pass",
  },
  {
    id: "ai-governance",
    label: "AI Sovereignty",
    getValue: (_, extras) => `${(extras as any)?.aiCompliance ?? 0}%`,
    href: "/ai-governance",
    icon: Brain,
    getColor: () => "text-purple-500",
    getBgColor: () => "bg-purple-500/10",
    getTrend: () => "verification active",
  },
];

const DEFAULT_METRICS = ["jurisdictions-active", "frameworks-mapped", "mica-readiness", "open-incidents", "early-warnings"];
const METRICS_PREF_KEY = "griot_dashboard_metrics";

function getStoredMetrics(): string[] {
  try {
    const stored = localStorage.getItem(METRICS_PREF_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    return DEFAULT_METRICS;
  } catch {
    return DEFAULT_METRICS;
  }
}

function KeyMetrics({ stats, predictiveAlertCount, jurisdictionsActive, frameworksMapped, micaReadiness }: {
  stats?: DashboardStats;
  predictiveAlertCount: number;
  jurisdictionsActive: number;
  frameworksMapped: number;
  micaReadiness: number;
}) {
  const [selectedMetricIds, setSelectedMetricIds] = useState<string[]>(getStoredMetrics);
  const [isCustomizing, setIsCustomizing] = useState(false);

  const extras: DashboardExtras = { predictiveAlertCount, jurisdictionsActive, frameworksMapped, micaReadiness };

  const activeMetrics = selectedMetricIds
    .map(id => METRIC_OPTIONS.find(m => m.id === id))
    .filter(Boolean) as MetricDefinition[];

  const toggleMetric = (id: string) => {
    setSelectedMetricIds(prev => {
      let next: string[];
      if (prev.includes(id)) {
        if (prev.length <= 3) return prev;
        next = prev.filter(m => m !== id);
      } else {
        if (prev.length >= 7) return prev;
        next = [...prev, id];
      }
      localStorage.setItem(METRICS_PREF_KEY, JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-end">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1.5"
          onClick={() => setIsCustomizing(!isCustomizing)}
          data-testid="button-customize-metrics"
        >
          <Settings className="h-3 w-3" />
          {isCustomizing ? "Done" : "Customize"}
        </Button>
      </div>

      {isCustomizing && (
        <Card className="p-3 mb-2">
          <p className="text-xs text-muted-foreground mb-2">Choose 3–7 metrics to display (currently {selectedMetricIds.length})</p>
          <div className="flex flex-wrap gap-2">
            {METRIC_OPTIONS.map((metric) => {
              const isSelected = selectedMetricIds.includes(metric.id);
              const Icon = metric.icon;
              return (
                <button
                  key={metric.id}
                  onClick={() => toggleMetric(metric.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all",
                    isSelected
                      ? "bg-primary/10 border-primary/30 text-primary"
                      : "bg-muted/50 border-transparent text-muted-foreground hover:border-border"
                  )}
                  data-testid={`metric-toggle-${metric.id}`}
                >
                  <Icon className="h-3 w-3" />
                  {metric.label}
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* Dense metrics strip — Palantir-style signal-first layout */}
      <div className="border border-border rounded-lg overflow-hidden" data-testid="key-metrics">
        <div className={cn(
          "grid divide-x divide-border",
          activeMetrics.length <= 4 ? "grid-cols-2 sm:grid-cols-4" :
          activeMetrics.length <= 5 ? "grid-cols-2 sm:grid-cols-5" :
          "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
        )}>
          {activeMetrics.map((metric) => {
            const Icon = metric.icon;
            const color = metric.getColor(stats, extras);
            const trend = metric.getTrend?.(stats, extras);
            return (
              <Link href={metric.href} key={metric.id}>
                <div className="px-4 py-3 hover:bg-accent/50 transition-colors cursor-pointer group border-b sm:border-b-0 border-border">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-xl font-bold tabular-nums leading-tight", color)} data-testid={`metric-${metric.id}`}>
                        {metric.getValue(stats, extras)}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5 leading-tight">{metric.label}</p>
                      {trend && (
                        <p className="text-[10px] text-muted-foreground/60 mt-1 truncate leading-tight">{trend}</p>
                      )}
                    </div>
                    <Icon className={cn("h-3.5 w-3.5 shrink-0 mt-0.5 opacity-50", color)} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MissionControlCard() {
  const bestExpansion = useMemo(() => {
    const corridors = BRIDGE_CORRIDORS_IMPORT;
    const sorted = [...corridors].sort((a, b) => b.overlapPercent - a.overlapPercent);
    const top = sorted[0];
    if (!top) return null;
    return {
      label: top.label.split("→")[1]?.trim() || top.targetRegion,
      overlap: top.overlapPercent,
      corridor: top.label,
    };
  }, []);

  return (
    <Card data-testid="card-mission-control">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary" />
            Mission Control
          </CardTitle>
          <Badge variant="secondary" className="text-xs font-mono">Bridge</Badge>
        </div>
        <CardDescription className="text-xs">Select your expansion corridor to filter the entire platform</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <BridgePicker mode="portal" compact />
        {bestExpansion && (
          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/15" data-testid="griot-corridor-recommendation">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 mt-0.5">
              <path fill="currentColor" className="text-amber-400" d="M10 0h4v24h-4z M0 10h24v4H0z M3 2h7v2H3z M3 6h7v2H3z M14 2h7v2h-7z M14 6h7v2h-7z M3 16h7v2H3z M3 20h7v2H3z M14 16h7v2h-7z M14 20h7v2h-7z M2 3h2v7H2z M6 3h2v7H6z M2 14h2v7H2z M6 14h2v7H6z M16 3h2v7h-2z M20 3h2v7h-2z M16 14h2v7h-2z M20 14h2v7h-2z" />
            </svg>
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              <span className="font-semibold text-amber-600 dark:text-amber-400">Griot recommends</span>{" "}
              expanding to {bestExpansion.label} next — {bestExpansion.overlap}% control overlap means most of your existing evidence transfers directly.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AutomatedFeedCard() {
  const { data: meshEvents, isLoading } = useQuery<any[]>({
    queryKey: ["/api/compliance/mesh-events"],
    refetchInterval: 10000,
  });

  const statusStyles: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    resolved: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    anchored: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    critical: "bg-red-500/10 text-red-600 border-red-500/20",
    high: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  };

  const feedItems = useMemo(() => {
    if (!meshEvents || meshEvents.length === 0) {
      return [
        { id: "f1", agent: "Griot", action: "analyzing global mesh synchrony... no active drift detected in mapped corridors", time: "just now", status: "anchored" as const, cta: "View Status", href: "/market/mesh" },
      ];
    }
    return meshEvents.slice(0, 5).map((e, idx) => ({
      id: e.id || `mesh-${idx}`,
      agent: e.type || "Distributed Mesh",
      action: e.description || e.label,
      time: "Live signal",
      status: (e.severity === "critical" || e.severity === "high") ? e.severity : "pending",
      cta: "Resolve Drift",
      href: e.actionUri || "/roadmap"
    }));
  }, [meshEvents]);

  return (
    <Card data-testid="card-automated-feed">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Bot className="w-4 h-4 text-primary" />
            Sovereignty Signal Feed
          </CardTitle>
          <Badge variant="secondary" className="tabular-nums">{feedItems.length}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : (
          feedItems.map((item) => (
            <Link href={item.href} key={item.id}>
              <div className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-accent/50 transition-all group" data-testid={`feed-item-${item.id}`}>
                <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 shrink-0 mt-0.5">
                  <Activity className="w-3.5 h-3.5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs">
                    <span className="font-semibold text-primary">{item.agent}</span>
                    {" "}{item.action}.
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-muted-foreground">{item.time}</span>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full border font-medium capitalize", statusStyles[item.status] || statusStyles.pending)}>
                      {item.status}
                    </span>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="text-[10px] h-6 px-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" data-testid={`button-feed-action-${item.id}`}>
                  {item.cta}
                </Button>
              </div>
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function MicaDeadlineBanner() {
  const micaDeadline = new Date("2026-07-01T00:00:00Z");
  const now = new Date();
  const diffMs = micaDeadline.getTime() - now.getTime();
  const totalDays = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;
  const isUrgent = totalDays <= 60;
  const isWarning = totalDays <= 120;

  if (totalDays <= 0) return null;

  const urgencyClass = isUrgent
    ? "border-red-500/40 bg-red-500/5 dark:border-red-500/30 dark:bg-red-500/10"
    : isWarning
    ? "border-yellow-500/40 bg-yellow-500/5 dark:border-yellow-500/30 dark:bg-yellow-500/10"
    : "border-blue-500/30 bg-blue-500/5 dark:border-blue-500/20 dark:bg-blue-500/10";

  const numberClass = isUrgent
    ? "text-red-600 dark:text-red-400"
    : isWarning
    ? "text-yellow-600 dark:text-yellow-400"
    : "text-blue-600 dark:text-blue-400";

  const impactText = isUrgent
    ? "Evidence velocity must accelerate — submit at least 2 controls/week to stay on track"
    : isWarning
    ? "Current pace projects readiness within deadline — maintain evidence submission rate"
    : "Healthy runway — use this window to front-load complex control evidence";

  return (
    <div className={`flex items-center justify-between gap-4 p-3 rounded-lg border ${urgencyClass}`} data-testid="banner-mica-deadline">
      <div className="flex items-center gap-3">
        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${isUrgent ? "bg-red-500/10" : isWarning ? "bg-yellow-500/10" : "bg-blue-500/10"}`}>
          {isUrgent ? <AlertTriangle className={`w-4 h-4 ${numberClass}`} /> : <Shield className={`w-4 h-4 ${numberClass}`} />}
        </div>
        <div>
          <p className={`text-sm font-medium ${numberClass}`} data-testid="text-mica-deadline-label">MiCA Deadline</p>
          <p className="text-xs text-muted-foreground">July 1, 2026</p>
          <p className="text-[10px] text-muted-foreground/70 mt-0.5 max-w-[320px]" data-testid="text-mica-impact">{impactText}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className={`text-lg font-bold tabular-nums ${numberClass}`} data-testid="text-mica-days-remaining">{totalDays}</p>
          <p className="text-[10px] text-muted-foreground">{weeks}w {days}d</p>
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="sm" variant={isUrgent ? "destructive" : "outline"} className="h-8 text-xs" data-testid="button-mica-readiness" asChild>
              <Link href="/casp-licensing">Check Readiness <ArrowRight className="w-3 h-3 ml-1" /></Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p className="text-xs">Review your MiCA readiness status — no actions triggered</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}

const CORRIDOR_FLAGS: Record<string, string> = {
  Africa: "🌍",
  EU: "🇪🇺",
  US: "🇺🇸",
  International: "🌐",
};

function getCorridorStatus(corridor: (typeof BRIDGE_CORRIDORS_IMPORT)[0]) {
  const gaps = corridor.criticalGaps ?? [];
  const critical = gaps.filter(g => g.severity === "critical").length;
  const high = gaps.filter(g => g.severity === "high").length;
  if (critical >= 3) {
    return { status: "red" as const, label: "Blocked", blocker: gaps.find(g => g.severity === "critical")?.gapName ?? null };
  }
  if (critical >= 1 || high >= 3) {
    const top = gaps.find(g => g.severity === "critical") ?? gaps.find(g => g.severity === "high");
    return { status: "amber" as const, label: "Needs Work", blocker: top?.gapName ?? null };
  }
  return { status: "green" as const, label: "On Track", blocker: null };
}

const CORRIDOR_STATUS_STYLES = {
  red:   { dot: "bg-red-500",     text: "text-red-600 dark:text-red-400",     border: "border-red-200 dark:border-red-800",     bg: "bg-red-500/5" },
  amber: { dot: "bg-amber-500",   text: "text-amber-600 dark:text-amber-400", border: "border-amber-200 dark:border-amber-800", bg: "bg-amber-500/5" },
  green: { dot: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400", border: "border-border", bg: "" },
};

function ActiveCorridorGrid() {
  const corridors = useMemo(() => {
    const order = { red: 0, amber: 1, green: 2 };
    return [...BRIDGE_CORRIDORS_IMPORT]
      .map(c => ({ ...c, health: getCorridorStatus(c) }))
      .sort((a, b) => order[a.health.status] - order[b.health.status]);
  }, []);

  const blockedCount  = corridors.filter(c => c.health.status === "red").length;
  const needsWorkCount = corridors.filter(c => c.health.status === "amber").length;

  return (
    <div className="space-y-3" data-testid="active-corridor-grid">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Active Corridors</h2>
          <span className="text-xs text-muted-foreground">— {corridors.length} market{corridors.length !== 1 ? "s" : ""}</span>
        </div>
        <div className="flex items-center gap-2">
          {blockedCount > 0 && (
            <span className="text-[10px] font-semibold text-red-600 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-200 dark:border-red-800">
              {blockedCount} blocked
            </span>
          )}
          {needsWorkCount > 0 && (
            <span className="text-[10px] font-semibold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
              {needsWorkCount} needs work
            </span>
          )}
          <Link href="/cross-border-bridge">
            <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-muted-foreground">
              Full mesh <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {corridors.map(corridor => {
          const { status, label, blocker } = corridor.health;
          const ss = CORRIDOR_STATUS_STYLES[status];
          const gapCount = (corridor.criticalGaps ?? []).filter(g => g.severity === "critical" || g.severity === "high").length;
          return (
            <Link key={corridor.id} href={`/cross-border-bridge?source=${corridor.sourceRegion}&target=${corridor.targetRegion}`}>
              <Card
                className={cn("hover:shadow-md transition-all cursor-pointer", ss.border, ss.bg)}
                data-testid={`corridor-card-${corridor.id}`}
              >
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-lg leading-none">{CORRIDOR_FLAGS[corridor.sourceRegion]}</span>
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                      <span className="text-lg leading-none">{CORRIDOR_FLAGS[corridor.targetRegion]}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={cn("h-1.5 w-1.5 rounded-full", ss.dot)} />
                      <span className={cn("text-[10px] font-semibold", ss.text)}>{label}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-foreground truncate">{corridor.label}</p>
                    {blocker && (
                      <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{blocker}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-muted-foreground">Readiness</span>
                      <span className="font-medium tabular-nums">{corridor.overlapPercent}%</span>
                    </div>
                    <Progress value={corridor.overlapPercent} className="h-1.5" />
                  </div>
                  {gapCount > 0 ? (
                    <div className="flex items-center gap-1 pt-1 border-t border-border/60">
                      <AlertTriangle className={cn("h-3 w-3 shrink-0", ss.text)} />
                      <span className={cn("text-[10px] font-medium", ss.text)}>
                        {gapCount} gap{gapCount !== 1 ? "s" : ""} to resolve
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 pt-1 border-t border-border/60">
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">No blockers</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function SupportingShortcuts({ stats, upcomingDeadlines }: { stats?: DashboardStats; upcomingDeadlines: UpcomingDeadline[] }) {
  const urgentDeadlines = upcomingDeadlines.filter(d => d.priority === "high").length;
  const shortcuts = [
    {
      label: "Evidence Vault",
      href: "/evidence-library",
      icon: Database,
      description: "Upload & review",
      count: null as number | null,
      urgent: false,
    },
    {
      label: "Assessments",
      href: "/privacy-assessments",
      icon: FileCheck,
      description: "DPIAs & risk reviews",
      count: stats?.pendingDpias ?? 0,
      urgent: (stats?.pendingDpias ?? 0) > 0,
    },
    {
      label: "Audit Prep",
      href: "/audit/gap-analysis",
      icon: ClipboardList,
      description: "Control gap analysis",
      count: null,
      urgent: false,
    },
    {
      label: "Policies",
      href: "/policies",
      icon: FileText,
      description: "Manage frameworks",
      count: null,
      urgent: false,
    },
    {
      label: "Deadlines",
      href: "/compliance-calendar",
      icon: CalendarDays,
      description: "Upcoming due dates",
      count: upcomingDeadlines.length,
      urgent: urgentDeadlines > 0,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" data-testid="supporting-shortcuts">
      {shortcuts.map(s => {
        const Icon = s.icon;
        return (
          <Link key={s.label} href={s.href}>
            <div className={cn(
              "flex flex-col gap-2 p-3 rounded-lg border hover:bg-accent/50 hover:border-primary/20 transition-all group cursor-pointer",
              s.urgent ? "border-amber-200 dark:border-amber-800" : "border-border"
            )} data-testid={`shortcut-${s.label.toLowerCase().replace(/\s+/g, "-")}`}>
              <div className="flex items-center justify-between">
                <div className={cn("h-7 w-7 rounded-md flex items-center justify-center", s.urgent ? "bg-amber-500/10" : "bg-primary/10")}>
                  <Icon className={cn("h-3.5 w-3.5", s.urgent ? "text-amber-500" : "text-primary")} />
                </div>
                {s.count !== null && s.count > 0 && (
                  <span className={cn("text-[10px] font-bold tabular-nums px-1.5 py-0.5 rounded-full", s.urgent ? "bg-amber-500/15 text-amber-600 dark:text-amber-400" : "bg-muted text-muted-foreground")}>
                    {s.count}
                  </span>
                )}
              </div>
              <div>
                <p className="text-xs font-medium group-hover:text-primary transition-colors">{s.label}</p>
                <p className="text-[10px] text-muted-foreground leading-tight">{s.description}</p>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

const premiumFeatures: {
  feature: PremiumFeature;
  label: string;
  description: string;
  href: string;
  icon: React.ElementType;
  tier: string;
}[] = [
  { feature: "ai_assistant", label: "AI Compliance Assistant", description: "Get intelligent guidance on compliance questions", href: "/ai-assistant", icon: Bot, tier: "starter" },
  { feature: "regulatory_intelligence", label: "Regulatory Intelligence", description: "Track regulatory changes and updates", href: "/regulatory-intelligence", icon: Brain, tier: "starter" },
  { feature: "ai_governance", label: "AI Governance", description: "Manage AI risk and EU AI Act compliance", href: "/ai-governance", icon: Shield, tier: "professional" },
  { feature: "advanced_workflows", label: "Advanced Workflows", description: "Build custom automation workflows", href: "/automation-hub?tab=workflows", icon: Workflow, tier: "professional" },
  { feature: "blockchain_analytics", label: "Blockchain Analytics", description: "Track on-chain data and privacy", href: "/evidence-hub?tab=blockchain-verification", icon: Blocks, tier: "professional" },
  { feature: "privacy_ops", label: "Privacy Operations Center", description: "Unified privacy operations dashboard", href: "/privacy-ops", icon: Zap, tier: "enterprise" },
];

function PremiumFeaturesCard({ subscriptionTier }: { subscriptionTier?: string }) {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);

  if (isPlatformStaff(user)) return null;

  const lockedFeatures = premiumFeatures.filter(f => {
    const tierHierarchy = ["diy", "starter", "professional", "enterprise", "custom"];
    const userTierIndex = tierHierarchy.indexOf(subscriptionTier || "diy");
    const featureTierIndex = tierHierarchy.indexOf(f.tier);
    return userTierIndex < featureTierIndex;
  });

  if (lockedFeatures.length === 0) return null;

  const displayFeatures = lockedFeatures.slice(0, 3);

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <Card data-testid="card-premium-features">
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-3 cursor-pointer hover:bg-accent/50 transition-colors rounded-t-lg" data-testid="button-toggle-premium">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-500" />
                Unlock Premium
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">{lockedFeatures.length}</Badge>
                <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", isExpanded && "rotate-180")} />
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-2 pt-0">
            {displayFeatures.map((feature) => {
              const FeatureIcon = feature.icon;
              return (
                <Link href={feature.href} key={feature.feature}>
                  <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors group" data-testid={`premium-feature-${feature.feature}`}>
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 shrink-0">
                      <FeatureIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{feature.label}</p>
                      <p className="text-xs text-muted-foreground truncate">{feature.description}</p>
                    </div>
                    <Lock className="w-4 h-4 text-muted-foreground shrink-0 group-hover:text-amber-500 transition-colors" />
                  </div>
                </Link>
              );
            })}
            <Button variant="outline" className="w-full mt-2" asChild data-testid="button-view-plans">
              <Link href="/pricing">View Plans <ArrowRight className="w-4 h-4 ml-2" /></Link>
            </Button>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [showMilestoneNudge, setShowMilestoneNudge] = useState(true);
  const [isGriotOnboardingOpen, setIsGriotOnboardingOpen] = useState(
    user?.role === "org_admin" && !user?.hasSeenGriotOnboarding
  );

  const dashboardTour = useTour({
    tourId: tourConfigs.dashboard.id,
    steps: tourConfigs.dashboard.steps,
    autoStart: true
  });

  const { data: stats, isLoading: statsLoading, isError: isErrorStats } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"]
  });

  const { data: predictiveData } = useQuery<{ tasks: any[]; summary: Record<string, number> }>({
    queryKey: ["/api/predictive/insights"]
  });
  const predictiveAlertCount = predictiveData?.tasks?.length ?? 0;

  const { data: roadmapTasks } = useQuery<RoadmapTask[]>({
    queryKey: ["/api/roadmap"]
  });

  const { data: orgProfile } = useQuery<OrgProfile>({
    queryKey: ["/api/org-profile"]
  });

  const dismissNudgePermanentlyMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/org-profile/dismiss-nudge-permanently", { nudgeId: "milestone_celebration" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/org-profile"] });
      setShowMilestoneNudge(false);
    }
  });

  const recordNudgeShownMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/org-profile/nudge-shown");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/org-profile"] });
    }
  });

  const getPhaseProgress = (phaseId: string) => {
    if (!roadmapTasks) return 0;
    const phaseTasks = roadmapTasks.filter((t) => t.phase === phaseId);
    if (phaseTasks.length === 0) return 0;
    const completed = phaseTasks.filter((t) => t.isCompleted).length;
    return Math.round((completed / phaseTasks.length) * 100);
  };

  const currentPhaseIndex = journeyPhases.findIndex((phase) => getPhaseProgress(phase.id) < 100);
  const currentPhase = currentPhaseIndex >= 0 ? journeyPhases[currentPhaseIndex] : journeyPhases[journeyPhases.length - 1];
  const overallProgress = Math.round(
    journeyPhases.reduce((acc, phase) => acc + getPhaseProgress(phase.id), 0) / journeyPhases.length
  );

  const isDIYTier = orgProfile?.onboardingMode === "manual" && orgProfile?.subscriptionTier === "diy";
  const policiesCount = orgProfile?.regulations?.length || 0;
  const regulationsCount = orgProfile?.regulations?.length || 0;

  const accountAge = orgProfile?.createdAt
    ? (new Date().getTime() - new Date(orgProfile.createdAt).getTime()) / (1000 * 60 * 60 * 24)
    : 0;
  const nudgeGracePeriodPassed = accountAge >= 7;

  const lastNudgeShown = orgProfile?.lastNudgeShownAt ? new Date(orgProfile.lastNudgeShownAt) : null;
  const hoursSinceLastNudge = lastNudgeShown
    ? (new Date().getTime() - lastNudgeShown.getTime()) / (1000 * 60 * 60)
    : Infinity;
  const nudgeCooldownPassed = hoursSinceLastNudge >= 24;

  const shouldShowMilestoneNudge =
    isDIYTier &&
    showMilestoneNudge &&
    policiesCount >= 5 &&
    nudgeGracePeriodPassed &&
    nudgeCooldownPassed &&
    !orgProfile?.nudgesDismissedPermanently?.includes("milestone_celebration");

  const upcomingDeadlines = useMemo((): UpcomingDeadline[] => {
    if (!predictiveData?.tasks) return [];
    return predictiveData.tasks
      .filter((t: any) => t.dueDate)
      .slice(0, 5)
      .map((t: any) => ({
        id: t.id ?? t.sourceEntityType,
        title: t.title,
        dueDate: t.dueDate as string,
        type: t.sourceEntityType ?? "compliance_audit",
        priority: (t.priority === "critical" ? "high" : t.priority) as "high" | "medium" | "low"
      }));
  }, [predictiveData]);


  const formattedDate = useMemo(() => {
    const now = new Date();
    return now.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }, []);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    const timeGreeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const name = user?.firstName || user?.email?.split("@")[0];
    return name ? `${timeGreeting}, ${name}` : timeGreeting;
  }, [user?.firstName, user?.email]);

  const { data: healthData } = useQuery<{ score: number; breakdown: Record<string, number> }>({
    queryKey: ["/api/dashboard/health-score"],
  });
  const healthScore = healthData?.score ?? 0;

  const { data: streakData } = useQuery<{ streakDays: number; active: boolean }>({
    queryKey: ["/api/dashboard/streak"],
  });
  const streakDays = streakData?.streakDays ?? 0;

  const { data: readinessPathsData } = useQuery<{ paths: DashboardReadinessPath[] }>({
    queryKey: ["/api/readiness-paths"],
  });
  const readinessPaths = readinessPathsData?.paths ?? [];

  const jurisdictionsActive = useMemo(() =>
    new Set(readinessPaths.map(p => p.jurisdictionCode || p.jurisdiction)).size
  , [readinessPaths]);

  const frameworksMapped = readinessPaths.length;

  const micaReadiness = useMemo(() => {
    const micaPath = readinessPaths.find(p => p.frameworkId?.toUpperCase().includes("MICA"));
    if (!micaPath || micaPath.requiredControls === 0) return 0;
    return Math.round((micaPath.completedControls / micaPath.requiredControls) * 100);
  }, [readinessPaths]);

  if (statsLoading) {
    return (
      <div className="max-w-[1400px] mx-auto space-y-5" data-testid="page-dashboard-loading">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="space-y-1.5">
            <Skeleton className="h-7 w-72" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-9 w-9 rounded-full" />
          </div>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-5">
            <Skeleton className="h-72 rounded-xl" />
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
              {[1,2,3,4].map(i => <Skeleton key={i} className="h-36 rounded-xl" />)}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto space-y-5" data-testid="page-dashboard">
      <GuidedTour
        isActive={dashboardTour.isActive}
        currentStep={dashboardTour.currentStep}
        currentStepData={dashboardTour.currentStepData}
        totalSteps={dashboardTour.totalSteps}
        onNext={dashboardTour.nextStep}
        onPrev={dashboardTour.prevStep}
        onSkip={dashboardTour.skipTour}
        onEnd={dashboardTour.endTour}
      />

      {/* Work-first hero header */}
      <div
        className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-3 border-b border-border"
        data-tour-step="dashboard-overview"
      >
        <div className="min-w-0">
          <h1
            className="text-xl font-bold tracking-tight"
            data-testid="text-welcome-greeting"
          >
            What needs your attention today?
          </h1>
          <div className="flex items-center gap-2.5 flex-wrap mt-1">
            <p className="text-sm text-muted-foreground" data-testid="text-current-date">
              {greeting} · {formattedDate}
            </p>
            <StreakCounter days={streakDays} />
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <WorkflowModeActivator />
          <ConfidenceBadge lastUpdated={orgProfile?.updatedAt || new Date()} />
          <HealthScoreRing score={healthScore} size={36} compact />
          <RestartTourButton
            isCompleted={dashboardTour.isCompleted}
            onRestart={dashboardTour.restartTour}
          />
        </div>
      </div>

      {shouldShowMilestoneNudge && (
        <MilestoneNudge
          policiesCount={policiesCount}
          regulationsCount={regulationsCount}
          onDismiss={() => {
            recordNudgeShownMutation.mutate();
            setShowMilestoneNudge(false);
          }}
          onPermanentDismiss={() => {
            recordNudgeShownMutation.mutate();
            dismissNudgePermanentlyMutation.mutate();
          }}
        />
      )}

      <Tabs defaultValue="today" className="w-full" data-testid="tabs-customer-dashboard">
        <TabsList className="mb-4" data-testid="tablist-customer-dashboard">
          <TabsTrigger value="today" data-testid="tab-today">
            <InboxIconLR className="h-4 w-4 mr-1.5" /> Today
          </TabsTrigger>
          <TabsTrigger value="metrics" data-testid="tab-metrics">
            <BarChart3IconLR className="h-4 w-4 mr-1.5" /> Metrics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="mt-0 space-y-5" data-testid="tabcontent-today">
          {/* Primary layout: Work Inbox (2/3) + Griot AI rail (1/3) */}
          <div className="grid gap-5 lg:grid-cols-3" data-tour-step="dashboard-actions">
            <div className="lg:col-span-2 space-y-5">
              {/* Today — unified work inbox aggregated across all sources */}
              <TodayInbox portal="customer" />
            </div>
            {/* Right AI rail: Griot intelligence + MiCA deadline */}
            <div className="space-y-4">
              <SovereignIntelligenceCenter />
              <MicaDeadlineBanner />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="metrics" className="mt-0 space-y-5" data-testid="tabcontent-metrics">
          {/* Active Corridors — the lens for prioritisation */}
          <ErrorBoundary fallback={null}>
            <ActiveCorridorGrid />
          </ErrorBoundary>

          {/* Supporting shortcuts — quick access to hub pages */}
          <SupportingShortcuts stats={stats} upcomingDeadlines={upcomingDeadlines} />

          {/* Compliance signal strip — key metrics at a glance */}
          <div data-tour-step="dashboard-widgets">
            <KeyMetrics
              stats={stats}
              predictiveAlertCount={predictiveAlertCount}
              jurisdictionsActive={jurisdictionsActive}
              frameworksMapped={frameworksMapped}
              micaReadiness={micaReadiness}
            />
          </div>

          {/* Secondary row — focused customer surfaces only */}
          <div className="grid gap-4 lg:grid-cols-3">
            <SmartRecommendations />
            <ProgressMilestone
              progress={overallProgress}
              phases={journeyPhases}
              getPhaseProgress={getPhaseProgress}
            />
            <PremiumFeaturesCard subscriptionTier={orgProfile?.subscriptionTier || undefined} />
          </div>
        </TabsContent>
      </Tabs>

      <GriotOnboardingModal
        open={isGriotOnboardingOpen}
        onClose={() => setIsGriotOnboardingOpen(false)}
      />
    </div>
  );
}
