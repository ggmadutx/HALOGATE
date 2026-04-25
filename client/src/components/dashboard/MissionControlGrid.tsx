import { useState } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Grid3X3,
  Layers,
  Blocks,
  Shield,
  Brain,
  Gavel,
  ChevronDown,
  ListChecks,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";
import { featureRegistry, type FeatureDomain } from "@/lib/featureRegistry";

import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { QuickStartChecklist, INDUSTRY_TASKS } from "@/components/guidance/QuickStartChecklist";
import { RecentAndFavorites } from "@/components/dashboard/RecentAndFavorites";
import { CoreCapabilities } from "@/components/dashboard/CoreCapabilities";
import { SmartDomainZone } from "@/components/dashboard/SmartDomainZone";
import { GuidedTour, RestartTourButton } from "@/components/guidance/GuidedTour";
import { MissionControlSetupWizard } from "@/components/dashboard/MissionControlSetupWizard";
import ProgramStatusWidget from "@/components/dashboard/ProgramStatusWidget";
import { TodaysFocusWidget } from "@/components/dashboard/TodaysFocusWidget";
import {
  DashboardPresetSelector,
  useSelectedPreset,
} from "@/components/dashboard/DashboardPresetSelector";
import { DASHBOARD_PRESETS, resolvePreset } from "@/lib/roleConfig";
import { useCustomerArchetype } from "@/hooks/useCustomerArchetype";
import {
  ArchetypeBanner,
  ArchetypeQuickActions,
  ArchetypeOnboardingPrompt,
  ArchetypeSelectorDialog,
} from "@/components/dashboard/ArchetypeSelector";
import { JourneyProgressWidget } from "@/components/journey/JourneyProgress";
import { ContextualHelpButton } from "@/components/help/ContextualHelp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import {
  FileSearch,
  FileCheck,
  AlertTriangle,
  Lock,
  Target,
  Database,
  ClipboardCheck,
  FolderOpen,
  Scale,
  HeartHandshake,
  Building2,
  HeartPulse,
  Users,
  ShieldCheck,
  Bell,
  ExternalLink,
} from "lucide-react";
import {
  ChainMonitorWidget,
  ChainNetworkStatusWidget,
} from "@/components/integrations/ChainMonitorWidget";
import { useQuery } from "@tanstack/react-query";
import { BridgePicker } from "@/components/bridge/BridgePicker";
import { useBridge } from "@/hooks/useBridge";
import { Globe2, Bot, FileText, Radar, Database as DatabaseIcon } from "lucide-react";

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
  useTodaysFocus,
} from "@/hooks/useMissionControlData";
import { ComplianceCalendar } from "@/components/dashboard/ComplianceCalendar";
import { MeshHealthWidget } from "@/components/dashboard/MeshHealthWidget";
import { ResilienceRadar } from "@/components/dashboard/ResilienceRadar";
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

  const useCompact = viewMode === "grid";
  const isExpanded = useCompact ? expandedDomains.includes(domain) : true;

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
        compactCard={useCompact && !isExpanded}
      />
    </div>
  );
}

const domainColors: Record<
  FeatureDomain,
  { bg: string; border: string; text: string; gradient: string }
> = {
  market_intelligence: {
    bg: "bg-cyan-500/5",
    border: "border-cyan-500/20",
    text: "text-cyan-500",
    gradient: "from-cyan-500/20 to-transparent",
  },
  sovereign_data: {
    bg: "bg-blue-500/5",
    border: "border-blue-500/20",
    text: "text-blue-500",
    gradient: "from-blue-500/20 to-transparent",
  },
  ops_intel: {
    bg: "bg-indigo-500/5",
    border: "border-indigo-500/20",
    text: "text-indigo-500",
    gradient: "from-indigo-500/20 to-transparent",
  },
  audit_workspace: {
    bg: "bg-emerald-500/5",
    border: "border-emerald-500/20",
    text: "text-emerald-500",
    gradient: "from-emerald-500/20 to-transparent",
  },
  system_enterprise: {
    bg: "bg-slate-500/5",
    border: "border-slate-500/20",
    text: "text-slate-500",
    gradient: "from-slate-500/20 to-transparent",
  },
  tprm_hub: {
    bg: "bg-orange-500/5",
    border: "border-orange-500/20",
    text: "text-orange-500",
    gradient: "from-orange-500/20 to-transparent",
  },
};

const domainIcons: Record<FeatureDomain, any> = {
  market_intelligence: Blocks,
  sovereign_data: Shield,
  ops_intel: Brain,
  audit_workspace: Gavel,
  system_enterprise: Layers,
  tprm_hub: Building2,
};

export function MissionControlGrid() {
  const [, setLocation] = useLocation();
  const [viewMode, setViewMode] = useState<"grid" | "expanded">("grid");
  const [isSetupWizardOpen, setIsSetupWizardOpen] = useState(false);
  const [showQuickStart, setShowQuickStart] = useState(false);
  const [showCoreCapabilities, setShowCoreCapabilities] = useState(false);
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
  const { selectedArchetype, archetype: customerArchetype } = useCustomerArchetype();
  const { selectedPreset } = useSelectedPreset();

  // CONSOLIDATED TELEMETRY HOOK
  const { data: telemetry, isLoading: isTelemetryLoading } = useTodaysFocus();
  const { data: statsData } = useFeatureStats();
  const { data: affirmationStatus } = useQuery<any>({
    queryKey: ["/api/compliance-enforcement/affirmation-status"],
  });

  const isAffirmed =
    affirmationStatus?.status === "SEALED" && affirmationStatus?.clearance === "LEVEL_9_SOVEREIGN";

  const currentPresetConfig = DASHBOARD_PRESETS[selectedPreset];
  const score = telemetry?.summary?.overallHealth ?? 0;
  const trend = (telemetry?.summary?.overallAuditReadiness ?? 0) > 70 ? "+5% this month" : "Stable";
  const lastUpdated = new Date().toLocaleDateString();
  const frameworks = telemetry?.pathsProgress ?? [];
  const priorityActions = telemetry?.nextActions ?? [];
  const recommendations = telemetry?.recentEvidence ?? [];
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
    featureRegistry,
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

    // If the user opted into the Program Core domain, fire-and-forget an
    // auto-draft of their first Privacy Notice via Griot. Endpoint is idempotent.
    if (wizardPreferences.expandedDomains?.includes("program_core")) {
      apiRequest("POST", "/api/privacy-notices/auto-draft", {}).catch(() => {
        // silent — the Privacy Notice page also auto-drafts on empty state
      });
    }

    setIsSetupWizardOpen(false);
    dismissWelcomeBanner();
  };

  const domains: FeatureDomain[] = [
    "market_intelligence",
    "sovereign_data",
    "ops_intel",
    "audit_workspace",
    "tprm_hub",
    "system_enterprise",
  ];

  const defaultExpandedDomain =
    preferences.expandedDomains.length > 0 ? preferences.expandedDomains[0] : "market_intelligence";

  const hasIncompleteTasks = quickStartTasks.some((t) => !t.completed);
  const hasPriorityActions = priorityActions.length > 0;

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {isAffirmed && (
        <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-3 flex items-center justify-between mb-2 animate-in fade-in slide-in-from-top-4 duration-1000">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500 text-black">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 leading-none mb-1">
                Platform integrity verified
              </div>
              <div className="text-[10px] font-mono text-muted-foreground">
                Last affirmed Apr 9 · {affirmationStatus.governanceHash}
              </div>
            </div>
          </div>
          <Badge
            variant="outline"
            className="border-cyan-500 text-cyan-500 font-bold uppercase tracking-widest text-[10px] px-3 py-1 bg-cyan-500/5"
          >
            Structural Finality
          </Badge>
        </div>
      )}
      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border">
        <div>
          <h1
            className="text-xl sm:text-2xl font-semibold tracking-tight"
            data-testid="text-capabilities-hub-title"
          >
            Operations Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {featureRegistry.length} compliance capabilities at your command
          </p>
        </div>

        <div className="flex items-center gap-2" data-tour-step="view-toggle">
          <ArchetypeSelectorDialog />
          <DashboardPresetSelector />
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "grid" | "expanded")}>
            <TabsList className="h-9">
              <TabsTrigger value="grid" className="gap-1.5" data-testid="button-view-grid">
                <Grid3X3 className="h-4 w-4" />
                <span className="hidden sm:inline">Grid</span>
              </TabsTrigger>
              <TabsTrigger value="expanded" className="gap-1.5" data-testid="button-view-expanded">
                <Layers className="h-4 w-4" />
                <span className="hidden sm:inline">Expanded</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <ContextualHelpButton />
        </div>
      </div>

      {!preferences.welcomeBannerDismissed && user && (
        <WelcomeBanner
          userName={user.name ?? "User"}
          role={user.role ?? "Compliance Officer"}
          industry={(user.industry || "crypto-exchange")
            .split("-")
            .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ")}
          frameworks={user.frameworks}
          onDismiss={dismissWelcomeBanner}
          onTakeTour={handleTakeTour}
          onCompleteSetup={handleCompleteSetup}
        />
      )}

      {!selectedArchetype && <ArchetypeOnboardingPrompt />}

      {selectedArchetype && customerArchetype && (
        <>
          <ArchetypeBanner />
          <ArchetypeQuickActions />
        </>
      )}

      {/* ── Section: Resilience Mesh Radar ── */}
      <div>
        <ResilienceRadar />
      </div>

      {/* ── Section: Today's Focus ── */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Today's Focus
        </p>
        <TodaysFocusWidget />
      </div>

      {/* ── Section: Corridor & Calendar ── */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Corridor &amp; Calendar
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card data-testid="card-mission-control">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2 font-semibold">
                <Globe2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Bridge Picker
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BridgePicker mode="portal" />
            </CardContent>
          </Card>
          <div className="lg:col-span-2">
            <ComplianceCalendar />
          </div>
        </div>
        <div className="mt-4">
          <MeshHealthWidget />
        </div>
      </div>

      {/* View-specific widgets — consolidated to 6 actionable views */}
      {resolvePreset(selectedPreset) === "privacy_data" && <PrivacyDataCards />}

      {resolvePreset(selectedPreset) === "compliance_governance" && (
        <ComplianceGovernanceCards score={score} />
      )}

      {resolvePreset(selectedPreset) === "audit_prep" && <AuditEvidenceCards />}

      {resolvePreset(selectedPreset) === "security_ops" && <SecurityOpsCards />}

      {resolvePreset(selectedPreset) === "blockchain_ops" && <BlockchainOpsCards />}

      {resolvePreset(selectedPreset) === "healthcare_compliance" && <HealthcareDashboardCards />}

      {hasIncompleteTasks &&
        (hasPriorityActions ? (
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
                    ({quickStartTasks.filter((t) => !t.completed).length} remaining)
                  </span>
                </span>
                <ChevronDown
                  className={cn("h-4 w-4 transition-transform", showQuickStart && "rotate-180")}
                />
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
        ))}

      {/* ── Section: Program Status ── */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Program Status
        </p>
        <div data-tour-step="program-status" className="space-y-4">
          <ProgramStatusWidget />
          {selectedArchetype && <JourneyProgressWidget />}
        </div>
      </div>

      {/* ── Section: Your Features ── */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Your Features
        </p>
        <div data-tour-step="favorites-section">
          <RecentAndFavorites
            favorites={favoriteFeatures}
            recent={recentFeatures}
            onToggleFavorite={toggleFavorite}
          />
        </div>
      </div>

      {/* ── Section: Capabilities (collapsible) ── */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Capabilities
        </p>

        <Collapsible open={showCoreCapabilities} onOpenChange={setShowCoreCapabilities}>
          <CollapsibleTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between h-10 px-4 text-sm font-medium"
              data-testid="button-core-capabilities"
            >
              <span className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-muted-foreground" />
                Core GRC Capabilities
                <span className="text-xs text-muted-foreground font-normal">
                  18 tools across 5 pillars
                </span>
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform",
                  showCoreCapabilities && "rotate-180",
                )}
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3">
            <div data-tour-step="core-capabilities">
              <CoreCapabilities />
            </div>
          </CollapsibleContent>
        </Collapsible>

        <Collapsible open={showDomainZones} onOpenChange={setShowDomainZones}>
          <CollapsibleTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between h-10 px-4 text-sm font-medium"
              data-testid="button-browse-features"
            >
              <span className="flex items-center gap-2">
                <Grid3X3 className="h-4 w-4 text-muted-foreground" />
                Browse All Features
                <span className="text-xs text-muted-foreground font-normal">
                  {featureRegistry.length} capabilities across {domains.length} domains
                </span>
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform",
                  showDomainZones && "rotate-180",
                )}
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3">
            <div
              className={cn("grid gap-4", viewMode === "grid" ? "md:grid-cols-2" : "grid-cols-1")}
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
      </div>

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
          <RestartTourButton isCompleted={isTourCompleted} onRestart={restartTour} />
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

function ActionCard({
  title,
  icon: Icon,
  iconColor,
  href,
  children,
  testId,
}: {
  title: string;
  icon: any;
  iconColor: string;
  href: string;
  children: React.ReactNode;
  testId?: string;
}) {
  const [, navigate] = useLocation();
  return (
    <Card
      className="cursor-pointer hover:border-primary/30 hover:shadow-md transition-all group"
      onClick={() => navigate(href)}
      data-testid={testId}
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Icon className={`h-4 w-4 ${iconColor}`} />
          <span className="group-hover:text-primary transition-colors">{title}</span>
          <ExternalLink className="h-3 w-3 ml-auto opacity-0 group-hover:opacity-50 transition-opacity" />
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function PrivacyDataCards() {
  const { data: consentData } = useQuery<{ policies: any[] }>({
    queryKey: ["/api/consent/policies"],
  });
  const { data: inventoryData } = useQuery<{ items: any[] }>({ queryKey: ["/api/data-inventory"] });
  const { data: transferData } = useQuery<{ transfers: any[]; stats?: any }>({
    queryKey: ["/api/cross-border-transfers"],
  });

  const consentCount = consentData?.policies?.length ?? 0;
  const inventoryCount = inventoryData?.items?.length ?? 0;
  const transferCount = transferData?.transfers?.length ?? 0;
  const pendingTransfers =
    transferData?.transfers?.filter((t: any) => t.status === "pending")?.length ?? 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <ActionCard
          title="DSAR Queue"
          icon={FileSearch}
          iconColor="text-blue-500"
          href="/sovereign/rights"
          testId="card-action-dsar"
        >
          <p className="text-sm text-muted-foreground">Process data subject access requests</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            data-testid="button-open-dsar"
          >
            Open DSAR Manager
          </Button>
        </ActionCard>

        <ActionCard
          title="Consent Management"
          icon={HeartHandshake}
          iconColor="text-pink-500"
          href="/sovereign/consent"
          testId="card-action-consent"
        >
          <div className="text-3xl font-bold">{consentCount}</div>
          <p className="text-sm text-muted-foreground">consent policies configured</p>
        </ActionCard>

        <ActionCard
          title="Impact Assessments"
          icon={Scale}
          iconColor="text-indigo-500"
          href="/dpia"
          testId="card-action-dpia"
        >
          <p className="text-sm text-muted-foreground">DPIAs and privacy impact assessments</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            data-testid="button-open-dpia"
          >
            Open Assessment Hub
          </Button>
        </ActionCard>

        <ActionCard
          title="Data Inventory"
          icon={Database}
          iconColor="text-amber-500"
          href="/sovereign/inventory"
          testId="card-action-inventory"
        >
          <div className="text-3xl font-bold">{inventoryCount}</div>
          <p className="text-sm text-muted-foreground">data assets inventoried</p>
        </ActionCard>

        <ActionCard
          title="Data Discovery"
          icon={FileSearch}
          iconColor="text-teal-500"
          href="/data-discovery"
          testId="card-action-discovery"
        >
          <p className="text-sm text-muted-foreground">Classification, scanning, and retention</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            data-testid="button-open-discovery"
          >
            Run Discovery Scan
          </Button>
        </ActionCard>

        <ActionCard
          title="Cross-Border Transfers"
          icon={Building2}
          iconColor="text-cyan-500"
          href="/cross-border-transfers"
          testId="card-action-transfers"
        >
          <div className="text-3xl font-bold">{transferCount}</div>
          <p className="text-sm text-muted-foreground">
            transfers logged{pendingTransfers > 0 && `, ${pendingTransfers} pending`}
          </p>
        </ActionCard>
      </div>
    </div>
  );
}

function ComplianceGovernanceCards({ score }: { score: number }) {
  const { data: controlsData } = useQuery<{ controls: any[] }>({
    queryKey: ["/api/enterprise/controls"],
  });
  const { data: policiesData } = useQuery<{ policies: any[] }>({ queryKey: ["/api/policies"] });
  const { data: readinessData } = useQuery<{ paths: any[] }>({
    queryKey: ["/api/readiness-paths"],
  });

  const totalControls = controlsData?.controls?.length ?? 0;
  const implementedControls =
    controlsData?.controls?.filter((c: any) => c.status === "implemented" || c.status === "active")
      ?.length ?? 0;
  const controlPct =
    totalControls > 0 ? Math.round((implementedControls / totalControls) * 100) : 0;
  const policyCount = policiesData?.policies?.length ?? 0;
  const readinessPaths = readinessData?.paths ?? [];
  const activePaths = readinessPaths.filter((p: any) => p.stage !== "not_started").length;
  const certifiedPaths = readinessPaths.filter((p: any) => p.stage === "certified").length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <ActionCard
          title="Compliance Health"
          icon={Target}
          iconColor="text-emerald-500"
          href="/unified-progress"
          testId="card-action-health"
        >
          <div className="text-3xl font-bold text-emerald-500">{score}%</div>
          <p className="text-sm text-muted-foreground">overall compliance score</p>
          <Progress value={score} className="mt-2" />
        </ActionCard>

        <ActionCard
          title="Controls"
          icon={Shield}
          iconColor="text-blue-500"
          href="/enterprise-controls"
          testId="card-action-controls"
        >
          <div className="text-3xl font-bold">
            {implementedControls}/{totalControls}
          </div>
          <p className="text-sm text-muted-foreground">controls active ({controlPct}%)</p>
          <Progress value={controlPct} className="mt-2" />
        </ActionCard>

        <ActionCard
          title="Policies"
          icon={FileCheck}
          iconColor="text-purple-500"
          href="/policy-workspace"
          testId="card-action-policies"
        >
          <div className="text-3xl font-bold">{policyCount}</div>
          <p className="text-sm text-muted-foreground">policies managed</p>
        </ActionCard>

        <ActionCard
          title="Readiness Paths"
          icon={ListChecks}
          iconColor="text-orange-500"
          href="/compliance-autopilot?tab=readiness"
          testId="card-action-readiness"
        >
          <div className="text-3xl font-bold">
            {activePaths}/{readinessPaths.length}
          </div>
          <p className="text-sm text-muted-foreground">paths in progress</p>
          {certifiedPaths > 0 && (
            <Badge variant="secondary" className="mt-2 bg-emerald-500/10 text-emerald-600">
              {certifiedPaths} certified
            </Badge>
          )}
        </ActionCard>

        <ActionCard
          title="Frameworks"
          icon={ClipboardCheck}
          iconColor="text-indigo-500"
          href="/compliance-gap-assessment"
          testId="card-action-frameworks"
        >
          <p className="text-sm text-muted-foreground">Framework scores and gap analysis</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            data-testid="button-open-frameworks"
          >
            View Assessments
          </Button>
        </ActionCard>

        <ActionCard
          title="Training"
          icon={Users}
          iconColor="text-cyan-500"
          href="/training"
          testId="card-action-training"
        >
          <p className="text-sm text-muted-foreground">Workforce compliance training</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            data-testid="button-open-training"
          >
            Manage Training
          </Button>
        </ActionCard>
      </div>
    </div>
  );
}

function AuditEvidenceCards() {
  const { data: readinessData } = useQuery<{
    overallScore?: number;
    readinessScore?: number;
    categories?: any[];
  }>({ queryKey: ["/api/audit-readiness/dashboard"] });
  const { data: findingsData } = useQuery<{ findings: any[] }>({
    queryKey: ["/api/audit-findings"],
  });
  const { data: evidenceData } = useQuery<{ packages: any[] }>({
    queryKey: ["/api/audit-evidence/packages"],
  });

  const readinessScore = readinessData?.overallScore ?? readinessData?.readinessScore ?? 0;
  const totalFindings = findingsData?.findings?.length ?? 0;
  const openFindings =
    findingsData?.findings?.filter((f: any) => f.status === "open" || f.status === "in_progress")
      ?.length ?? 0;
  const evidenceCount = evidenceData?.packages?.length ?? 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <ActionCard
          title="Evidence Hub"
          icon={FolderOpen}
          iconColor="text-purple-500"
          href="/evidence-hub"
          testId="card-action-evidence"
        >
          <div className="text-3xl font-bold">{evidenceCount}</div>
          <p className="text-sm text-muted-foreground">evidence packages</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            data-testid="button-open-evidence"
          >
            Collect Evidence
          </Button>
        </ActionCard>

        <ActionCard
          title="Audit Findings"
          icon={AlertTriangle}
          iconColor="text-amber-500"
          href="/evidence-hub?tab=findings"
          testId="card-action-findings"
        >
          <div className="text-3xl font-bold">{openFindings}</div>
          <p className="text-sm text-muted-foreground">open findings of {totalFindings} total</p>
          {openFindings > 0 && (
            <Badge variant="destructive" className="mt-2">
              {openFindings} need remediation
            </Badge>
          )}
        </ActionCard>

        <ActionCard
          title="Audit Readiness"
          icon={Target}
          iconColor="text-emerald-500"
          href="/evidence-hub?tab=audit-overview"
          testId="card-action-readiness"
        >
          <div className="text-3xl font-bold text-emerald-500">{readinessScore}%</div>
          <p className="text-sm text-muted-foreground">overall readiness</p>
          <Progress value={readinessScore} className="mt-2" />
        </ActionCard>

        <ActionCard
          title="Pre-Flight Check"
          icon={ClipboardCheck}
          iconColor="text-blue-500"
          href="/pre-flight-audit-check"
          testId="card-action-preflight"
        >
          <p className="text-sm text-muted-foreground">Validate readiness before audit</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            data-testid="button-run-preflight"
          >
            Run Pre-Flight
          </Button>
        </ActionCard>
      </div>
    </div>
  );
}

function SecurityOpsCards() {
  const { data: incidentData } = useQuery<{ incidents: any[]; summary?: any }>({
    queryKey: ["/api/incident-response/incidents"],
  });
  const { data: reviewData } = useQuery<{ stats?: any; totalPending?: number }>({
    queryKey: ["/api/access-reviews/stats"],
  });
  const { data: vulnData } = useQuery<any[]>({ queryKey: ["/api/vulnerabilities"] });

  const openIncidents =
    incidentData?.incidents?.filter(
      (i: any) => i.status === "open" || i.status === "investigating" || i.status === "active",
    )?.length ?? 0;
  const criticalIncidents =
    incidentData?.incidents?.filter((i: any) => i.severity === "critical" || i.severity === "P1")
      ?.length ?? 0;
  const pendingReviews = reviewData?.totalPending ?? reviewData?.stats?.pending ?? 0;
  const totalVulns = Array.isArray(vulnData) ? vulnData.length : 0;
  const criticalVulns = Array.isArray(vulnData)
    ? vulnData.filter((v: any) => v.status === "open" && v.severity === "critical").length
    : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <ActionCard
          title="Incident Hub"
          icon={AlertTriangle}
          iconColor="text-red-500"
          href="/system/incidents"
          testId="card-action-incidents"
        >
          <div className="text-3xl font-bold">{openIncidents}</div>
          <p className="text-sm text-muted-foreground">open incidents</p>
          {criticalIncidents > 0 && (
            <Badge variant="destructive" className="mt-2">
              {criticalIncidents} critical
            </Badge>
          )}
        </ActionCard>

        <ActionCard
          title="Access Reviews"
          icon={Lock}
          iconColor="text-cyan-500"
          href="/access-reviews"
          testId="card-action-access-reviews"
        >
          <div className="text-3xl font-bold">{pendingReviews}</div>
          <p className="text-sm text-muted-foreground">reviews pending</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            data-testid="button-open-access-reviews"
          >
            Start Review
          </Button>
        </ActionCard>

        <ActionCard
          title="Vulnerabilities"
          icon={Shield}
          iconColor="text-amber-500"
          href="/vulnerability-management"
          testId="card-action-vulns"
        >
          <div className="text-3xl font-bold">{totalVulns}</div>
          <p className="text-sm text-muted-foreground">tracked vulnerabilities</p>
          {criticalVulns > 0 && (
            <Badge variant="destructive" className="mt-2">
              {criticalVulns} critical
            </Badge>
          )}
        </ActionCard>
      </div>
    </div>
  );
}

function BlockchainOpsCards() {
  const [, navigate] = useLocation();
  const { data: chainData } = useQuery<{ health?: any; stats?: any }>({
    queryKey: ["/api/chain-evidence/dashboard-stats"],
  });
  const { data: transferData } = useQuery<{ transfers: any[] }>({
    queryKey: ["/api/cross-border-transfers"],
  });

  const totalAnchored = chainData?.stats?.totalAnchored ?? 0;
  const compliantTransfers =
    transferData?.transfers?.filter((t: any) => t.status === "compliant" || t.status === "approved")
      ?.length ?? 0;
  const totalTransfers = transferData?.transfers?.length ?? 0;
  const compliancePct =
    totalTransfers > 0 ? Math.round((compliantTransfers / totalTransfers) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <ChainMonitorWidget />

        <ActionCard
          title="Travel Rule"
          icon={Shield}
          iconColor="text-emerald-500"
          href="/cross-border-transfers"
          testId="card-action-travel-rule"
        >
          <div className="text-3xl font-bold">{totalTransfers}</div>
          <p className="text-sm text-muted-foreground">
            transfers tracked{compliancePct > 0 && ` (${compliancePct}% compliant)`}
          </p>
        </ActionCard>

        <ActionCard
          title="Crypto-Shredding"
          icon={Lock}
          iconColor="text-cyan-500"
          href="/crypto-shredding"
          testId="card-action-shredding"
        >
          <p className="text-sm text-muted-foreground">Secure data erasure operations</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            data-testid="button-open-shredding"
          >
            Manage Shredding
          </Button>
        </ActionCard>

        <ChainNetworkStatusWidget />

        <ActionCard
          title="Chain Evidence"
          icon={FolderOpen}
          iconColor="text-purple-500"
          href="/evidence-anchoring"
          testId="card-action-chain-evidence"
        >
          <div className="text-3xl font-bold">{totalAnchored}</div>
          <p className="text-sm text-muted-foreground">evidence records anchored</p>
        </ActionCard>

        <ActionCard
          title="CASP Licensing"
          icon={FileCheck}
          iconColor="text-blue-500"
          href="/casp-licensing"
          testId="card-action-casp"
        >
          <p className="text-sm text-muted-foreground">MiCA licensing and compliance</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            data-testid="button-open-casp"
          >
            Manage Licenses
          </Button>
        </ActionCard>
      </div>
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

  const scores = dashboardData?.scores || {
    privacy: 0,
    security: 0,
    administrative: 0,
    overall: 0,
  };
  const hipaaControls = dashboardData?.hipaaControls || [];
  const baaVendors = dashboardData?.baaVendors || [];
  const breachRules = dashboardData?.breachRules || [];

  const implementedControls = hipaaControls.filter((c) => c.status === "implemented").length;
  const totalControls = hipaaControls.length || 142;
  const expiredBaas = baaVendors.filter((v) => v.status === "expired").length;
  const activeBreachRules = breachRules.filter((r) => r.status === "active").length;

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
                <div className="text-3xl font-bold text-emerald-500" data-testid="text-hipaa-score">
                  {scores.overall}%
                </div>
                <p className="text-xs text-muted-foreground">
                  {implementedControls}/{totalControls} safeguards active
                </p>
              </div>
              <div className="relative h-14 w-14">
                <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                  <circle
                    cx="28"
                    cy="28"
                    r="24"
                    fill="none"
                    stroke="currentColor"
                    className="text-muted/20"
                    strokeWidth="4"
                  />
                  <circle
                    cx="28"
                    cy="28"
                    r="24"
                    fill="none"
                    stroke="currentColor"
                    className="text-emerald-500"
                    strokeWidth="4"
                    strokeDasharray={`${(scores.overall / 100) * 150.8} 150.8`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                  {scores.overall}%
                </span>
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
            <div className="text-3xl font-bold" data-testid="text-training-rate-dashboard">
              94%
            </div>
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
            <div className="text-3xl font-bold" data-testid="text-baa-count">
              {baaVendors.length}
            </div>
            {expiredBaas > 0 ? (
              <Badge variant="destructive" className="mt-1">
                {expiredBaas} BAA(s) expired
              </Badge>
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
            <div className="text-3xl font-bold" data-testid="text-breach-rules">
              {activeBreachRules}
            </div>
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
                {
                  label: "Physical",
                  score: Math.round((scores.privacy + scores.security) / 2),
                  color: "text-emerald-500",
                },
                { label: "Technical", score: scores.security, color: "text-purple-500" },
              ].map((domain) => (
                <div key={domain.label} className="flex items-center gap-3">
                  <span className="text-sm w-28 text-muted-foreground">{domain.label}</span>
                  <Progress value={domain.score} className="flex-1" />
                  <span className={`text-sm font-medium w-10 text-right ${domain.color}`}>
                    {domain.score}%
                  </span>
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
              onClick={() => navigate("/controls-library")}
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

function AutomatedFeedCard() {
  const [, navigate] = useLocation();
  const feedItems = [
    {
      id: "f1",
      agent: "Agent Halo",
      action: "harvested 14 logs from your AWS Dublin instance",
      time: "2m ago",
      status: "pending" as const,
      cta: "Approve & Anchor",
      href: "/evidence-hub",
    },
    {
      id: "f2",
      agent: "Policy Engine",
      action: "detected new MiCA requirement for Stablecoin asset",
      time: "18m ago",
      status: "pending" as const,
      cta: "View Auto-Drafted Whitepaper",
      href: "/policies",
    },
    {
      id: "f3",
      agent: "Drift Scanner",
      action: "flagged NDPA §43 data localization conflict with EU SCC",
      time: "1h ago",
      status: "resolved" as const,
      cta: "View Resolution",
      href: "/cross-border-bridge",
    },
    {
      id: "f4",
      agent: "Evidence Bot",
      action: "auto-generated encryption audit report for ISO 27001 A.8.24",
      time: "3h ago",
      status: "anchored" as const,
      cta: "View on Chain",
      href: "/evidence-hub",
    },
  ];

  const statusStyles = {
    pending: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    resolved: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    anchored: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  };

  return (
    <Card data-testid="card-automated-feed">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Bot className="w-4 h-4 text-primary" />
            Automated Feed
          </CardTitle>
          <Badge variant="outline" className="text-xs tabular-nums">
            {feedItems.filter((f) => f.status === "pending").length} pending
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-1.5">
        {feedItems.map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-accent/50 transition-all group cursor-pointer"
            data-testid={`feed-item-${item.id}`}
            onClick={() => navigate(item.href)}
          >
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 shrink-0 mt-0.5">
              <Bot className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs">
                <span className="font-semibold text-primary">{item.agent}</span> {item.action}.
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-muted-foreground">{item.time}</span>
                <span
                  className={cn(
                    "text-[10px] px-1.5 py-0.5 rounded-full border font-medium capitalize",
                    statusStyles[item.status],
                  )}
                >
                  {item.status}
                </span>
              </div>
            </div>
            {item.status === "pending" && (
              <Button
                variant="outline"
                size="sm"
                className="text-[10px] h-6 px-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                data-testid={`button-feed-action-${item.id}`}
              >
                {item.cta}
              </Button>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
