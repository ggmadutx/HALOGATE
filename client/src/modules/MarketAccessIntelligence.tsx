import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, Landmark, Blocks, ArrowLeft, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Lazy load the sub-modules
const RegulatoryMesh = lazy(() => import("@/pages/regulatory/RegulatorSubmissions"));
const MicaDoraHub = lazy(() => import("@/pages/regulatory/MicaDoraHub"));
const BlockchainCompliance = lazy(() => import("@/pages/blockchain/TravelRuleGateway"));
const ComplianceCoverageMatrix = lazy(() => import("@/pages/regulatory/ComplianceCoverageMatrix"));

export default function MarketAccessIntelligence() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/market/:tab?");
  const activeTab = params?.tab || "mesh";

  const handleTabChange = (value: string) => {
    setLocation(`/market/${value}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Premium Header */}
      <div className="px-8 pt-8 pb-6 border-b bg-gradient-to-b from-cyan-500/5 to-transparent">
        <div className="max-w-[1600px] mx-auto">
          <Button
            variant="ghost"
            size="sm"
            className="mb-4 -ml-2 text-muted-foreground hover:text-foreground transition-all"
            onClick={() => setLocation("/dashboard")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Mission Control
          </Button>

          <div className="flex items-center gap-4 mb-6">
            <div className="h-12 w-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 shadow-lg shadow-cyan-500/5">
              <Globe className="h-6 w-6 text-cyan-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                Market Access Intelligence
              </h1>
              <p className="text-muted-foreground">
                Global jurisdictional rule-base and blockchain-native compliance mesh
              </p>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="bg-muted/50 p-1 border h-12 gap-1 overflow-x-auto no-scrollbar">
              <TabsTrigger
                value="mesh"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Globe className="h-4 w-4" />
                Regulatory Mesh
              </TabsTrigger>
              <TabsTrigger
                value="mica-dora"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Landmark className="h-4 w-4" />
                MiCA & DORA
              </TabsTrigger>
              <TabsTrigger
                value="blockchain"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Blocks className="h-4 w-4" />
                Blockchain Compliance
              </TabsTrigger>
              <TabsTrigger
                value="matrix"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <LayoutGrid className="h-4 w-4" />
                Coverage Matrix
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Engine Content Area */}
      <div className="flex-1 p-8">
        <div className="max-w-[1600px] mx-auto">
          <Tabs value={activeTab} className="w-full">
            <TabsContent
              value="mesh"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <RegulatoryMesh />
            </TabsContent>
            <TabsContent
              value="mica-dora"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <MicaDoraHub />
            </TabsContent>
            <TabsContent
              value="blockchain"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <BlockchainCompliance />
            </TabsContent>
            <TabsContent
              value="matrix"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <ComplianceCoverageMatrix />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
