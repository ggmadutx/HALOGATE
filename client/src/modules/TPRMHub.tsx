import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Truck, Handshake, ShieldAlert, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Lazy load the sub-modules
const VendorInventory = lazy(() => import("@/pages/third-party/VendorManagement"));
const PartnerEcosystem = lazy(() => import("@/pages/partner/PartnerCommandCenter"));
const RiskScoring = lazy(() => import("@/pages/third-party/VendorRisk"));

export default function TPRMHub() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/tprm/:tab?");
  const activeTab = params?.tab || "vendors";

  const handleTabChange = (value: string) => {
    setLocation(`/tprm/${value}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Premium Header */}
      <div className="px-8 pt-8 pb-6 border-b bg-gradient-to-b from-orange-500/5 to-transparent">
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
            <div className="h-12 w-12 rounded-2xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20 shadow-lg shadow-orange-500/5">
              <Truck className="h-6 w-6 text-orange-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">TPRM Hub</h1>
              <p className="text-muted-foreground">
                End-to-end Third-Party Risk Management and partner data security
              </p>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="bg-muted/50 p-1 border h-12 gap-1 overflow-x-auto no-scrollbar">
              <TabsTrigger
                value="vendors"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Truck className="h-4 w-4" />
                Vendor Inventory
              </TabsTrigger>
              <TabsTrigger
                value="partners"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Handshake className="h-4 w-4" />
                Partner Ecosystem
              </TabsTrigger>
              <TabsTrigger
                value="risk"
                className="gap-2 h-10 px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <ShieldAlert className="h-4 w-4" />
                Supply Chain Risk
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
              value="vendors"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <VendorInventory />
            </TabsContent>
            <TabsContent
              value="partners"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <PartnerEcosystem />
            </TabsContent>
            <TabsContent
              value="risk"
              className="mt-0 ring-offset-background focus-visible:outline-none"
            >
              <RiskScoring />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
