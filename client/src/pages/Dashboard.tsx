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
  Blocks,
  Crown,
  CalendarDays,
} from "lucide-react";
import { Link } from "wouter";
import type { RoadmapTask, OrgProfile } from "@shared/schema";
import { MilestoneNudge } from "@/components/ui/UpgradeNudge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth, isPlatformStaff } from "@/hooks/use-auth";
import { useFeatureAccess, getTierLabel, type PremiumFeature } from "@/hooks/use-entitlements";
import { GuidedTour, RestartTourButton } from "@/components/guidance/GuidedTour";
import { useTour, tourConfigs } from "@/hooks/use-tour";
import { RealTimeComplianceWidget } from "@/components/dashboard/RealTimeComplianceWidget";
import { RegulatoryUpdateNotifications } from "@/components/dashboard/RegulatoryUpdateNotifications";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import AIRecommendationsWidget from "@/components/ai/AIRecommendationsWidget";
import OnboardingNudgesWidget from "@/components/guidance/OnboardingNudgesWidget";
import { TodaysFocusWidget } from "@/components/dashboard/TodaysFocusWidget";
import { CompliancePostureScore } from "@/components/dashboard/CompliancePostureScore";
import { ControlEffectivenessRollup } from "@/components/dashboard/ControlEffectivenessRollup";
import { RiskHeatmap } from "@/components/dashboard/RiskHeatmap";
import { AuditReadinessIndicator } from "@/components/dashboard/AuditReadinessIndicator";
import { ComplianceNerveCenter } from "@/components/dashboard/ComplianceNerveCenter";
import { PredictiveInsightsWidget } from "@/components/dashboard/PredictiveInsightsWidget";

// Human-readable priority labels
const priorityLabels: Record<string, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

// Human-readable deadline type labels
const deadlineTypeLabels: Record<string, string> = {
  compliance_audit: "Compliance Audit",
  policy_review: "Policy Review",
  regulatory_deadline: "Regulatory Deadline",
  training_due: "Training Due",
  certification_renewal: "Certification Renewal",
  vendor_review: "Vendor Review",
  risk_assessment: "Risk Assessment",
  dsar_deadline: "DSAR Deadline",
};

// Format raw type values to human-readable labels
const formatDeadlineType = (type: string): string => {
  if (deadlineTypeLabels[type]) return deadlineTypeLabels[type];
  // Fallback: convert snake_case to Title Case
  return type
    .split("_")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

// Format priority to human-readable label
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

interface UpcomingDeadline {
  id: string;
  title: string;
  dueDate: string;
  type: string;
  priority: "high" | "medium" | "low";
}

const journeyPhases = [
  { id: "discovery", label: "Discovery", icon: Database },
  { id: "policy_legal", label: "Policy", icon: FileCheck },
  { id: "technical", label: "Technical", icon: Shield },
  { id: "operationalization", label: "Operations", icon: Zap },
  { id: "testing", label: "Testing", icon: Target },
  { id: "verification", label: "Certification", icon: CheckCircle2 },
];

const nextActionSuggestions: Record<string, { title: string; description: string; href: string; icon: React.ElementType }> = {
  discovery: {
    title: "Map Your Data Landscape",
    description: "Start by inventorying your data assets to understand what you're protecting.",
    href: "/data-inventory",
    icon: Database,
  },
  policy_legal: {
    title: "Build Your Privacy Framework",
    description: "Create essential policies and establish your legal basis for data processing.",
    href: "/policies",
    icon: FileCheck,
  },
  technical: {
    title: "Implement Security Controls",
    description: "Set up technical safeguards and connect your existing security tools.",
    href: "/enterprise-controls",
    icon: Shield,
  },
  operationalization: {
    title: "Operationalize Your Program",
    description: "Configure workflows for DSARs, consent, and vendor management.",
    href: "/dsar",
    icon: Zap,
  },
  testing: {
    title: "Validate & Train",
    description: "Run audits and ensure your team is trained on privacy procedures.",
    href: "/audit-center",
    icon: Target,
  },
  verification: {
    title: "Gather Evidence for Certification",
    description: "Compile your evidence library and prepare for compliance certification.",
    href: "/evidence-library",
    icon: CheckCircle2,
  },
};

function NextActionHero({
  currentPhase,
  overallProgress,
  phaseName,
}: {
  currentPhase: string;
  overallProgress: number;
  phaseName: string;
}) {
  const action = nextActionSuggestions[currentPhase] || nextActionSuggestions.discovery;
  const ActionIcon = action.icon;
  const isComplete = overallProgress === 100;

  if (isComplete) {
    return (
      <Card data-testid="hero-complete">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/10 shrink-0">
              <PartyPopper className="w-7 h-7 text-emerald-500" />
            </div>
            <div className="flex-1 space-y-1">
              <h2 className="text-xl font-bold">
                Congratulations! Your Program is Complete
              </h2>
              <p className="text-muted-foreground">
                You've successfully built a comprehensive privacy compliance program. Continue monitoring and maintaining your certifications.
              </p>
            </div>
            <Button asChild size="lg" className="gap-2 shrink-0" data-testid="button-view-reports">
              <Link href="/reports">
                View Reports
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="hero-next-action">
      <CardContent className="p-6">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 shrink-0">
              <ActionIcon className="w-7 h-7 text-primary" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">
                  <Rocket className="w-3 h-3 mr-1" />
                  Your Next Step
                </Badge>
                <span className="text-sm text-muted-foreground">Phase: {phaseName}</span>
              </div>
              <h2 className="text-xl font-bold">{action.title}</h2>
              <p className="text-muted-foreground">{action.description}</p>
            </div>
            <Button asChild size="lg" className="gap-2 shrink-0" data-testid="button-continue-journey">
              <Link href={action.href}>
                Continue
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Overall Progress</span>
              <span className="font-medium">{overallProgress}%</span>
            </div>
            <Progress value={overallProgress} className="h-2" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function JourneyProgress({
  phases,
  getPhaseProgress,
  currentPhaseId,
  overallProgress,
}: {
  phases: typeof journeyPhases;
  getPhaseProgress: (id: string) => number;
  currentPhaseId: string;
  overallProgress: number;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const completedPhases = phases.filter(p => getPhaseProgress(p.id) === 100).length;

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <Card data-testid="card-journey-progress">
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-3 cursor-pointer hover-elevate rounded-t-lg" data-testid="button-toggle-journey">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Compliance Journey
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {completedPhases}/{phases.length} Complete
                </Badge>
                <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", isExpanded && "rotate-180")} />
              </div>
            </div>
            {!isExpanded && (
              <div className="flex items-center gap-2 mt-2">
                <Progress value={overallProgress} className="h-2 flex-1" />
                <span className="text-sm font-medium text-muted-foreground">{overallProgress}%</span>
              </div>
            )}
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-3 pt-0">
            {phases.map((phase, index) => {
              const progress = getPhaseProgress(phase.id);
              const isComplete = progress === 100;
              const isCurrent = phase.id === currentPhaseId;

              return (
                <div
                  key={phase.id}
                  className={cn(
                    "flex items-center gap-3 p-2 rounded-lg transition-colors duration-200",
                    isCurrent && "bg-primary/5"
                  )}
                  data-testid={`journey-phase-${phase.id}`}
                >
                  <div
                    className={cn(
                      "flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold shrink-0 transition-all duration-300",
                      isComplete && "bg-emerald-500 text-white",
                      isCurrent && "bg-primary text-primary-foreground animate-pulse",
                      !isComplete && !isCurrent && "bg-muted text-muted-foreground"
                    )}
                  >
                    {isComplete ? <CheckCircle2 className="w-4 h-4" /> : index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-medium truncate ${isComplete ? "text-emerald-600 dark:text-emerald-400" : ""}`}>
                        {phase.label}
                      </span>
                      <span className="text-xs text-muted-foreground shrink-0">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-1.5 mt-1" />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

function NeedsAttentionCard({
  stats,
  upcomingDeadlines,
}: {
  stats?: DashboardStats;
  upcomingDeadlines: UpcomingDeadline[];
}) {
  const attentionItems: { title: string; description: string; href: string; icon: React.ElementType; priority: "high" | "medium" | "low"; typeLabel?: string }[] = [];

  if (stats?.openIncidents && stats.openIncidents > 0) {
    attentionItems.push({
      title: `${stats.openIncidents} Open Incident${stats.openIncidents > 1 ? "s" : ""}`,
      description: "Review and respond to security incidents",
      href: "/incident-hub?tab=response",
      icon: AlertTriangle,
      priority: "high",
    });
  }

  if (stats?.activeDsars && stats.activeDsars > 0) {
    attentionItems.push({
      title: `${stats.activeDsars} Active DSAR${stats.activeDsars > 1 ? "s" : ""}`,
      description: "Subject access requests awaiting action",
      href: "/dsar",
      icon: Users,
      priority: "medium",
    });
  }

  if (stats?.trainingCompletion !== undefined && stats.trainingCompletion < 100) {
    attentionItems.push({
      title: `Training ${stats.trainingCompletion}% Complete`,
      description: "Complete required privacy training modules",
      href: "/training",
      icon: GraduationCap,
      priority: "low",
    });
  }

  upcomingDeadlines.slice(0, 2).forEach((deadline) => {
    const typeLabel = formatDeadlineType(deadline.type);
    attentionItems.push({
      title: deadline.title || typeLabel,
      description: `Due: ${new Date(deadline.dueDate).toLocaleDateString()}`,
      href: "/compliance-calendar",
      icon: Clock,
      priority: deadline.priority,
      typeLabel,
    });
  });

  if (attentionItems.length === 0) {
    return (
      <Card data-testid="card-all-clear">
        <CardContent className="p-6 text-center">
          <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 rounded-full bg-emerald-500/10">
            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
          </div>
          <h3 className="font-semibold text-emerald-600 dark:text-emerald-400">All Clear</h3>
          <p className="text-sm text-muted-foreground mt-1">No items need immediate attention</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-needs-attention">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-500" />
          Needs Attention
          <Badge variant="secondary" className="ml-auto">{attentionItems.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {attentionItems.slice(0, 4).map((item, index) => {
          const ItemIcon = item.icon;
          const priorityColors = {
            high: "bg-red-500/10 text-red-600 dark:text-red-400",
            medium: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
            low: "bg-muted text-muted-foreground",
          };
          return (
            <Link href={item.href} key={index}>
              <div
                className="flex items-center gap-3 p-3 rounded-lg transition-colors hover-elevate"
                data-testid={`attention-item-${index}`}
              >
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full shrink-0 ${
                    item.priority === "high"
                      ? "bg-red-500/10 text-red-500"
                      : item.priority === "medium"
                      ? "bg-amber-500/10 text-amber-500"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <ItemIcon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">{item.title}</p>
                    <Badge variant="outline" className={`text-xs shrink-0 ${priorityColors[item.priority]}`}>
                      {formatPriority(item.priority)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {item.typeLabel ? `${item.typeLabel} • ` : ""}{item.description}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}

function QuickStatsRow({ stats, hasData, predictiveAlertCount }: { stats?: DashboardStats; hasData?: boolean; predictiveAlertCount?: number }) {
  // Show actual values when data exists, show "—" placeholder only when explicitly no data
  const getValue = (value: number | undefined, suffix?: string) => {
    if (value === undefined && !hasData) return "—";
    const numValue = value ?? 0;
    return suffix ? `${numValue}${suffix}` : numValue;
  };

  const alertCount = predictiveAlertCount ?? 0;

  const items = [
    {
      label: "Active DSARs",
      value: getValue(stats?.activeDsars),
      href: "/dsar",
      icon: Users,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      subtitle: stats?.activeDsars === 0 ? "None pending" : undefined,
    },
    {
      label: "Open Incidents",
      value: getValue(stats?.openIncidents),
      href: "/incident-hub?tab=response",
      icon: AlertTriangle,
      color: stats?.openIncidents ? "text-red-500" : "text-emerald-500",
      bgColor: stats?.openIncidents ? "bg-red-500/10" : "bg-emerald-500/10",
      subtitle: stats?.openIncidents === 0 ? "All clear" : undefined,
    },
    {
      label: "Training",
      value: getValue(stats?.trainingCompletion, "%"),
      href: "/training",
      icon: GraduationCap,
      color: "text-violet-500",
      bgColor: "bg-violet-500/10",
      subtitle: "completion",
    },
    {
      label: "Data Assets",
      value: getValue(stats?.dataCategories),
      href: "/data-inventory",
      icon: Database,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      subtitle: stats?.dataCategories === 0 ? "Not inventoried" : undefined,
    },
    {
      label: "Early Warnings",
      value: alertCount,
      href: "/lifecycle",
      icon: Brain,
      color: alertCount > 0 ? "text-orange-500" : "text-emerald-500",
      bgColor: alertCount > 0 ? "bg-orange-500/10" : "bg-emerald-500/10",
      subtitle: alertCount === 0 ? "All clear" : "predictive alerts",
    },
  ];

  return (
    <StatGrid columns={5}>
      {items.map((item) => (
        <RoundedStatCard
          key={item.label}
          label={item.label}
          value={item.value}
          href={item.href}
          icon={item.icon}
          color={item.color}
          bgColor={item.bgColor}
          subtitle={item.subtitle}
          testId={`stat-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
        />
      ))}
    </StatGrid>
  );
}

// Premium features available for upgrade
const premiumFeatures: { 
  feature: PremiumFeature; 
  label: string; 
  description: string; 
  href: string; 
  icon: React.ElementType;
  tier: string;
}[] = [
  { 
    feature: "ai_assistant", 
    label: "AI Compliance Assistant", 
    description: "Get intelligent guidance on compliance questions",
    href: "/ai-assistant",
    icon: Bot,
    tier: "starter"
  },
  { 
    feature: "regulatory_intelligence", 
    label: "Regulatory Intelligence", 
    description: "Track regulatory changes and updates",
    href: "/regulatory-intelligence",
    icon: Brain,
    tier: "starter"
  },
  { 
    feature: "ai_governance", 
    label: "AI Governance", 
    description: "Manage AI risk and EU AI Act compliance",
    href: "/ai-governance",
    icon: Shield,
    tier: "professional"
  },
  { 
    feature: "advanced_workflows", 
    label: "Advanced Workflows", 
    description: "Build custom automation workflows",
    href: "/automation-hub?tab=workflows",
    icon: Workflow,
    tier: "professional"
  },
  { 
    feature: "blockchain_analytics", 
    label: "Blockchain Analytics", 
    description: "Track on-chain data and privacy",
    href: "/blockchain-hub",
    icon: Blocks,
    tier: "professional"
  },
  { 
    feature: "privacy_ops", 
    label: "Privacy Operations Center", 
    description: "Unified privacy operations dashboard",
    href: "/privacy-ops",
    icon: Zap,
    tier: "enterprise"
  },
];

function PremiumFeaturesCard({ subscriptionTier }: { subscriptionTier?: string }) {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Platform staff see all features as unlocked
  if (isPlatformStaff(user)) {
    return null;
  }
  
  // Filter to show features that are NOT accessible on the current tier
  const lockedFeatures = premiumFeatures.filter(f => {
    const tierHierarchy = ["diy", "starter", "professional", "enterprise", "custom"];
    const userTierIndex = tierHierarchy.indexOf(subscriptionTier || "diy");
    const featureTierIndex = tierHierarchy.indexOf(f.tier);
    return userTierIndex < featureTierIndex;
  });
  
  if (lockedFeatures.length === 0) {
    return null;
  }
  
  // Show only 3 locked features max
  const displayFeatures = lockedFeatures.slice(0, 3);
  
  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <Card data-testid="card-premium-features">
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-3 cursor-pointer hover-elevate rounded-t-lg" data-testid="button-toggle-premium">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-500" />
                Unlock Premium Features
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {lockedFeatures.length} Available
                </Badge>
                <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", isExpanded && "rotate-180")} />
              </div>
            </div>
            <CardDescription>
              Upgrade your plan to access advanced capabilities
            </CardDescription>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-2 pt-0">
            {displayFeatures.map((feature) => {
              const FeatureIcon = feature.icon;
              return (
                <Link href={feature.href} key={feature.feature}>
                  <div
                    className="flex items-center gap-3 p-3 rounded-lg transition-colors hover:bg-muted/50 group"
                    data-testid={`premium-feature-${feature.feature}`}
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/10 text-amber-500 shrink-0">
                      <FeatureIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium truncate">{feature.label}</p>
                        <Badge variant="secondary" className="text-xs px-1.5 py-0">
                          {getTierLabel(feature.tier as any)}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{feature.description}</p>
                    </div>
                    <Lock className="w-4 h-4 text-muted-foreground shrink-0 group-hover:text-amber-500 transition-colors" />
                  </div>
                </Link>
              );
            })}
            <Button variant="outline" className="w-full mt-2" asChild data-testid="button-view-plans">
              <Link href="/pricing">
                View Upgrade Options
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export default function Dashboard() {
  const [showMilestoneNudge, setShowMilestoneNudge] = useState(true);
  
  const dashboardTour = useTour({
    tourId: tourConfigs.dashboard.id,
    steps: tourConfigs.dashboard.steps,
    autoStart: true,
  });

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: predictiveData } = useQuery<{ tasks: any[]; summary: Record<string, number> }>({
    queryKey: ["/api/predictive/insights"],
  });
  const predictiveAlertCount = predictiveData?.tasks?.length ?? 0;

  const { data: roadmapTasks } = useQuery<RoadmapTask[]>({
    queryKey: ["/api/roadmap"],
  });

  const { data: orgProfile } = useQuery<OrgProfile>({
    queryKey: ["/api/org-profile"],
  });

  const dismissNudgePermanentlyMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/org-profile/dismiss-nudge-permanently", { nudgeId: "milestone_celebration" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/org-profile"] });
      setShowMilestoneNudge(false);
    },
  });

  const recordNudgeShownMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/org-profile/nudge-shown");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/org-profile"] });
    },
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
        priority: (t.priority === "critical" ? "high" : t.priority) as "high" | "medium" | "low",
      }));
  }, [predictiveData]);

  const { user } = useAuth();

  const formattedDate = useMemo(() => {
    const now = new Date();
    return now.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, []);

  const greeting = useMemo(() => {
    const name = user?.firstName || user?.email?.split("@")[0];
    return name ? `Welcome back, ${name}` : "Welcome back";
  }, [user?.firstName, user?.email]);

  if (statsLoading) {
    return (
      <div className="space-y-6" data-testid="page-dashboard-loading">
        <div className="space-y-1">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-5 w-48" />
        </div>
        <Skeleton className="h-40 w-full rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-dashboard">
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
      
      <div className="flex items-center justify-between gap-4" data-tour-step="dashboard-overview">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-welcome-greeting">{greeting}</h1>
          <div className="flex items-center gap-2 mt-1">
            <CalendarDays className="w-4 h-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground" data-testid="text-current-date">
              {formattedDate}
            </p>
          </div>
        </div>
        <RestartTourButton
          isCompleted={dashboardTour.isCompleted}
          onRestart={dashboardTour.restartTour}
        />
      </div>
      
      <div data-tour-step="dashboard-getting-started">
        <NextActionHero
          currentPhase={currentPhase.id}
          overallProgress={overallProgress}
          phaseName={currentPhase.label}
        />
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

      <div data-tour-step="dashboard-widgets">
        <QuickStatsRow stats={stats} hasData={!!stats} predictiveAlertCount={predictiveAlertCount} />
      </div>

      <ComplianceNerveCenter />

      <PredictiveInsightsWidget />

      <RegulatoryUpdateNotifications />

      <TodaysFocusWidget />

      {/* Show onboarding nudges for users who haven't completed setup */}
      {overallProgress < 100 && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <AIRecommendationsWidget />
          </div>
          <OnboardingNudgesWidget />
        </div>
      )}

      {/* Show AI recommendations for completed users */}
      {overallProgress >= 100 && (
        <AIRecommendationsWidget />
      )}

      <div className="grid gap-6 lg:grid-cols-3" data-tour-step="dashboard-compliance">
        <div className="lg:col-span-2">
          <RealTimeComplianceWidget orgId={orgProfile?.id} />
        </div>
        <NeedsAttentionCard stats={stats} upcomingDeadlines={upcomingDeadlines} />
      </div>

      <div data-tour-step="dashboard-actions">
        <JourneyProgress
          phases={journeyPhases}
          getPhaseProgress={getPhaseProgress}
          currentPhaseId={currentPhase.id}
          overallProgress={overallProgress}
        />
      </div>

      <div className="space-y-4" data-testid="section-compliance-posture-risk">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          Compliance Posture & Risk
        </h2>
        <div className="grid gap-6 lg:grid-cols-3">
          <CompliancePostureScore />
          <ControlEffectivenessRollup />
          <AuditReadinessIndicator />
        </div>
        <RiskHeatmap />
      </div>

      <PremiumFeaturesCard subscriptionTier={orgProfile?.subscriptionTier || undefined} />
    </div>
  );
}
