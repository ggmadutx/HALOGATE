import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useRoute, useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FolderOpen,
  Target,
  ShieldCheck,
  Route,
  ClipboardList,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const EvidenceHub = lazy(() => import("@/pages/audit/EvidenceHub"));
const AssessmentHub = lazy(() => import("@/pages/compliance/AssessmentHub"));
const ControlsLibrary = lazy(() => import("@/pages/compliance/ControlsLibrary"));
const ComplianceAutopilot = lazy(() => import("@/pages/compliance/ComplianceAutopilotPage"));
const CertificationHub = lazy(() => import("@/pages/compliance/CertificationHub"));
const RemediationDashboard = lazy(() => import("@/pages/operations/RemediationDashboard"));

export default function AuditReadyWorkspace() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/audit/:tab?");
  const activeTab = params?.tab || "vault";

  const handleTabChange = (value: string) => {
    setLocation(`/audit/${value}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Evidence Vault — primary trust surface, clean operational header */}
      <div className="border-b border-border bg-background sticky top-0 z-20">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-3 min-w-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-foreground shrink-0"
                onClick={() => setLocation("/dashboard")}
                aria-label="Back to dashboard"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </Button>
              <div className="h-4 w-px bg-border shrink-0" />
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <h1 className="text-sm font-semibold text-foreground truncate">Evidence Vault</h1>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList
              className="h-auto bg-transparent rounded-none border-0 p-0 min-w-max"
              style={{ scrollbarWidth: "none" }}
            >
              <TabsTrigger
                value="vault"
                className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
              >
                <FolderOpen className="h-3.5 w-3.5 shrink-0" />
                Evidence Vault
              </TabsTrigger>
              <TabsTrigger
                value="manager"
                className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
              >
                <Target className="h-3.5 w-3.5 shrink-0" />
                Audit Manager
              </TabsTrigger>
              <TabsTrigger
                value="risk-controls"
                className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                Controls & Risk
              </TabsTrigger>
              <TabsTrigger
                value="journeys"
                className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
              >
                <Route className="h-3.5 w-3.5 shrink-0" />
                Cert Journeys
              </TabsTrigger>
              <TabsTrigger
                value="iso"
                className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
              >
                <ClipboardList className="h-3.5 w-3.5 shrink-0" />
                ISO Artifacts
              </TabsTrigger>
              <TabsTrigger
                value="remediation"
                className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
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
            <TabsContent
              value="vault"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <EvidenceHub />
            </TabsContent>
            <TabsContent
              value="manager"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <AssessmentHub />
            </TabsContent>
            <TabsContent
              value="risk-controls"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <ControlsLibrary />
            </TabsContent>
            <TabsContent
              value="journeys"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <ComplianceAutopilot />
            </TabsContent>
            <TabsContent
              value="iso"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <CertificationHub />
            </TabsContent>
            <TabsContent
              value="remediation"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <RemediationDashboard />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
