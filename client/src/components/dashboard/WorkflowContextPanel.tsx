import { useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  ChevronLeft,
  ChevronRight,
  X,
  Clock,
  AlertTriangle,
  FolderOpen,
  FileSearch,
  Building2,
  Gavel,
  Activity,
  CheckCircle2,
  Timer,
  Bell,
  FileText,
  Users,
} from "lucide-react";
import { useWorkflowMode, type WorkflowServerData } from "@/hooks/useWorkflowMode";
import { WORKFLOW_MODES, type WorkflowMode } from "@/lib/roleConfig";

const modeColors: Record<WorkflowMode, string> = {
  audit_prep: "purple",
  incident_response: "red",
  dsar_processing: "blue",
  policy_review: "emerald",
  vendor_assessment: "amber",
  none: "slate",
};

const modeIcons: Record<WorkflowMode, React.ElementType> = {
  audit_prep: FolderOpen,
  incident_response: AlertTriangle,
  dsar_processing: FileSearch,
  policy_review: Gavel,
  vendor_assessment: Building2,
  none: Activity,
};

export function WorkflowContextPanel() {
  const [location] = useLocation();
  const isMobile = useIsMobile();
  const { state, setActiveMode, deactivateMode, toggleMinimized, setMinimized } = useWorkflowMode();

  const { mode, config, isActive, isMinimized, serverData, isLoading } = state;

  // Track if we've already auto-minimized for this mode activation
  // This prevents re-collapsing when user explicitly expands via FAB
  const hasAutoMinimizedRef = useRef(false);
  const lastModeRef = useRef(mode);

  // Reset auto-minimize tracking when mode changes
  useEffect(() => {
    if (mode !== lastModeRef.current) {
      hasAutoMinimizedRef.current = false;
      lastModeRef.current = mode;
    }
  }, [mode]);

  // Auto-minimize on mobile only once per mode activation
  useEffect(() => {
    if (isMobile && isActive && !isMinimized && !hasAutoMinimizedRef.current) {
      // On mobile, auto-minimize on first activation to show FAB instead of obstructing viewport
      hasAutoMinimizedRef.current = true;
      setMinimized(true);
    }
  }, [isMobile, isActive, isMinimized, setMinimized]);

  if (!isActive) {
    return null;
  }

  const ModeIcon = modeIcons[mode];
  const colorClass = modeColors[mode];

  // Minimized state - shows floating button
  if (isMinimized || isMobile) {
    const showSheet = isMobile && !isMinimized;

    return (
      <>
        {/* Floating action button - always visible when minimized or on mobile */}
        <div
          data-testid="workflow-context-panel"
          className="fixed right-4 bottom-20 md:top-1/2 md:bottom-auto md:-translate-y-1/2 z-50"
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant="default"
                className={cn(
                  "h-12 w-12 rounded-full shadow-lg",
                  colorClass === "purple" && "bg-purple-600 hover:bg-purple-700",
                  colorClass === "red" && "bg-red-600 hover:bg-red-700",
                  colorClass === "blue" && "bg-blue-600 hover:bg-blue-700",
                  colorClass === "emerald" && "bg-emerald-600 hover:bg-emerald-700",
                  colorClass === "amber" && "bg-amber-600 hover:bg-amber-700",
                )}
                onClick={toggleMinimized}
                data-testid="workflow-panel-expand"
                aria-label="Action"
              >
                <ModeIcon className="h-5 w-5 text-white" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left">
              <p>{config.label}</p>
              <p className="text-xs text-muted-foreground">Click to expand</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Mobile Sheet/Drawer */}
        {isMobile && (
          <Sheet open={showSheet} onOpenChange={(open) => !open && toggleMinimized()}>
            <SheetContent side="bottom" className="h-[70vh]">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <ModeIcon
                    className={cn(
                      "h-5 w-5",
                      colorClass === "purple" && "text-purple-600",
                      colorClass === "red" && "text-red-600",
                      colorClass === "blue" && "text-blue-600",
                      colorClass === "emerald" && "text-emerald-600",
                      colorClass === "amber" && "text-amber-600",
                    )}
                  />
                  {config.label}
                </SheetTitle>
              </SheetHeader>
              <ScrollArea className="h-[calc(70vh-80px)] mt-4">
                <WorkflowPanelContent
                  mode={mode}
                  config={config}
                  colorClass={colorClass}
                  serverData={serverData}
                  isLoading={isLoading}
                  deactivateMode={deactivateMode}
                />
              </ScrollArea>
            </SheetContent>
          </Sheet>
        )}
      </>
    );
  }

  // Desktop expanded panel
  return (
    <Card
      data-testid="workflow-context-panel"
      className={cn(
        "fixed right-4 top-20 z-50 w-80 shadow-xl border-2 hidden lg:block",
        colorClass === "purple" && "border-purple-300 dark:border-purple-700",
        colorClass === "red" && "border-red-300 dark:border-red-700",
        colorClass === "blue" && "border-blue-300 dark:border-blue-700",
        colorClass === "emerald" && "border-emerald-300 dark:border-emerald-700",
        colorClass === "amber" && "border-amber-300 dark:border-amber-700",
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between p-3 rounded-t-lg",
          colorClass === "purple" && "bg-purple-50 dark:bg-purple-950",
          colorClass === "red" && "bg-red-50 dark:bg-red-950",
          colorClass === "blue" && "bg-blue-50 dark:bg-blue-950",
          colorClass === "emerald" && "bg-emerald-50 dark:bg-emerald-950",
          colorClass === "amber" && "bg-amber-50 dark:bg-amber-950",
        )}
      >
        <div className="flex items-center gap-2">
          <ModeIcon
            className={cn(
              "h-5 w-5",
              colorClass === "purple" && "text-purple-600",
              colorClass === "red" && "text-red-600",
              colorClass === "blue" && "text-blue-600",
              colorClass === "emerald" && "text-emerald-600",
              colorClass === "amber" && "text-amber-600",
            )}
          />
          <span className="font-semibold text-sm">{config.label}</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={toggleMinimized}
            data-testid="workflow-panel-minimize"
            aria-label="Next"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={deactivateMode}
            data-testid="workflow-panel-close"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="max-h-[calc(100vh-200px)]">
        <WorkflowPanelContent
          mode={mode}
          config={config}
          colorClass={colorClass}
          serverData={serverData}
          isLoading={isLoading}
          deactivateMode={deactivateMode}
        />
      </ScrollArea>
    </Card>
  );
}

// Extracted panel content component for reuse
interface WorkflowPanelContentProps {
  mode: WorkflowMode;
  config: (typeof WORKFLOW_MODES)[WorkflowMode];
  colorClass: string;
  serverData: WorkflowServerData | null;
  isLoading: boolean;
  deactivateMode: () => void;
}

function WorkflowPanelContent({
  mode,
  config,
  colorClass,
  serverData,
  isLoading,
  deactivateMode,
}: WorkflowPanelContentProps) {
  const [location] = useLocation();
  const { setActiveMode } = useWorkflowMode();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <WorkflowModeContent mode={mode} serverData={serverData} />

      <Separator />

      <div>
        <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
          Quick Links
        </h4>
        <div className="space-y-1">
          {config.quickLinks.map((link) => {
            const LinkIcon = link.icon;
            const isCurrentPage = location === link.url;
            return (
              <Button
                key={link.url}
                asChild
                variant={isCurrentPage ? "secondary" : "ghost"}
                size="sm"
                className="w-full justify-start gap-2"
                data-testid={`workflow-quick-link-${link.url.replace("/", "")}`}
              >
                <Link href={link.url}>
                  <LinkIcon className="h-4 w-4" />
                  {link.label}
                  {isCurrentPage && (
                    <Badge variant="outline" className="ml-auto text-xs">
                      Current
                    </Badge>
                  )}
                </Link>
              </Button>
            );
          })}
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
          Switch Mode
        </h4>
        <Select value={mode} onValueChange={(v) => setActiveMode(v as WorkflowMode)}>
          <SelectTrigger className="w-full" data-testid="workflow-mode-selector">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(WORKFLOW_MODES)
              .filter(([key]) => key !== "none")
              .map(([key, cfg]) => {
                const Icon = modeIcons[key as WorkflowMode];
                return (
                  <SelectItem key={key} value={key}>
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {cfg.label}
                    </div>
                  </SelectItem>
                );
              })}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

interface WorkflowModeContentProps {
  mode: WorkflowMode;
  serverData: WorkflowServerData | null;
}

function WorkflowModeContent({ mode, serverData }: WorkflowModeContentProps) {
  switch (mode) {
    case "audit_prep":
      return <AuditPrepContent data={serverData?.audit_prep} />;
    case "incident_response":
      return <IncidentResponseContent data={serverData?.incident_response} />;
    case "dsar_processing":
      return <DSARProcessingContent data={serverData?.dsar_processing} />;
    case "policy_review":
      return <PolicyReviewContent data={serverData?.policy_review} />;
    case "vendor_assessment":
      return <VendorAssessmentContent data={serverData?.vendor_assessment} />;
    default:
      return null;
  }
}

function AuditPrepContent({ data }: { data?: WorkflowServerData["audit_prep"] }) {
  const progress = data?.evidenceProgress ?? 0;
  const controlsTested = data?.controlsTested ?? 0;
  const totalControls = data?.totalControls ?? 0;

  return (
    <div className="space-y-4">
      {data?.auditName && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Audit</span>
          <span className="text-sm font-medium">{data.auditName}</span>
        </div>
      )}

      {data?.deadline && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" /> Deadline
          </span>
          <Badge variant="outline">{data.deadline}</Badge>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium">Evidence Collection</span>
          <span className="text-sm text-muted-foreground">{progress}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-muted/50 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-purple-600">{controlsTested}</div>
          <div className="text-xs text-muted-foreground">Controls Tested</div>
        </div>
        <div className="bg-muted/50 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold">{totalControls}</div>
          <div className="text-xs text-muted-foreground">Total Controls</div>
        </div>
      </div>

      {(data?.findingsOpen ?? 0) > 0 && (
        <div className="flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-950 rounded-lg">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <span className="text-sm">
            <strong>{data?.findingsOpen}</strong> open findings require attention
          </span>
        </div>
      )}
    </div>
  );
}

function IncidentResponseContent({ data }: { data?: WorkflowServerData["incident_response"] }) {
  const severityColors = {
    low: "bg-blue-100 text-blue-700",
    medium: "bg-yellow-100 text-yellow-700",
    high: "bg-orange-100 text-orange-700",
    critical: "bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-4">
      {data?.incidentId && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Incident ID</span>
          <Badge variant="outline" className="font-mono">
            {data.incidentId}
          </Badge>
        </div>
      )}

      {data?.severity && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Severity</span>
          <Badge className={severityColors[data.severity]}>{data.severity.toUpperCase()}</Badge>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-muted/50 rounded-lg p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-lg font-bold text-red-600">
            <Timer className="h-4 w-4" />
            {data?.timeElapsed || "00:00"}
          </div>
          <div className="text-xs text-muted-foreground">Time Elapsed</div>
        </div>
        <div className="bg-muted/50 rounded-lg p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-lg font-bold">
            <Bell className="h-4 w-4" />
            {data?.notificationsSent ?? 0}
          </div>
          <div className="text-xs text-muted-foreground">Notifications</div>
        </div>
      </div>

      {data?.status && (
        <div className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-950 rounded-lg">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <span className="text-sm">
            Status: <strong>{data.status}</strong>
          </span>
        </div>
      )}
    </div>
  );
}

function DSARProcessingContent({ data }: { data?: WorkflowServerData["dsar_processing"] }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-muted/50 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-blue-600">{data?.activeDsars ?? 0}</div>
          <div className="text-xs text-muted-foreground">Active DSARs</div>
        </div>
        <div className="bg-muted/50 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-amber-600">{data?.dueWithin48h ?? 0}</div>
          <div className="text-xs text-muted-foreground">Due in 48h</div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground flex items-center gap-1">
          <Clock className="h-3 w-3" /> Avg Response Time
        </span>
        <span className="text-sm font-medium">{data?.averageResponseTime || "N/A"}</span>
      </div>

      {(data?.overdue ?? 0) > 0 && (
        <div className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-950 rounded-lg">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <span className="text-sm">
            <strong>{data?.overdue}</strong> DSARs are overdue!
          </span>
        </div>
      )}
    </div>
  );
}

function PolicyReviewContent({ data }: { data?: WorkflowServerData["policy_review"] }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-muted/50 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-emerald-600">{data?.policiesPending ?? 0}</div>
          <div className="text-xs text-muted-foreground">Pending Review</div>
        </div>
        <div className="bg-muted/50 rounded-lg p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-2xl font-bold">
            <Users className="h-5 w-5" />
            {data?.approvalQueue ?? 0}
          </div>
          <div className="text-xs text-muted-foreground">Approval Queue</div>
        </div>
      </div>

      {(data?.expiringSoon ?? 0) > 0 && (
        <div className="flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-950 rounded-lg">
          <Clock className="h-4 w-4 text-amber-600" />
          <span className="text-sm">
            <strong>{data?.expiringSoon}</strong> policies expiring soon
          </span>
        </div>
      )}
    </div>
  );
}

function VendorAssessmentContent({ data }: { data?: WorkflowServerData["vendor_assessment"] }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-muted/50 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-amber-600">{data?.assessmentsDue ?? 0}</div>
          <div className="text-xs text-muted-foreground">Assessments Due</div>
        </div>
        <div className="bg-muted/50 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-red-600">{data?.highRiskVendors ?? 0}</div>
          <div className="text-xs text-muted-foreground">High Risk</div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground flex items-center gap-1">
          <FileText className="h-3 w-3" /> Pending Reviews
        </span>
        <Badge variant="outline">{data?.pendingReviews ?? 0}</Badge>
      </div>

      {(data?.highRiskVendors ?? 0) > 0 && (
        <div className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-950 rounded-lg">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <span className="text-sm">
            <strong>{data?.highRiskVendors}</strong> high-risk vendors need attention
          </span>
        </div>
      )}
    </div>
  );
}

export function WorkflowModeActivator() {
  const { state, setActiveMode } = useWorkflowMode();

  if (state.isActive) {
    return null;
  }

  return (
    <Select onValueChange={(v) => setActiveMode(v as WorkflowMode)}>
      <SelectTrigger className="w-48" data-testid="workflow-mode-activator">
        <SelectValue placeholder="Activate Workflow Mode" />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(WORKFLOW_MODES)
          .filter(([key]) => key !== "none")
          .map(([key, cfg]) => {
            const Icon = modeIcons[key as WorkflowMode];
            return (
              <SelectItem key={key} value={key}>
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  {cfg.label}
                </div>
              </SelectItem>
            );
          })}
      </SelectContent>
    </Select>
  );
}
