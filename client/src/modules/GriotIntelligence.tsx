import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, Sparkles, Brain, Scale, Newspaper, ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Lazy load the sub-modules
const OpsCenter = lazy(() => import("@/pages/Dashboard"));
const GriotAI = lazy(() => import("@/pages/ai/GriotAssistant"));
const AIGovernance = lazy(() => import("@/pages/ai/AIGovernance"));
const MilaEnforcementReport = lazy(() => import("@/pages/ai/MilaEnforcementReport"));
const RegulatoryIntelligence = lazy(() => import("@/pages/regulatory/RegulatoryIntelligence"));

export default function GriotIntelligence() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/ops/:tab?");
  const activeTab = params?.tab || "center";

  const handleTabChange = (value: string) => {
    setLocation(`/ops/${value}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Premium Header */}
      <div className="px-8 pt-8 pb-6 border-b bg-gradient-to-b from-purple-500/5 to-transparent">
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
            <div className="h-12 w-12 rounded-2xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20 shadow-lg shadow-purple-500/5">
              <Activity className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                Griot Intelligence Hub
              </h1>
              <p className="text-muted-foreground">
                Autonomous co-pilot, automated oversight, and global regulatory radar
              </p>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="bg-muted/50 p-1 border h-12 gap-1 overflow-x-auto no-scrollbar">
              <TabsTrigger
                value="center"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Activity className="h-4 w-4" />
                Ops Center
              </TabsTrigger>
              <TabsTrigger
                value="griot"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Sparkles className="h-4 w-4" />
                Griot
              </TabsTrigger>
              <TabsTrigger
                value="ai-gov"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Brain className="h-4 w-4" />
                AI Governance
              </TabsTrigger>
              <TabsTrigger
                value="ai-report"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <ShieldCheck className="h-4 w-4" />
                Executive Posture
              </TabsTrigger>
              <TabsTrigger
                value="intel"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Newspaper className="h-4 w-4" />
                Reg Intelligence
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
              value="center"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <OpsCenter />
            </TabsContent>
            <TabsContent
              value="griot"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <GriotAI />
            </TabsContent>
            <TabsContent
              value="ai-gov"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <AIGovernance />
            </TabsContent>
            <TabsContent
              value="ai-report"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <MilaEnforcementReport />
            </TabsContent>
            <TabsContent
              value="intel"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <RegulatoryIntelligence />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
