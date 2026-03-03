import { Suspense } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Activity, Camera, Shield, Blocks } from "lucide-react";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { TabLoadingFallback } from "@/components/ui/TabLoadingFallback";
import { EvidenceLibraryContent } from "./EvidenceLibrary";
import { EvidenceAutomationContent } from "./EvidenceAutomation";
import { EvidenceSnapshotsContent } from "./EvidenceSnapshots";
import { ComplianceEvidencePortalContent } from "./compliance-evidence-portal";
import { BlockchainAnchorPanel } from "@/components/evidence/BlockchainAnchorPanel";

export default function EvidenceHub() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const activeTab = searchParams.get("tab") || "evidence-library";
  const handleTabChange = (value: string) => {
    setLocation(value === "evidence-library" ? "/evidence-hub" : `/evidence-hub?tab=${value}`);
  };

  return (
    <div className="space-y-6">
      <div data-testid="header-evidence-hub">
        <h1 className="text-3xl font-semibold" data-testid="title-evidence-hub">
          Evidence Hub
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-evidence-hub">
          Centralized evidence management for compliance documentation, automated collection, snapshots, and blockchain verification
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList data-testid="tabs-evidence-hub">
          <TabsTrigger value="evidence-library" data-testid="tab-evidence-library">
            <FileText className="h-4 w-4 mr-1" />
            Evidence Library
          </TabsTrigger>
          <TabsTrigger value="automation" data-testid="tab-automation">
            <Activity className="h-4 w-4 mr-1" />
            Automation
          </TabsTrigger>
          <TabsTrigger value="snapshots" data-testid="tab-snapshots">
            <Camera className="h-4 w-4 mr-1" />
            Snapshots
          </TabsTrigger>
          <TabsTrigger value="evidence-portal" data-testid="tab-evidence-portal">
            <Shield className="h-4 w-4 mr-1" />
            Evidence Portal
          </TabsTrigger>
          <TabsTrigger value="blockchain-anchoring" data-testid="tab-blockchain-anchoring">
            <Blocks className="h-4 w-4 mr-1" />
            Blockchain Anchoring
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
        <TabsContent value="blockchain-anchoring">
          <ErrorBoundary>
            <Suspense fallback={<TabLoadingFallback />}>
              <BlockchainAnchorPanel />
            </Suspense>
          </ErrorBoundary>
        </TabsContent>
      </Tabs>
    </div>
  );
}
