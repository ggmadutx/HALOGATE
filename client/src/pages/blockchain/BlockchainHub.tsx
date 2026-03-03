import { Suspense } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, Network, FileCheck, Shield, Link2 } from "lucide-react";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { TabLoadingFallback } from "@/components/ui/TabLoadingFallback";
import { ChainStatusContent } from "./ChainStatus";
import { BlockchainAnalyticsContent } from "./BlockchainAnalytics";
import { ChainNetworksDashboardContent } from "./ChainNetworksDashboard";
import { BlockchainConnectionsContent } from "./BlockchainConnections";
import { CustomerChainEvidenceContent } from "./CustomerChainEvidence";
import { BlockchainAuditReadinessContent } from "./BlockchainAuditReadiness";
import { MultiChainComplianceContent } from "./MultiChainCompliance";
import { ChainIntegrationsContent } from "./ChainIntegrations";
import { ChainPartnershipsContent } from "./ChainPartnerships";
import { BlockchainAnchorPanel } from "@/components/evidence/BlockchainAnchorPanel";
import { ComplianceGapsPanel } from "./ComplianceGapsPanel";
import { OnChainIncidentCreator } from "./OnChainIncidentCreator";

export default function BlockchainHub() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const activeTab = searchParams.get("tab") || "overview";
  const handleTabChange = (value: string) => {
    setLocation(value === "overview" ? "/blockchain-hub" : `/blockchain-hub?tab=${value}`);
  };

  return (
    <div className="space-y-6">
      <div data-testid="header-blockchain-hub">
        <h1 className="text-3xl font-semibold" data-testid="title-blockchain-hub">
          Blockchain Hub
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-blockchain-hub">
          Unified blockchain compliance monitoring, chain analytics, network management, and audit readiness
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList data-testid="tabs-blockchain-hub">
          <TabsTrigger value="overview" data-testid="tab-overview">
            <Activity className="h-4 w-4 mr-1" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="networks" data-testid="tab-networks">
            <Network className="h-4 w-4 mr-1" />
            Networks
          </TabsTrigger>
          <TabsTrigger value="evidence" data-testid="tab-evidence">
            <FileCheck className="h-4 w-4 mr-1" />
            Evidence
          </TabsTrigger>
          <TabsTrigger value="compliance" data-testid="tab-compliance">
            <Shield className="h-4 w-4 mr-1" />
            Compliance
          </TabsTrigger>
          <TabsTrigger value="integrations" data-testid="tab-integrations">
            <Link2 className="h-4 w-4 mr-1" />
            Integrations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <div className="space-y-8">
                <ChainStatusContent />
                <BlockchainAnalyticsContent />
                <OnChainIncidentCreator />
              </div>
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="networks">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <div className="space-y-8">
                <ChainNetworksDashboardContent />
                <BlockchainConnectionsContent />
              </div>
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="evidence">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <div className="space-y-8">
                <CustomerChainEvidenceContent />
                <BlockchainAuditReadinessContent />
                <ErrorBoundary>
                  <Suspense fallback={<TabLoadingFallback />}>
                    <BlockchainAnchorPanel />
                  </Suspense>
                </ErrorBoundary>
              </div>
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="compliance">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <div className="space-y-8">
                <ComplianceGapsPanel />
                <MultiChainComplianceContent />
              </div>
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
        <TabsContent value="integrations">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <div className="space-y-8">
                <ChainIntegrationsContent />
                <ChainPartnershipsContent />
              </div>
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
      </Tabs>
    </div>
  );
}
