import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

const CAPARegister = lazy(() => import("@/pages/audit/CAPARegister"));
const ContinualImprovement = lazy(() => import("@/pages/audit/ContinualImprovement"));

const TABS = ["tracker", "improvement"] as const;
type TabId = (typeof TABS)[number];

function getInitialTab(): TabId {
  if (typeof window === "undefined") return "tracker";
  const param = new URLSearchParams(window.location.search).get("tab");
  return (TABS.includes(param as TabId) ? param : "tracker") as TabId;
}

export default function CapaHub() {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<TabId>(getInitialTab);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") !== tab) {
      params.set("tab", tab);
      setLocation(`/capa?${params.toString()}`, { replace: true });
    }
  }, [tab, setLocation]);

  const fallback = useMemo(
    () => (
      <div className="space-y-3 p-6" data-testid="hub-capa-loading">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    ),
    [],
  );

  return (
    <div className="container mx-auto py-2" data-testid="hub-capa">
      <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)} className="w-full">
        <div className="px-4 sm:px-6">
          <TabsList data-testid="tabs-capa">
            <TabsTrigger value="tracker" data-testid="tab-capa-tracker">
              CAPA Tracker
            </TabsTrigger>
            <TabsTrigger value="improvement" data-testid="tab-continual-improvement">
              Continual Improvement
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent
          value="tracker"
          forceMount={tab === "tracker" ? true : undefined}
          hidden={tab !== "tracker"}
        >
          {tab === "tracker" && (
            <Suspense fallback={fallback}>
              <CAPARegister />
            </Suspense>
          )}
        </TabsContent>
        <TabsContent
          value="improvement"
          forceMount={tab === "improvement" ? true : undefined}
          hidden={tab !== "improvement"}
        >
          {tab === "improvement" && (
            <Suspense fallback={fallback}>
              <ContinualImprovement />
            </Suspense>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
