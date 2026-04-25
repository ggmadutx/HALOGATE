import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Database, FileSearch, CheckCircle2, Shield, Laptop, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Lazy load the sub-modules
const DataInventory = lazy(() => import("@/pages/privacy/DataInventory"));
const DSARManagement = lazy(() => import("@/pages/privacy/DSARManagement"));
const ConsentHub = lazy(() => import("@/pages/privacy/ConsentHub"));
const PrivacyByDesign = lazy(() => import("@/pages/privacy/PrivacyByDesign"));
const PrivacyPortalAdmin = lazy(() => import("@/pages/privacy/PrivacyPortalAdmin"));

export default function SovereignDataEngine() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/sovereign/:tab?");
  const activeTab = params?.tab || "inventory";

  const handleTabChange = (value: string) => {
    setLocation(`/sovereign/${value}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Premium Header */}
      <div className="px-8 pt-8 pb-6 border-b bg-gradient-to-b from-blue-500/5 to-transparent">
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
            <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shadow-lg shadow-blue-500/5">
              <Database className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                Sovereign Data Engine
              </h1>
              <p className="text-muted-foreground">
                Unified data governance, PII discovery, and rights operations
              </p>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="bg-muted/50 p-1 border h-12 gap-1 overflow-x-auto no-scrollbar">
              <TabsTrigger
                value="inventory"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Database className="h-4 w-4" />
                Data Inventory
              </TabsTrigger>
              <TabsTrigger
                value="rights"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <FileSearch className="h-4 w-4" />
                Rights Ops (DSAR)
              </TabsTrigger>
              <TabsTrigger
                value="consent"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <CheckCircle2 className="h-4 w-4" />
                Consent & Prefs
              </TabsTrigger>
              <TabsTrigger
                value="design"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Shield className="h-4 w-4" />
                Privacy by Design
              </TabsTrigger>
              <TabsTrigger
                value="transparency"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Laptop className="h-4 w-4" />
                Transparency Gateway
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
              value="inventory"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <DataInventory />
            </TabsContent>
            <TabsContent
              value="rights"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <DSARManagement />
            </TabsContent>
            <TabsContent
              value="consent"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <ConsentHub />
            </TabsContent>
            <TabsContent
              value="design"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <PrivacyByDesign />
            </TabsContent>
            <TabsContent
              value="transparency"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <PrivacyPortalAdmin />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
