import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, BarChart3, AlertTriangle, TrendingUp } from "lucide-react";
import { ComplianceGapTab } from "./ComplianceGapAssessment";
import { MaturityAssessmentTab } from "./MaturityAssessment";
import { RiskAssessmentTab } from "./RiskAssessment";
import { ComplianceBenchmarkingTab } from "./ComplianceBenchmarking";
import { useTabUrl } from "@/hooks/use-tab-url";

const VALID_TABS = ["gap", "maturity", "risk", "benchmarking"] as const;

export default function AssessmentHub() {
  const [activeTab, handleTabChange] = useTabUrl("/audit/manager", "gap", VALID_TABS);

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-assessment-hub">
        {" "}
        <h1 className="text-2xl font-semibold" data-testid="title-assessment-hub">
          {" "}
          Compliance Assessment Center
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-assessment-hub">
          Unified assessment suite
        </p>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        {" "}
        <TabsList data-testid="tabs-assessment-hub">
          {" "}
          <TabsTrigger value="gap" data-testid="tab-gap">
            {" "}
            <Search className="h-4 w-4 mr-1" /> Gap Analysis
          </TabsTrigger>{" "}
          <TabsTrigger value="maturity" data-testid="tab-maturity">
            {" "}
            <BarChart3 className="h-4 w-4 mr-1" /> Maturity
          </TabsTrigger>{" "}
          <TabsTrigger value="risk" data-testid="tab-risk">
            {" "}
            <AlertTriangle className="h-4 w-4 mr-1" /> Risk
          </TabsTrigger>{" "}
          <TabsTrigger value="benchmarking" data-testid="tab-benchmarking">
            {" "}
            <TrendingUp className="h-4 w-4 mr-1" /> Benchmarking
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="gap">
          {" "}
          <ComplianceGapTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="maturity">
          {" "}
          <MaturityAssessmentTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="risk">
          {" "}
          <RiskAssessmentTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="benchmarking">
          {" "}
          <ComplianceBenchmarkingTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
