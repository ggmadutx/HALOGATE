import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

const UsComplianceHub = lazy(() => import("@/pages/compliance/UsComplianceHub"));
const HealthcareGovernance = lazy(() => import("@/pages/healthcare/HealthcareGovernance"));

const TABS = ["us", "hipaa"] as const;
type TabId = (typeof TABS)[number];

function getInitialTab(): TabId {
  if (typeof window === "undefined") return "us";
  const param = new URLSearchParams(window.location.search).get("tab");
  return (TABS.includes(param as TabId) ? param : "us") as TabId;
}

export default function RegionalProgramsHub() {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<TabId>(getInitialTab);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") !== tab) {
      params.set("tab", tab);
      setLocation(`/regional-programs?${params.toString()}`, { replace: true });
    }
  }, [tab, setLocation]);

  const fallback = useMemo(
    () => (
      <div className="space-y-3 p-6" data-testid="hub-regional-loading">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    ),
    [],
  );

  return (
    <div className="container mx-auto py-2" data-testid="hub-regional-programs">
      <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)} className="w-full">
        <div className="px-4 sm:px-6">
          <TabsList data-testid="tabs-regional">
            <TabsTrigger value="us" data-testid="tab-us-compliance">
              US Compliance
            </TabsTrigger>
            <TabsTrigger value="hipaa" data-testid="tab-hipaa">
              Healthcare (HIPAA)
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="us" forceMount={tab === "us" ? true : undefined} hidden={tab !== "us"}>
          {tab === "us" && (
            <Suspense fallback={fallback}>
              <UsComplianceHub />
            </Suspense>
          )}
        </TabsContent>
        <TabsContent
          value="hipaa"
          forceMount={tab === "hipaa" ? true : undefined}
          hidden={tab !== "hipaa"}
        >
          {tab === "hipaa" && (
            <Suspense fallback={fallback}>
              <HealthcareGovernance />
            </Suspense>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
