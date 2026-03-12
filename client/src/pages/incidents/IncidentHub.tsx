import { Suspense } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, Shield, Target, Scale, LayoutDashboard } from "lucide-react";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { TabLoadingFallback } from "@/components/ui/TabLoadingFallback";
import { IncidentsContent } from "./Incidents";
import { IncidentResponseContent } from "./IncidentResponse";
import { IncidentCommandContent } from "./IncidentCommand";
import { BreachManagementContent } from "./BreachManagement";
import { LawEnforcementContent } from "./LawEnforcement";

const VALID_TABS = ["dashboard", "response", "command", "breach", "law-enforcement"] as const;
type TabValue = typeof VALID_TABS[number];

function getValidTab(raw: string | null): TabValue {
  if (raw && VALID_TABS.includes(raw as TabValue)) return raw as TabValue;
  return "dashboard";
}

export default function IncidentHub() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const activeTab = getValidTab(searchParams.get("tab"));
  const handleTabChange = (value: string) => {
    setLocation(value === "dashboard" ? "/incident-hub" : `/incident-hub?tab=${value}`);
  };

  return (
    <div className="space-y-6">
      <div data-testid="header-incident-hub">
        <h1 className="text-3xl font-semibold" data-testid="title-incident-hub">
          Incident Hub
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-incident-hub">
          Centralized incident management, breach response, command operations, and law enforcement coordination
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList data-testid="tabs-incident-hub">
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            <LayoutDashboard className="h-4 w-4 mr-1" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="response" data-testid="tab-response">
            <AlertTriangle className="h-4 w-4 mr-1" />
            Response
          </TabsTrigger>
          <TabsTrigger value="command" data-testid="tab-command">
            <Target className="h-4 w-4 mr-1" />
            Command Center
          </TabsTrigger>
          <TabsTrigger value="breach" data-testid="tab-breach">
            <Shield className="h-4 w-4 mr-1" />
            Breach Management
          </TabsTrigger>
          <TabsTrigger value="law-enforcement" data-testid="tab-law-enforcement">
            <Scale className="h-4 w-4 mr-1" />
            Law Enforcement
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <IncidentsContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="response">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <IncidentResponseContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="command">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <IncidentCommandContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="breach">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <BreachManagementContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="law-enforcement">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <LawEnforcementContent />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
      </Tabs>
    </div>
  );
}
