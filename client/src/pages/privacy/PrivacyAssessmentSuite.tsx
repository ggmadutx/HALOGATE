import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, Scale } from "lucide-react";
import { TransferImpactTab } from "./TransferImpactAssessment";
import { LegitimateInterestTab } from "./LegitimateInterestAssessment";

export default function PrivacyAssessmentSuite() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const activeTab = searchParams.get("tab") || "transfer-impact";
  const handleTabChange = (value: string) => {
    setLocation(value === "transfer-impact" ? "/privacy-assessment-suite" : `/privacy-assessment-suite?tab=${value}`);
  };

  return (
    <div className="space-y-6">
      <div data-testid="header-privacy-assessment-suite">
        <h1 className="text-3xl font-semibold" data-testid="title-privacy-assessment-suite">
          Privacy Assessment Suite
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-privacy-assessment-suite">
          GDPR transfer impact assessments and legitimate interest evaluations
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList data-testid="tabs-privacy-assessment-suite">
          <TabsTrigger value="transfer-impact" data-testid="tab-transfer-impact">
            <Globe className="h-4 w-4 mr-1" />
            Transfer Impact
          </TabsTrigger>
          <TabsTrigger value="legitimate-interest" data-testid="tab-legitimate-interest">
            <Scale className="h-4 w-4 mr-1" />
            Legitimate Interest
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transfer-impact">
          <TransferImpactTab />
        </TabsContent>
        <TabsContent value="legitimate-interest">
          <LegitimateInterestTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
