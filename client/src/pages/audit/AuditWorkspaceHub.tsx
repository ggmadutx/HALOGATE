import { useState, Suspense } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LayoutDashboard, ClipboardCheck, AlertTriangle, FolderDown, TestTube, ClipboardList, TrendingUp } from "lucide-react";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { TabLoadingFallback } from "@/components/ui/TabLoadingFallback";
import { AuditCenterContent } from "./AuditCenter";
import { AuditPreparationContent } from "./AuditPreparation";
import { AuditFindingsContent } from "./AuditFindings";
import { AuditorWorkspaceContent } from "./AuditorWorkspace";
import { AuditorExportsContent } from "./AuditorExports";
import { ControlTestingTab } from "./ControlEffectivenessTesting";
import { InternalAuditPlansTab } from "./InternalAuditPlans";
import { CompetenceMatrixTab } from "./CompetenceMatrix";
import { CommunicationRegisterTab } from "./CommunicationRegister";
import { ContinualImprovementTab } from "./ContinualImprovement";
import { ReadinessDashboardTab } from "./AuditReadinessDashboard";
import { useTabUrl } from "@/hooks/use-tab-url";

const TAB_ALIASES: Record<string, string> = {
  "audit-center": "overview",
  "readiness-dashboard": "overview",
  "auditor-workspace": "evidence-exports",
  "exports": "evidence-exports",
  "competence-matrix": "improvement",
  "communication-register": "improvement",
  "continual-improvement": "improvement",
};

function OverviewTab() {
  return (
    <div className="space-y-8">
      <ReadinessDashboardTab />
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4" data-testid="heading-audit-activity">Audit Activity & Logs</h3>
        <AuditCenterContent />
      </div>
    </div>
  );
}

function EvidenceExportsTab() {
  const [subTab, setSubTab] = useState("evidence");
  return (
    <div className="space-y-4">
      <Tabs value={subTab} onValueChange={setSubTab}>
        <TabsList data-testid="subtabs-evidence-exports">
          <TabsTrigger value="evidence" data-testid="subtab-evidence">Evidence Packages</TabsTrigger>
          <TabsTrigger value="exports" data-testid="subtab-exports">Audit Exports</TabsTrigger>
        </TabsList>
        <TabsContent value="evidence">
          <AuditorWorkspaceContent />
        </TabsContent>
        <TabsContent value="exports">
          <AuditorExportsContent />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ImprovementTab() {
  const [subTab, setSubTab] = useState("continual-improvement");
  return (
    <div className="space-y-4">
      <Tabs value={subTab} onValueChange={setSubTab}>
        <TabsList data-testid="subtabs-improvement">
          <TabsTrigger value="continual-improvement" data-testid="subtab-continual-improvement">Continual Improvement</TabsTrigger>
          <TabsTrigger value="competence" data-testid="subtab-competence">Competence Matrix</TabsTrigger>
          <TabsTrigger value="communications" data-testid="subtab-communications">Communication Register</TabsTrigger>
        </TabsList>
        <TabsContent value="continual-improvement">
          <ContinualImprovementTab />
        </TabsContent>
        <TabsContent value="competence">
          <CompetenceMatrixTab />
        </TabsContent>
        <TabsContent value="communications">
          <CommunicationRegisterTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

const VALID_TABS = ["overview", "preparation", "findings", "evidence-exports", "control-testing", "audit-plans", "improvement"] as const;

export default function AuditWorkspaceHub() {
  const resolvedDefault = (() => {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("tab") || "overview";
    const aliased = TAB_ALIASES[raw] || raw;
    return (VALID_TABS as readonly string[]).includes(aliased) ? aliased as typeof VALID_TABS[number] : "overview";
  })();
  const [activeTab, handleTabChange] = useTabUrl("/audit-workspace-hub", resolvedDefault, VALID_TABS);

  return (
    <div className="space-y-6">
      <div data-testid="header-audit-workspace-hub">
        <h1 className="text-3xl font-semibold" data-testid="title-audit-workspace-hub">
          Audit Hub
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-audit-workspace-hub">
          Centralized audit management covering preparation, findings, control testing, and continuous improvement
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex flex-wrap h-auto gap-1" data-testid="tabs-audit-workspace-hub">
          <TabsTrigger value="overview" data-testid="tab-overview">
            <LayoutDashboard className="h-4 w-4 mr-1" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="preparation" data-testid="tab-preparation">
            <ClipboardCheck className="h-4 w-4 mr-1" />
            Preparation
          </TabsTrigger>
          <TabsTrigger value="findings" data-testid="tab-findings">
            <AlertTriangle className="h-4 w-4 mr-1" />
            Findings
          </TabsTrigger>
          <TabsTrigger value="evidence-exports" data-testid="tab-evidence-exports">
            <FolderDown className="h-4 w-4 mr-1" />
            Evidence & Exports
          </TabsTrigger>
          <TabsTrigger value="control-testing" data-testid="tab-control-testing">
            <TestTube className="h-4 w-4 mr-1" />
            Control Testing
          </TabsTrigger>
          <TabsTrigger value="internal-audit-plans" data-testid="tab-internal-audit-plans">
            <ClipboardList className="h-4 w-4 mr-1" />
            Audit Plans
          </TabsTrigger>
          <TabsTrigger value="improvement" data-testid="tab-improvement">
            <TrendingUp className="h-4 w-4 mr-1" />
            Improvement
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <OverviewTab />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="preparation">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <AuditPreparationContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="findings">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <AuditFindingsContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="evidence-exports">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <EvidenceExportsTab />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="control-testing">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <ControlTestingTab />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="internal-audit-plans">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <InternalAuditPlansTab />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="improvement">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <ImprovementTab />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
      </Tabs>
    </div>
  );
}
