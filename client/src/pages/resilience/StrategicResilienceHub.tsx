import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTabUrl } from "@/hooks/use-tab-url";
import { DORAResilienceHubCard } from "@/components/resilience/DORAResilienceHub";
import { ZKComplianceAttestationsCard } from "@/components/resilience/ZKComplianceAttestations";
import { ShadowAIGovernanceCard } from "@/components/resilience/ShadowAIGovernance";
import { Zap, Fingerprint, Scan } from "lucide-react";

const VALID_TABS = ["dora-resilience", "zk-attestations", "shadow-ai"] as const;

export default function StrategicResilienceHub() {
  const [activeTab, handleTabChange] = useTabUrl(
    "/strategic-resilience",
    "dora-resilience",
    VALID_TABS,
  );

  return (
    <div className="space-y-6" data-testid="page-strategic-resilience-hub">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="title-strategic-resilience">
          Strategic Resilience Hub
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-strategic-resilience">
          Operational resilience, privacy-preserving proofs, and shadow AI governance — protecting
          the business's ability to operate
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList
          className="flex-wrap h-auto gap-1 bg-muted/50 p-1"
          data-testid="tabs-strategic-resilience"
        >
          <TabsTrigger
            value="dora-resilience"
            className="gap-1.5 text-xs"
            data-testid="tab-dora-resilience"
          >
            <Zap className="h-3.5 w-3.5" /> DORA Resilience
          </TabsTrigger>
          <TabsTrigger
            value="zk-attestations"
            className="gap-1.5 text-xs"
            data-testid="tab-zk-attestations"
          >
            <Fingerprint className="h-3.5 w-3.5" /> ZK Attestations
          </TabsTrigger>
          <TabsTrigger value="shadow-ai" className="gap-1.5 text-xs" data-testid="tab-shadow-ai">
            <Scan className="h-3.5 w-3.5" /> Shadow AI
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dora-resilience" className="mt-4">
          <DORAResilienceHubCard />
        </TabsContent>
        <TabsContent value="zk-attestations" className="mt-4">
          <ZKComplianceAttestationsCard />
        </TabsContent>
        <TabsContent value="shadow-ai" className="mt-4">
          <ShadowAIGovernanceCard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
