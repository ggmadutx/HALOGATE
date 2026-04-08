import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTabUrl } from "@/hooks/use-tab-url";
import { ShadowAuditorCard } from "@/components/analytics/ShadowAuditor";
import { AutoMappingCard } from "@/components/analytics/AutoMappingEngine";
import { PredictiveRiskRadarCard } from "@/components/analytics/PredictiveRiskRadar";
import { IntegrationPulseCard } from "@/components/analytics/IntegrationPulse";
import { PolicySynthesizerCard } from "@/components/analytics/PolicySynthesizer";
import { AgenticEvidenceCard } from "@/components/analytics/AgenticEvidence";
import { DriftDetectionEngineCard } from "@/components/analytics/DriftDetectionEngine";
import { EvidenceVirtualizationCard } from "@/components/analytics/EvidenceVirtualization";
import { LegalHoldLifecycleCard } from "@/components/analytics/LegalHoldLifecycle";
import { AdminKillSwitchCard } from "@/components/analytics/AdminKillSwitch";
import {
  Eye,
  ArrowLeftRight,
  Radar,
  Activity,
  FileCode,
  Bot,
  GitCompare,
  Layers,
  Timer,
  Power
} from "lucide-react";

const VALID_TABS = [
  "shadow-auditor", "auto-mapping", "predictive-radar",
  "integration-pulse", "policy-synthesizer", "evidence-agents",
  "drift-detection", "evidence-virtualization", "legal-hold", "kill-switch"
] as const;

export default function ComplianceCommandCenter() {
  const [activeTab, handleTabChange] = useTabUrl(
    "/compliance-command-center", "shadow-auditor", VALID_TABS
  );

  return (
    <div className="p-6 space-y-6" data-testid="page-compliance-command-center">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="title-command-center">
          Compliance Command Center
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-command-center">
          Continuous monitoring, predictive intelligence, and automated evidence harvesting
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap h-auto gap-1 bg-muted/50 p-1" data-testid="tabs-command-center">
          <TabsTrigger value="shadow-auditor" className="gap-1.5 text-xs" data-testid="tab-shadow-auditor">
            <Eye className="h-3.5 w-3.5" /> Shadow Auditor
          </TabsTrigger>
          <TabsTrigger value="integration-pulse" className="gap-1.5 text-xs" data-testid="tab-integration-pulse">
            <Activity className="h-3.5 w-3.5" /> Integration Pulse
          </TabsTrigger>
          <TabsTrigger value="auto-mapping" className="gap-1.5 text-xs" data-testid="tab-auto-mapping">
            <ArrowLeftRight className="h-3.5 w-3.5" /> Auto-Mapping
          </TabsTrigger>
          <TabsTrigger value="predictive-radar" className="gap-1.5 text-xs" data-testid="tab-predictive-radar">
            <Radar className="h-3.5 w-3.5" /> Predictive Radar
          </TabsTrigger>
          <TabsTrigger value="policy-synthesizer" className="gap-1.5 text-xs" data-testid="tab-policy-synthesizer">
            <FileCode className="h-3.5 w-3.5" /> Policy Synthesizer
          </TabsTrigger>
          <TabsTrigger value="evidence-agents" className="gap-1.5 text-xs" data-testid="tab-evidence-agents">
            <Bot className="h-3.5 w-3.5" /> Evidence Agents
          </TabsTrigger>
          <TabsTrigger value="drift-detection" className="gap-1.5 text-xs" data-testid="tab-drift-detection">
            <GitCompare className="h-3.5 w-3.5" /> Drift Detection
          </TabsTrigger>
          <TabsTrigger value="evidence-virtualization" className="gap-1.5 text-xs" data-testid="tab-evidence-virtualization">
            <Layers className="h-3.5 w-3.5" /> Evidence Virtualization
          </TabsTrigger>
          <TabsTrigger value="legal-hold" className="gap-1.5 text-xs" data-testid="tab-legal-hold">
            <Timer className="h-3.5 w-3.5" /> Legal Hold
          </TabsTrigger>
          <TabsTrigger value="kill-switch" className="gap-1.5 text-xs" data-testid="tab-kill-switch">
            <Power className="h-3.5 w-3.5" /> Kill Switch
          </TabsTrigger>
        </TabsList>

        <TabsContent value="shadow-auditor" className="mt-4">
          <ShadowAuditorCard />
        </TabsContent>
        <TabsContent value="integration-pulse" className="mt-4">
          <IntegrationPulseCard />
        </TabsContent>
        <TabsContent value="auto-mapping" className="mt-4">
          <AutoMappingCard />
        </TabsContent>
        <TabsContent value="predictive-radar" className="mt-4">
          <PredictiveRiskRadarCard />
        </TabsContent>
        <TabsContent value="policy-synthesizer" className="mt-4">
          <PolicySynthesizerCard />
        </TabsContent>
        <TabsContent value="evidence-agents" className="mt-4">
          <AgenticEvidenceCard />
        </TabsContent>
        <TabsContent value="drift-detection" className="mt-4">
          <DriftDetectionEngineCard />
        </TabsContent>
        <TabsContent value="evidence-virtualization" className="mt-4">
          <EvidenceVirtualizationCard />
        </TabsContent>
        <TabsContent value="legal-hold" className="mt-4">
          <LegalHoldLifecycleCard />
        </TabsContent>
        <TabsContent value="kill-switch" className="mt-4">
          <AdminKillSwitchCard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
