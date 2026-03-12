import { useState } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Grid3X3, Layers, Blocks, Shield, Brain, Gavel, ChevronDown, ListChecks, LifeBuoy } from "lucide-react";
import { cn } from "@/lib/utils";
import { featureRegistry, type FeatureDomain } from "@/lib/featureRegistry";

import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { QuickStartChecklist, INDUSTRY_TASKS } from "@/components/guidance/QuickStartChecklist";
import { RecentAndFavorites } from "@/components/dashboard/RecentAndFavorites";
import { CoreCapabilities } from "@/components/dashboard/CoreCapabilities";
import { GRCPosturePanel } from "@/components/dashboard/GRCPosturePanel";
import { SmartDomainZone } from "@/components/dashboard/SmartDomainZone";
import { GuidedTour, RestartTourButton } from "@/components/guidance/GuidedTour";
import { MissionControlSetupWizard } from "@/components/dashboard/MissionControlSetupWizard";
import ProgramStatusWidget from "@/components/dashboard/ProgramStatusWidget";
import { TodaysFocusWidget } from "@/components/dashboard/TodaysFocusWidget";
import { DashboardPresetSelector, useSelectedPreset } from "@/components/dashboard/DashboardPresetSelector";
import { PredictiveAlertsPanel } from "@/components/ai/PredictiveAlertsPanel";
import { DASHBOARD_PRESETS, type DashboardPreset } from "@/lib/roleConfig";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { 
  FileSearch, FileCheck, AlertTriangle, Lock, Target, Database,
  TrendingUp, ClipboardCheck, FolderOpen, Scale, HeartHandshake, Building2,
  HeartPulse, Users, ShieldCheck, Bell, ExternalLink
} from "lucide-react";
import { ChainMonitorWidget, ChainNetworkStatusWidget } from "@/components/integrations/ChainMonitorWidget";
import { useQuery } from "@tanstack/react-query";

import {
  useMissionControlPreferences,
  useFavoriteAndRecentFeatures,
} from "@/hooks/useMissionControlPreferences";
import {
  useComplianceHealth,
  useFrameworkScores,
  usePriorityActions,
  useAIRecommendations,
  useFeatureStats,
  useDomainActivity,
  useUserProfile,
} from "@/hooks/useMissionControlData";
import { useTour, tourConfigs } from "@/hooks/use-tour";

interface DomainZoneItemProps {
  domain: FeatureDomain;
  viewMode: "grid" | "expanded";
  defaultExpandedDomain: string;
  expandedDomains: string[];
  favorites: string[];
  pinnedFeatures: string[];
  featureStats: Record<string, any>;
  onToggleExpand: (domain: string) => void;
  onToggleFavorite: (featureId: string) => void;
  onTogglePin: (featureId: string) => void;
}

function DomainZoneItem({
  domain,
  viewMode,
  defaultExpandedDomain,
  expandedDomains,
  favorites,
  pinnedFeatures,
  featureStats,
  onToggleExpand,
  onToggleFavorite,
  onTogglePin,
}: DomainZoneItemProps) {
  const domainData = useDomainActivity(domain);
  const activityLevel = domainData.data?.activityLevel ?? "low";
  const newFeaturesCount = domainData.data?.newFeaturesCount ?? 0;
  const recommendations = domainData.data?.recommendations ?? [];
  const isExpanded =
    viewMode === "expanded" ||
    expandedDomains.includes(domain) ||
    (viewMode === "grid" && domain === defaultExpandedDomain);

  return (
    <div data-tour-step={`domain-${domain}`}>
      <SmartDomainZone
        domain={domain}
        icon={domainIcons[domain]}
        expanded={isExpanded}
        onToggleExpand={() => onToggleExpand(domain)}
        colors={domainColors[domain]}
        activityLevel={activityLevel}
        newFeaturesCount={newFeaturesCount}
        recommendations={recommendations}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
        onTogglePin={onTogglePin}
        pinnedFeatures={pinnedFeatures}
        featureStats={featureStats}
      />
    </div>
  );
}

const domainColors: Record<
  FeatureDomain,
  { bg: string; border: string; text: string; gradient: string }
> = {
  blockchain_web3: {
    bg: "bg-cyan-500/5",
    border: "border-cyan-500/20",
    text: "text-cyan-500",
    gradient: "from-cyan-500/20 to-transparent",
  },
  program_core: {
    bg: "bg-blue-500/5",
    border: "border-blue-500/20",
    text: "text-blue-500",
    gradient: "from-blue-500/20 to-transparent",
  },
  automation_intelligence: {
    bg: "bg-purple-500/5",
    border: "border-purple-500/20",
    text: "text-purple-500",
    gradient: "from-purple-500/20 to-transparent",
  },
  governance_evidence: {
    bg: "bg-emerald-500/5",
    border: "border-emerald-500/20",
    text: "text-emerald-500",
    gradient: "from-emerald-500/20 to-transparent",
  },
  system_services: {
    bg: "bg-slate-500/5",
    border: "border-slate-500/20",
    text: "text-slate-500",
    gradient: "from-slate-500/20 to-transparent",
  },
};

const domainIcons: Record<FeatureDomain, any> = {
  blockchain_web3: Blocks,
  program_core: Shield,
  automation_intelligence: Brain,
  governance_evidence: Gavel,
  system_services: Layers,
};

export function MissionControlGrid() {
  const [, setLocation] = useLocation();
  const [viewMode, setViewMode] = useState<"grid" | "expanded">("grid");
  const [isSetupWizardOpen, setIsSetupWizardOpen] = useState(false);
  const [showQuickStart, setShowQuickStart] = useState(false);
  const [showDomainZones, setShowDomainZones] = useState(false);

  const {
    preferences,
    toggleFavorite,
    trackFeatureAccess,
    togglePin,
    dismissWelcomeBanner,
    toggleQuickStartTask,
    updateQuickStartTasks,
    toggleDomainExpansion,
  } = useMissionControlPreferences();

  const { user } = useUserProfile();
  const { selectedPreset } = useSelectedPreset();
  const { data: healthData } = useComplianceHealth();
  const { data: frameworksData } = useFrameworkScores();
  const { data: actionsData } = usePriorityActions();
  const { data: recommendationsData } = useAIRecommendations();
  const { data: statsData } = useFeatureStats();

  const currentPresetConfig = DASHBOARD_PRESETS[selectedPreset];
  const score = healthData?.score ?? 0;
  const trend = healthData?.trend ?? "No data";
  const lastUpdated = healthData?.lastUpdated ?? "N/A";
  const frameworks = frameworksData?.frameworks ?? [];
  const priorityActions = actionsData?.actions ?? [];
  const recommendations = recommendationsData?.recommendations ?? [];
  const featureStats = statsData?.stats ?? {};

  const {
    isActive: isTourActive,
    currentStep: tourStep,
    currentStepData: tourStepData,
    totalSteps: tourTotalSteps,
    isCompleted: isTourCompleted,
    startTour,
    nextStep: nextTourStep,
    prevStep: prevTourStep,
    skipTour,
    endTour,
    restartTour,
  } = useTour({
    tourId: tourConfigs.missionControl.id,
    steps: tourConfigs.missionControl.steps,
    autoStart: false,
  });

  const { favoriteFeatures, recentFeatures } = useFavoriteAndRecentFeatures(
    preferences.favorites,
    preferences.recent,
    featureRegistry
  );

  const userIndustry = user?.industry || "default";
  const quickStartTasks =
    preferences.quickStartTasks[userIndustry] ||
    INDUSTRY_TASKS[userIndustry] ||
    INDUSTRY_TASKS.default;

  if (!preferences.quickStartTasks[userIndustry]) {
    updateQuickStartTasks(userIndustry, quickStartTasks);
  }

  const handleToggleTask = (taskId: string) => {
    toggleQuickStartTask(userIndustry, taskId);
  };

  const handleFeatureClick = (featureId: string) => {
    trackFeatureAccess(featureId);
  };

  const handleTakeTour = () => {
    startTour();
  };

  const handleCompleteSetup = () => {
    setIsSetupWizardOpen(true);
  };

  const handleWizardComplete = (wizardPreferences: any) => {
    wizardPreferences.expandedDomains.forEach((domain: string) => {
      if (!preferences.expandedDomains.includes(domain)) {
        toggleDomainExpansion(domain);
      }
    });

    wizardPreferences.pinnedFeatures.forEach((featureId: string) => {
      if (!preferences.pinnedFeatures.includes(featureId)) {
        togglePin(featureId);
      }
    });

    setIsSetupWizardOpen(false);
    dismissWelcomeBanner();
  };

  const domains: FeatureDomain[] = [
    "blockchain_web3",
    "program_core",
    "automation_intelligence",
    "governance_evidence",
  ];

  const defaultExpandedDomain =
    preferences.expandedDomains.length > 0
      ? preferences.expandedDomains[0]
      : "blockchain_web3";

  const hasIncompleteTasks = quickStartTasks.some((t) => !t.completed);
  const hasPriorityActions = priorityActions.length > 0;

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1
              className="text-2xl font-bold"
              data-testid="text-operations-hub-title"
            >
              Operations Hub
            </h1>
            <p className="text-muted-foreground">
              {featureRegistry.length} compliance capabilities at your command
            </p>
          </div>
          <div className="flex items-center gap-2" data-tour-step="view-toggle">
            <DashboardPresetSelector />
            <Tabs
              value={viewMode}
              onValueChange={(v) => setViewMode(v as "grid" | "expanded")}
            >
              <TabsList className="h-9">
                <TabsTrigger
                  value="grid"
                  className="gap-1.5"
                  data-testid="button-view-grid"
                >
                  <Grid3X3 className="h-4 w-4" />
                  <span className="hidden sm:inline">Grid</span>
                </TabsTrigger>
                <TabsTrigger
                  value="expanded"
                  className="gap-1.5"
                  data-testid="button-view-expanded"
                >
                  <Layers className="h-4 w-4" />
                  <span className="hidden sm:inline">Expanded</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => setLocation("/support")}
                  data-testid="button-header-help"
                >
                  <LifeBuoy className="h-4 w-4" />
                  <span className="sr-only">Help & Support</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Help & Support</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>

      {!preferences.welcomeBannerDismissed && user && (
        <WelcomeBanner
          userName={user.name ?? "User"}
          role={user.role ?? "Compliance Officer"}
          industry={
            (user.industry || "crypto-exchange")
              .split("-")
              .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ")
          }
          frameworks={user.frameworks}
          onDismiss={dismissWelcomeBanner}
          onTakeTour={handleTakeTour}
          onCompleteSetup={handleCompleteSetup}
        />
      )}

      <TodaysFocusWidget />

      {/* View-specific widgets based on selected preset */}
      {selectedPreset === "privacy_officer" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <FileSearch className="h-4 w-4 text-blue-500" />
                DSAR Queue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">4</div>
              <p className="text-sm text-muted-foreground">requests pending</p>
              <div className="mt-2 flex gap-2">
                <Badge variant="secondary">2 due today</Badge>
                <Badge variant="outline">1 overdue</Badge>
              </div>
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <HeartHandshake className="h-4 w-4 text-pink-500" />
                Consent Rates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">87%</div>
              <p className="text-sm text-muted-foreground">average opt-in rate</p>
              <Progress value={87} className="mt-2" />
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Scale className="h-4 w-4 text-indigo-500" />
                DPIA Pipeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">3</div>
              <p className="text-sm text-muted-foreground">assessments pending</p>
              <Badge variant="secondary" className="mt-2">2 in review</Badge>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedPreset === "audit_prep" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <FolderOpen className="h-4 w-4 text-purple-500" />
                Evidence Collection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">68%</div>
              <p className="text-sm text-muted-foreground">complete</p>
              <Progress value={68} className="mt-2" />
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Open Findings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">7</div>
              <p className="text-sm text-muted-foreground">require remediation</p>
              <div className="mt-2 flex gap-2">
                <Badge variant="destructive">2 high</Badge>
                <Badge variant="secondary">5 medium</Badge>
              </div>
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-emerald-500" />
                Control Testing
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">142</div>
              <p className="text-sm text-muted-foreground">controls tested</p>
              <Badge variant="outline" className="mt-2">45 remaining</Badge>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedPreset === "security_ops" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                Active Incidents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">2</div>
              <p className="text-sm text-muted-foreground">open incidents</p>
              <Badge variant="destructive" className="mt-2">1 P1 critical</Badge>
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Lock className="h-4 w-4 text-cyan-500" />
                Access Reviews
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">12</div>
              <p className="text-sm text-muted-foreground">reviews pending</p>
              <Badge variant="secondary" className="mt-2">Due in 5 days</Badge>
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-500" />
                Vulnerabilities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">28</div>
              <p className="text-sm text-muted-foreground">open vulnerabilities</p>
              <div className="mt-2 flex gap-2">
                <Badge variant="destructive">4 critical</Badge>
                <Badge variant="secondary">8 high</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedPreset === "executive" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Target className="h-4 w-4 text-emerald-500" />
                Compliance Health
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-500">{score}%</div>
              <p className="text-sm text-muted-foreground">overall score</p>
              <Progress value={score} className="mt-2" />
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-500" />
                Risk Posture
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">Low</div>
              <p className="text-sm text-muted-foreground">risk level</p>
              <Badge variant="outline" className="mt-2 text-emerald-500 border-emerald-500">Improving</Badge>
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-purple-500" />
                Audit Readiness
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">82%</div>
              <p className="text-sm text-muted-foreground">SOC 2 ready</p>
              <Badge variant="secondary" className="mt-2">On track</Badge>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedPreset === "data_steward" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Database className="h-4 w-4 text-amber-500" />
                Data Assets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">156</div>
              <p className="text-sm text-muted-foreground">inventoried assets</p>
              <Badge variant="secondary" className="mt-2">12 need review</Badge>
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-teal-500" />
                Classification Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">91%</div>
              <p className="text-sm text-muted-foreground">classified</p>
              <Progress value={91} className="mt-2" />
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="h-4 w-4 text-indigo-500" />
                Retention Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">5</div>
              <p className="text-sm text-muted-foreground">retention actions due</p>
              <Badge variant="secondary" className="mt-2">3 this week</Badge>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedPreset === "blockchain_ops" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <ChainMonitorWidget />
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-500" />
                Travel Rule Compliance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-500">98%</div>
              <p className="text-sm text-muted-foreground">transactions compliant</p>
              <Progress value={98} className="mt-2" />
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Lock className="h-4 w-4 text-cyan-500" />
                Crypto-Shredding Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">12</div>
              <p className="text-sm text-muted-foreground">secure erasures (30d)</p>
              <Badge variant="secondary" className="mt-2">All verified</Badge>
            </CardContent>
          </Card>
          <ChainNetworkStatusWidget />
        </div>
      )}

      {selectedPreset === "healthcare_compliance" && (
        <HealthcareDashboardCards />
      )}

      {selectedPreset === "third_party_risk" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="h-4 w-4 text-orange-500" />
                Vendor Risk Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">24</div>
              <p className="text-sm text-muted-foreground">active vendors</p>
              <div className="mt-2 flex gap-2">
                <Badge variant="destructive">3 high risk</Badge>
                <Badge variant="secondary">6 medium</Badge>
              </div>
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-blue-500" />
                Assessment Pipeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">8</div>
              <p className="text-sm text-muted-foreground">assessments in progress</p>
              <Badge variant="secondary" className="mt-2">4 due this month</Badge>
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-emerald-500" />
                BAA/DPA Coverage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">88%</div>
              <p className="text-sm text-muted-foreground">agreements current</p>
              <Progress value={88} className="mt-2" />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Default views (compliance_manager, general, or any unmatched preset) show the standard dashboard */}
      {(selectedPreset === "compliance_manager" || selectedPreset === "general" || 
        !["privacy_officer", "audit_prep", "security_ops", "executive", "data_steward", "blockchain_ops", "healthcare_compliance", "third_party_risk"].includes(selectedPreset)) && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2" data-tour-step="compliance-health">
              <GRCPosturePanel />
            </div>
            <div className="lg:col-span-1">
              <PredictiveAlertsPanel />
            </div>
          </div>
        </div>
      )}

      {hasIncompleteTasks && (
        hasPriorityActions ? (
          <Collapsible open={showQuickStart} onOpenChange={setShowQuickStart}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-between h-auto py-3 px-4 border rounded-lg bg-muted/30"
                data-testid="button-toggle-quickstart"
              >
                <span className="flex items-center gap-2 text-sm font-medium">
                  <ListChecks className="h-4 w-4" />
                  Quick Start Checklist
                  <span className="text-xs text-muted-foreground">
                    ({quickStartTasks.filter(t => !t.completed).length} remaining)
                  </span>
                </span>
                <ChevronDown className={cn("h-4 w-4 transition-transform", showQuickStart && "rotate-180")} />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-3">
              <div data-tour-step="quick-start">
                <QuickStartChecklist
                  industry={userIndustry}
                  tasks={quickStartTasks}
                  onToggleTask={handleToggleTask}
                />
              </div>
            </CollapsibleContent>
          </Collapsible>
        ) : (
          <div data-tour-step="quick-start">
            <QuickStartChecklist
              industry={userIndustry}
              tasks={quickStartTasks}
              onToggleTask={handleToggleTask}
            />
          </div>
        )
      )}

      <div data-tour-step="program-status">
        <ProgramStatusWidget />
      </div>

      <div data-tour-step="favorites-section">
        <RecentAndFavorites
          favorites={favoriteFeatures}
          recent={recentFeatures}
          onToggleFavorite={toggleFavorite}
        />
      </div>

      <div data-tour-step="core-capabilities">
        <CoreCapabilities />
      </div>

      <Collapsible open={showDomainZones} onOpenChange={setShowDomainZones}>
        <CollapsibleTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between h-auto py-4 px-5"
            data-testid="button-browse-features"
          >
            <span className="flex items-center gap-2 font-medium">
              <Grid3X3 className="h-4 w-4" />
              Browse All Features
              <span className="text-xs text-muted-foreground font-normal">
                ({featureRegistry.length} capabilities across {domains.length} domains)
              </span>
            </span>
            <ChevronDown className={cn("h-4 w-4 transition-transform", showDomainZones && "rotate-180")} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-4">
          <div
            className={cn(
              "grid gap-4",
              viewMode === "grid" ? "md:grid-cols-2" : "grid-cols-1"
            )}
          >
            {domains.map((domain) => (
              <DomainZoneItem
                key={domain}
                domain={domain}
                viewMode={viewMode}
                defaultExpandedDomain={defaultExpandedDomain}
                expandedDomains={preferences.expandedDomains}
                favorites={preferences.favorites}
                pinnedFeatures={preferences.pinnedFeatures}
                featureStats={featureStats}
                onToggleExpand={toggleDomainExpansion}
                onToggleFavorite={toggleFavorite}
                onTogglePin={togglePin}
              />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <GuidedTour
        isActive={isTourActive}
        currentStep={tourStep}
        currentStepData={tourStepData}
        totalSteps={tourTotalSteps}
        onNext={nextTourStep}
        onPrev={prevTourStep}
        onSkip={skipTour}
        onEnd={endTour}
      />

      {isTourCompleted && (
        <div className="fixed bottom-4 right-4 z-50">
          <RestartTourButton
            isCompleted={isTourCompleted}
            onRestart={restartTour}
          />
        </div>
      )}

      <MissionControlSetupWizard
        isOpen={isSetupWizardOpen}
        onClose={() => setIsSetupWizardOpen(false)}
        onComplete={handleWizardComplete}
      />
    </div>
  );
}

function HealthcareDashboardCards() {
  const [, navigate] = useLocation();
  const { data: dashboardData } = useQuery<{
    hipaaControls: { id: string; title: string; status: string; domain: string }[];
    scores: { privacy: number; security: number; administrative: number; overall: number };
    baaVendors: { name: string; status: string; riskLevel: string }[];
    breachRules: { id: string; title: string; status: string }[];
  }>({
    queryKey: ["/api/healthcare-governance/dashboard"],
  });

  const scores = dashboardData?.scores || { privacy: 0, security: 0, administrative: 0, overall: 0 };
  const hipaaControls = dashboardData?.hipaaControls || [];
  const baaVendors = dashboardData?.baaVendors || [];
  const breachRules = dashboardData?.breachRules || [];

  const implementedControls = hipaaControls.filter(c => c.status === "implemented").length;
  const totalControls = hipaaControls.length || 142;
  const expiredBaas = baaVendors.filter(v => v.status === "expired").length;
  const activeBreachRules = breachRules.filter(r => r.status === "active").length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-hipaa-score">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-emerald-500" />
              HIPAA Compliance Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-emerald-500" data-testid="text-hipaa-score">{scores.overall}%</div>
                <p className="text-xs text-muted-foreground">{implementedControls}/{totalControls} safeguards active</p>
              </div>
              <div className="relative h-14 w-14">
                <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                  <circle cx="28" cy="28" r="24" fill="none" stroke="currentColor" className="text-muted/20" strokeWidth="4" />
                  <circle cx="28" cy="28" r="24" fill="none" stroke="currentColor" className="text-emerald-500" strokeWidth="4" strokeDasharray={`${(scores.overall / 100) * 150.8} 150.8`} strokeLinecap="round" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">{scores.overall}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-workforce-training-dashboard">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-500" />
              Workforce Training
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="text-training-rate-dashboard">94%</div>
            <p className="text-xs text-muted-foreground">231/247 trained</p>
            <Progress value={94} className="mt-2" />
          </CardContent>
        </Card>

        <Card data-testid="card-baa-dashboard">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-orange-500" />
              Business Associates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="text-baa-count">{baaVendors.length}</div>
            {expiredBaas > 0 ? (
              <Badge variant="destructive" className="mt-1">{expiredBaas} BAA(s) expired</Badge>
            ) : (
              <p className="text-xs text-muted-foreground">All agreements current</p>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-breach-readiness-dashboard">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Bell className="h-4 w-4 text-cyan-500" />
              Breach Readiness
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="text-breach-rules">{activeBreachRules}</div>
            <p className="text-xs text-muted-foreground">Notification rules active</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-purple-500" />
              Safeguard Domains
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { label: "Administrative", score: scores.administrative, color: "text-blue-500" },
                { label: "Physical", score: Math.round((scores.privacy + scores.security) / 2), color: "text-emerald-500" },
                { label: "Technical", score: scores.security, color: "text-purple-500" },
              ].map((domain) => (
                <div key={domain.label} className="flex items-center gap-3">
                  <span className="text-sm w-28 text-muted-foreground">{domain.label}</span>
                  <Progress value={domain.score} className="flex-1" />
                  <span className={`text-sm font-medium w-10 text-right ${domain.color}`}>{domain.score}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <ExternalLink className="h-4 w-4 text-indigo-500" />
              Quick Access
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2"
              onClick={() => navigate("/healthcare-governance")}
              data-testid="button-open-healthcare-full"
            >
              <HeartPulse className="h-3.5 w-3.5" />
              Full Healthcare View
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2"
              onClick={() => navigate("/policy-workspace")}
              data-testid="button-open-hipaa-policies"
            >
              <FileCheck className="h-3.5 w-3.5" />
              HIPAA Policy Documents
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2"
              onClick={() => navigate("/controls")}
              data-testid="button-open-controls-library"
            >
              <Shield className="h-3.5 w-3.5" />
              Controls Library
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
