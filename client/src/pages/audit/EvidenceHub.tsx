import { useState, Suspense } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FileText,
  Activity,
  Camera,
  Shield,
  Blocks,
  LayoutDashboard,
  ClipboardCheck,
  AlertTriangle,
  FolderDown,
  TestTube,
  ClipboardList,
  TrendingUp,
  Network,
  FileCheck,
} from "lucide-react";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import { TabLoadingFallback } from "@/components/ui/TabLoadingFallback";
import { EvidenceLibraryContent } from "./EvidenceLibrary";
import { EvidenceAutomationContent } from "./EvidenceAutomation";
import { EvidenceSnapshotsContent } from "./EvidenceSnapshots";
import { ComplianceEvidencePortalContent } from "./compliance-evidence-portal";
import { BlockchainAnchorPanel } from "@/components/evidence/BlockchainAnchorPanel";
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
import { ChainStatusContent } from "@/pages/blockchain/ChainStatus";
import { BlockchainAnalyticsContent } from "@/pages/blockchain/BlockchainAnalytics";
import { CustomerChainEvidenceContent } from "@/pages/blockchain/CustomerChainEvidence";
import { BlockchainAuditReadinessContent } from "@/pages/blockchain/BlockchainAuditReadiness";
import { OnChainIncidentCreator } from "@/pages/blockchain/OnChainIncidentCreator";
import { useTabUrl } from "@/hooks/use-tab-url";
import { ProTip } from "@/components/ui/ProTip";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { CorridorFilter } from "@/components/bridge/CorridorFilter";

const TAB_ALIASES: Record<string, string> = {
  "audit-center": "audit-overview",
  "readiness-dashboard": "audit-overview",
  "auditor-workspace": "evidence-exports",
  exports: "evidence-exports",
  "competence-matrix": "improvement",
  "communication-register": "improvement",
  "continual-improvement": "improvement",
  overview: "audit-overview",
  networks: "blockchain-verification",
  evidence: "blockchain-verification",
  compliance: "blockchain-verification",
  integrations: "blockchain-verification",
  "blockchain-anchoring": "blockchain-verification",
  "internal-audit-plans": "audit-plans",
};

function AuditOverviewTab() {
  return (
    <div className="space-y-8">
      <ReadinessDashboardTab />
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4" data-testid="heading-audit-activity">
          Audit Activity & Logs
        </h3>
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
          <TabsTrigger value="evidence" data-testid="subtab-evidence">
            Evidence Packages
          </TabsTrigger>
          <TabsTrigger value="exports" data-testid="subtab-exports">
            Audit Exports
          </TabsTrigger>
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
          <TabsTrigger value="continual-improvement" data-testid="subtab-continual-improvement">
            Continual Improvement
          </TabsTrigger>
          <TabsTrigger value="competence" data-testid="subtab-competence">
            Competence Matrix
          </TabsTrigger>
          <TabsTrigger value="communications" data-testid="subtab-communications">
            Communication Register
          </TabsTrigger>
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

function BlockchainVerificationTab() {
  return (
    <div className="space-y-8">
      <ProTip tipKey="blockchain-anchoring" title="Pro Tip: Blockchain Anchoring">
        <p>
          When you anchor evidence to Bitcoin, a SHA-256 hash of your compliance artifacts is
          embedded in a blockchain transaction via OP_RETURN. This creates a timestamped, immutable
          proof that the evidence existed at a specific point in time — auditors can independently
          verify it without trusting your infrastructure.
        </p>
        <p className="mt-1.5">
          Anchor evidence <strong>before</strong> your audit window closes for maximum credibility.
        </p>
      </ProTip>
      <BlockchainAnchorPanel />
      <ChainStatusContent />
      <BlockchainAnalyticsContent />
      <CustomerChainEvidenceContent />
      <BlockchainAuditReadinessContent />
      <OnChainIncidentCreator />
    </div>
  );
}

const VALID_TABS = [
  "evidence-library",
  "automation",
  "snapshots",
  "evidence-portal",
  "blockchain-verification",
  "audit-overview",
  "preparation",
  "findings",
  "evidence-exports",
  "control-testing",
  "audit-plans",
  "improvement",
] as const;

export default function EvidenceHub() {
  const resolvedDefault = (() => {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("tab") || "evidence-library";
    const aliased = TAB_ALIASES[raw] || raw;
    return (VALID_TABS as readonly string[]).includes(aliased)
      ? (aliased as (typeof VALID_TABS)[number])
      : "evidence-library";
  })();
  const [activeTab, handleTabChange] = useTabUrl("/evidence-hub", resolvedDefault, VALID_TABS);

  return (
    <div className="space-y-6">
      <div
        data-testid="header-evidence-hub"
        className="flex flex-wrap items-start justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl font-semibold" data-testid="title-evidence-hub">
            Evidence & Audit
          </h1>
          <p className="text-muted-foreground mt-1" data-testid="description-evidence-hub">
            Centralized evidence management,{" "}
            <GlossaryTerm termKey="anchor">blockchain anchoring</GlossaryTerm>, and audit workspace
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <GriotActionButton
            actionId="evidence.score"
            label="Score evidence adequacy"
            context={{ module: "evidence" }}
          />
          <GriotActionButton
            actionId="evidence.summarize"
            label="Summarise evidence"
            context={{ module: "evidence" }}
          />
        </div>
      </div>

      {/* Corridor relevance filter — show evidence relevant to the selected corridor */}
      <CorridorFilter className="-mx-0 rounded-lg border border-border" />

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex flex-wrap h-auto gap-1" data-testid="tabs-evidence-hub">
          <TabsTrigger value="evidence-library" data-testid="tab-evidence-library">
            <FileText className="h-4 w-4 mr-1" /> Library
          </TabsTrigger>
          <TabsTrigger value="automation" data-testid="tab-automation">
            <Activity className="h-4 w-4 mr-1" /> Automation
          </TabsTrigger>
          <TabsTrigger value="snapshots" data-testid="tab-snapshots">
            <Camera className="h-4 w-4 mr-1" /> Snapshots
          </TabsTrigger>
          <TabsTrigger value="evidence-portal" data-testid="tab-evidence-portal">
            <Shield className="h-4 w-4 mr-1" /> Portal
          </TabsTrigger>
          <TabsTrigger value="blockchain-verification" data-testid="tab-blockchain-verification">
            <Blocks className="h-4 w-4 mr-1" /> Blockchain
          </TabsTrigger>
          <TabsTrigger value="audit-overview" data-testid="tab-audit-overview">
            <LayoutDashboard className="h-4 w-4 mr-1" /> Audit Overview
          </TabsTrigger>
          <TabsTrigger value="preparation" data-testid="tab-preparation">
            <ClipboardCheck className="h-4 w-4 mr-1" /> Preparation
          </TabsTrigger>
          <TabsTrigger value="findings" data-testid="tab-findings">
            <AlertTriangle className="h-4 w-4 mr-1" /> Findings
          </TabsTrigger>
          <TabsTrigger value="evidence-exports" data-testid="tab-evidence-exports">
            <FolderDown className="h-4 w-4 mr-1" /> Exports
          </TabsTrigger>
          <TabsTrigger value="control-testing" data-testid="tab-control-testing">
            <TestTube className="h-4 w-4 mr-1" /> Control Testing
          </TabsTrigger>
          <TabsTrigger value="audit-plans" data-testid="tab-audit-plans">
            <ClipboardList className="h-4 w-4 mr-1" /> Audit Plans
          </TabsTrigger>
          <TabsTrigger value="improvement" data-testid="tab-improvement">
            <TrendingUp className="h-4 w-4 mr-1" /> Improvement
          </TabsTrigger>
        </TabsList>

        <TabsContent value="evidence-library">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <EvidenceLibraryContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="automation">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <EvidenceAutomationContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="snapshots">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <EvidenceSnapshotsContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="evidence-portal">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <ComplianceEvidencePortalContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="blockchain-verification">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <BlockchainVerificationTab />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="audit-overview">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <AuditOverviewTab />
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
        <TabsContent value="audit-plans">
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
