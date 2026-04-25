import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { Brain, Globe, Scale, ShieldCheck } from "lucide-react";
import { TransferImpactTab } from "./TransferImpactAssessment";
import { LegitimateInterestTab } from "./LegitimateInterestAssessment";
import { AIImpactAssessmentTab } from "./AIImpactAssessmentTab";
import { PIADPIATab } from "./PIADPIATab";
import { useTabUrl } from "@/hooks/use-tab-url";

const VALID_TABS = ["pia-dpia", "transfer-impact", "ai-impact", "legitimate-interest"] as const;

export default function PrivacyAssessmentSuite() {
  const [activeTab, handleTabChange] = useTabUrl("/privacy-assessments", "pia-dpia", VALID_TABS);

  return (
    <div className="space-y-6">
      <div data-testid="header-privacy-assessment-suite">
        <h1 className="text-2xl font-semibold" data-testid="title-privacy-assessment-suite">
          Privacy Assessment Suite
        </h1>
        <p
          className="text-muted-foreground mt-1"
          data-testid="description-privacy-assessment-suite"
        >
          PIA / DPIA, <GlossaryTerm termKey="gdpr">GDPR</GlossaryTerm> transfer impact assessments,
          AI impact assessments, and <GlossaryTerm termKey="schrems">Schrems II</GlossaryTerm>{" "}
          safeguard documentation
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList data-testid="tabs-privacy-assessment-suite">
          <TabsTrigger value="pia-dpia" data-testid="tab-pia-dpia">
            <ShieldCheck className="h-4 w-4 mr-1" /> PIA / DPIA
          </TabsTrigger>
          <TabsTrigger value="transfer-impact" data-testid="tab-transfer-impact">
            <Globe className="h-4 w-4 mr-1" /> Transfer Impact
          </TabsTrigger>
          <TabsTrigger value="ai-impact" data-testid="tab-ai-impact">
            <Brain className="h-4 w-4 mr-1" /> AI Impact
          </TabsTrigger>
          <TabsTrigger value="legitimate-interest" data-testid="tab-legitimate-interest">
            <Scale className="h-4 w-4 mr-1" /> Legitimate Interest
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pia-dpia">
          <PIADPIATab />
        </TabsContent>

        <TabsContent value="transfer-impact">
          <TransferImpactTab />
        </TabsContent>

        <TabsContent value="ai-impact">
          <AIImpactAssessmentTab />
        </TabsContent>

        <TabsContent value="legitimate-interest">
          <LegitimateInterestTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
