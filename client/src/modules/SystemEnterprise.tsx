import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Settings,
  Shield,
  AlertCircle,
  History,
  Building,
  Activity,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Lazy load the sub-modules
const IAMManagement = lazy(() => import("@/pages/security/AccessControl"));
const SecurityConfig = lazy(() => import("@/pages/security/SecurityPosture"));
const IncidentHub = lazy(() => import("@/pages/incidents/IncidentHub"));
const AuditLogs = lazy(() => import("@/pages/audit/AuditLog"));
const EnterpriseAdmin = lazy(() => import("@/pages/compliance/EnterpriseControls"));
const PlatformStatus = lazy(() => import("@/pages/PlatformStatus"));
const VulnerabilityManagement = lazy(() => import("@/pages/security/VulnerabilityManagement"));

export default function SystemEnterprise() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/system/:tab?");
  const activeTab = params?.tab || "iam";

  const handleTabChange = (value: string) => {
    setLocation(`/system/${value}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Premium Header */}
      <div className="px-8 pt-8 pb-6 border-b bg-gradient-to-b from-slate-500/5 to-transparent">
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
            <div className="h-12 w-12 rounded-2xl bg-slate-500/10 flex items-center justify-center border border-slate-500/20 shadow-lg shadow-slate-500/5">
              <Settings className="h-6 w-6 text-slate-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                System & Enterprise
              </h1>
              <p className="text-muted-foreground">
                Identity governance, security orchestration, and platform telemetry
              </p>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="bg-muted/50 p-1 border h-12 gap-1 overflow-x-auto no-scrollbar">
              <TabsTrigger
                value="iam"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Shield className="h-4 w-4" />
                Access & Identity
              </TabsTrigger>
              <TabsTrigger
                value="security"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Shield className="h-4 w-4" />
                Security Config
              </TabsTrigger>
              <TabsTrigger
                value="incidents"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <AlertCircle className="h-4 w-4" />
                Incident Hub
              </TabsTrigger>
              <TabsTrigger
                value="logs"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <History className="h-4 w-4" />
                Audit Logs
              </TabsTrigger>
              <TabsTrigger
                value="admin"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Building className="h-4 w-4" />
                Enterprise Admin
              </TabsTrigger>
              <TabsTrigger
                value="vulnerabilities"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <AlertTriangle className="h-4 w-4" />
                Vulnerabilities
              </TabsTrigger>
              <TabsTrigger
                value="status"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Activity className="h-4 w-4" />
                Status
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
              value="iam"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <IAMManagement />
            </TabsContent>
            <TabsContent
              value="security"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <SecurityConfig />
            </TabsContent>
            <TabsContent
              value="incidents"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <IncidentHub />
            </TabsContent>
            <TabsContent
              value="logs"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <AuditLogs />
            </TabsContent>
            <TabsContent
              value="admin"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <EnterpriseAdmin />
            </TabsContent>
            <TabsContent
              value="vulnerabilities"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <VulnerabilityManagement />
            </TabsContent>
            <TabsContent
              value="status"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <PlatformStatus />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
