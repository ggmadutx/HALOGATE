import { Suspense } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, Shield, Target, Scale } from "lucide-react";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import { TabLoadingFallback } from "@/components/ui/TabLoadingFallback";
import { IncidentsContent } from "./Incidents";
import { IncidentCommandContent } from "./IncidentCommand";
import { BreachManagementContent } from "./BreachManagement";
import { LawEnforcementContent } from "./LawEnforcement";
import { useTabUrl } from "@/hooks/use-tab-url";

const VALID_TABS = ["incidents", "command", "breach", "law-enforcement"] as const;

export default function IncidentHub() {
  const [activeTab, handleTabChange] = useTabUrl("/system/incidents", "incidents", VALID_TABS);

  return (
    <div className="space-y-6">
      {" "}
      <div
        data-testid="header-incident-hub"
        className="flex flex-wrap items-start justify-between gap-3"
      >
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="title-incident-hub">
            {" "}
            Incident Hub
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="description-incident-hub">
            Centralized incident management, breach response, command
          </p>{" "}
        </div>{" "}
        <div className="flex flex-wrap gap-2">
          {" "}
          <GriotActionButton
            actionId="incident.triage_summary"
            label="Draft triage summary"
            context={{ module: "incident" }}
          />{" "}
        </div>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        {" "}
        <TabsList data-testid="tabs-incident-hub">
          {" "}
          <TabsTrigger value="incidents" data-testid="tab-incidents">
            {" "}
            <AlertTriangle className="h-4 w-4 mr-1" /> Incidents
          </TabsTrigger>{" "}
          <TabsTrigger value="command" data-testid="tab-command">
            {" "}
            <Target className="h-4 w-4 mr-1" /> Command Center
          </TabsTrigger>{" "}
          <TabsTrigger value="breach" data-testid="tab-breach">
            {" "}
            <Shield className="h-4 w-4 mr-1" /> Breach Management
          </TabsTrigger>{" "}
          <TabsTrigger value="law-enforcement" data-testid="tab-law-enforcement">
            {" "}
            <Scale className="h-4 w-4 mr-1" /> Law Enforcement
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="incidents">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <IncidentsContent />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="command">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <IncidentCommandContent />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="breach">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <BreachManagementContent />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="law-enforcement">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <LawEnforcementContent />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
