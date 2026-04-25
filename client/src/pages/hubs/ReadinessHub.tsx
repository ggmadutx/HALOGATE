import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

const ControlGapAnalysis = lazy(() => import("@/pages/audit/ControlGapAnalysis"));
const RCSAPage = lazy(() => import("@/pages/compliance/RCSAPage"));
const Benchmarks = lazy(() => import("@/pages/analytics/Benchmarks"));

const TABS = ["gap-analysis", "rcsa", "benchmarks"] as const;
type TabId = (typeof TABS)[number];

function getInitialTab(): TabId {
  if (typeof window === "undefined") return "gap-analysis";
  const param = new URLSearchParams(window.location.search).get("tab");
  return (TABS.includes(param as TabId) ? param : "gap-analysis") as TabId;
}

export default function ReadinessHub() {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<TabId>(getInitialTab);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") !== tab) {
      params.set("tab", tab);
      setLocation(`/readiness?${params.toString()}`, { replace: true });
    }
  }, [tab, setLocation]);

  const fallback = useMemo(
    () => (
      <div className="space-y-3 p-6" data-testid="hub-readiness-loading">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    ),
    [],
  );

  return (
    <div className="container mx-auto py-2" data-testid="hub-readiness">
      <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)} className="w-full">
        <div className="px-4 sm:px-6">
          <TabsList data-testid="tabs-readiness">
            <TabsTrigger value="gap-analysis" data-testid="tab-gap-analysis">
              Gap Analysis
            </TabsTrigger>
            <TabsTrigger value="rcsa" data-testid="tab-rcsa">
              RCSA
            </TabsTrigger>
            <TabsTrigger value="benchmarks" data-testid="tab-benchmarks">
              Benchmarks
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent
          value="gap-analysis"
          forceMount={tab === "gap-analysis" ? true : undefined}
          hidden={tab !== "gap-analysis"}
        >
          {tab === "gap-analysis" && (
            <Suspense fallback={fallback}>
              <ControlGapAnalysis />
            </Suspense>
          )}
        </TabsContent>
        <TabsContent
          value="rcsa"
          forceMount={tab === "rcsa" ? true : undefined}
          hidden={tab !== "rcsa"}
        >
          {tab === "rcsa" && (
            <Suspense fallback={fallback}>
              <RCSAPage />
            </Suspense>
          )}
        </TabsContent>
        <TabsContent
          value="benchmarks"
          forceMount={tab === "benchmarks" ? true : undefined}
          hidden={tab !== "benchmarks"}
        >
          {tab === "benchmarks" && (
            <Suspense fallback={fallback}>
              <Benchmarks />
            </Suspense>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
