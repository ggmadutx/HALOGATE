import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FolderOpen, Target, ShieldCheck, Route, ClipboardList, AlertTriangle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Lazy load the sub-modules from the locked consulate
const EvidenceHub = lazy(() => import("@/modules/consulates/EvidenceHub"));
const AssessmentHub = lazy(() => import("@/modules/consulates/AssessmentHub"));
const ControlsLibrary = lazy(() => import("@/modules/consulates/ControlsLibrary"));
const ComplianceAutopilot = lazy(() => import("@/modules/consulates/ComplianceAutopilotPage"));
const CertificationHub = lazy(() => import("@/modules/consulates/CertificationHub"));
const RemediationDashboard = lazy(() => import("@/modules/consulates/RemediationDashboard"));

export default function AuditReadyWorkspace() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/audit/:tab?");
  const activeTab = params?.tab || "vault";

  const handleTabChange = (value: string) => {
    setLocation(`/audit/${value}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Premium Header */}
      <div className="px-8 pt-8 pb-6 border-b bg-gradient-to-b from-emerald-500/5 to-transparent">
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
            <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-lg shadow-emerald-500/5">
              <ShieldCheck className="h-6 w-6 text-emerald-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Audit-Ready Workspace</h1>
              <p className="text-muted-foreground">Relational evidence graph and certification automation engine</p>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="bg-muted/50 p-1 border h-12 gap-1 overflow-x-auto no-scrollbar">
              <TabsTrigger value="vault" className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <FolderOpen className="h-4 w-4" />
                Evidence Vault
              </TabsTrigger>
              <TabsTrigger value="manager" className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <Target className="h-4 w-4" />
                Audit Manager
              </TabsTrigger>
              <TabsTrigger value="risk-controls" className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <ShieldCheck className="h-4 w-4" />
                Controls & Risk
              </TabsTrigger>
              <TabsTrigger value="journeys" className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <Route className="h-4 w-4" />
                Cert Journeys
              </TabsTrigger>
              <TabsTrigger value="iso" className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <ClipboardList className="h-4 w-4" />
                ISO Artifacts
              </TabsTrigger>
              <TabsTrigger value="remediation" className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <AlertTriangle className="h-4 w-4" />
                Remediation
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Engine Content Area */}
      <div className="flex-1 p-8">
        <div className="max-w-[1600px] mx-auto">
          <Tabs value={activeTab} className="w-full">
            <TabsContent value="vault" className="mt-0 ring-offset-background focus-visible:outline-none">
              <EvidenceHub />
            </TabsContent>
            <TabsContent value="manager" className="mt-0 ring-offset-background focus-visible:outline-none">
              <AssessmentHub />
            </TabsContent>
            <TabsContent value="risk-controls" className="mt-0 ring-offset-background focus-visible:outline-none">
              <ControlsLibrary />
            </TabsContent>
            <TabsContent value="journeys" className="mt-0 ring-offset-background focus-visible:outline-none">
              <ComplianceAutopilot />
            </TabsContent>
            <TabsContent value="iso" className="mt-0 ring-offset-background focus-visible:outline-none">
              <CertificationHub />
            </TabsContent>
            <TabsContent value="remediation" className="mt-0 ring-offset-background focus-visible:outline-none">
              <RemediationDashboard />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
