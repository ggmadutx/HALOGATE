import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Globe, ShieldAlert, FileText, CheckCircle, Clock } from "lucide-react";

// Lazy load jurisdictional sections
const EuFriaSection = lazy(() => import("./jurisdictions/EuFriaSection"));
const TexasSection = lazy(() => import("./jurisdictions/TexasSection"));
const NigeriaSection = lazy(() => import("./jurisdictions/NigeriaSection"));
const SaudiSection = lazy(() => import("./jurisdictions/SaudiSection"));
const ChinaSection = lazy(() => import("./jurisdictions/ChinaSection"));
const IndiaSection = lazy(() => import("./jurisdictions/IndiaSection"));

const TABS = ["eu", "us-texas", "nigeria", "saudi", "china", "india"] as const;
type TabId = (typeof TABS)[number];

function getInitialTab(): TabId {
  if (typeof window === "undefined") return "eu";
  const param = new URLSearchParams(window.location.search).get("tab");
  return (TABS.includes(param as TabId) ? param : "eu") as TabId;
}

export default function RegionalAssessmentHub() {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<TabId>(getInitialTab);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") !== tab) {
      params.set("tab", tab);
      setLocation(`/regulatory-assessments?${params.toString()}`, { replace: true });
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
    <div className="container mx-auto py-6 space-y-6" data-testid="hub-regional-assessments">
      <div className="flex flex-col gap-2 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <Globe className="h-6 w-6 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight">Regional Assessment Hub</h1>
        </div>
        <p className="text-muted-foreground max-w-3xl">
          Jurisdiction-specific narrative export layer for global compliance. Manage mandatory
          filings and mandatory-on-demand assessments tailored to local regulatory requirements.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-4 sm:px-6">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-orange-500" />
              Mandatory Filings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-muted-foreground mt-1">Required submission to regulators</p>
          </CardContent>
        </Card>
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              On-Demand
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">6</div>
            <p className="text-xs text-muted-foreground mt-1">Must exist and be producible</p>
          </CardContent>
        </Card>
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">84%</div>
            <p className="text-xs text-muted-foreground mt-1">Overall regional coverage</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)} className="w-full">
        <div className="px-4 sm:px-6">
          <TabsList
            className="w-full justify-start overflow-x-auto"
            data-testid="tabs-jurisdiction"
          >
            <TabsTrigger value="eu" data-testid="tab-eu">
              European Union
            </TabsTrigger>
            <TabsTrigger value="us-texas" data-testid="tab-us-texas">
              US (Texas)
            </TabsTrigger>
            <TabsTrigger value="nigeria" data-testid="tab-nigeria">
              Nigeria
            </TabsTrigger>
            <TabsTrigger value="saudi" data-testid="tab-saudi">
              Saudi Arabia
            </TabsTrigger>
            <TabsTrigger value="china" data-testid="tab-china">
              China
            </TabsTrigger>
            <TabsTrigger value="india" data-testid="tab-india">
              India
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="mt-6">
          <TabsContent
            value="eu"
            forceMount={tab === "eu" ? true : undefined}
            hidden={tab !== "eu"}
          >
            {tab === "eu" && (
              <Suspense fallback={fallback}>
                <EuFriaSection />
              </Suspense>
            )}
          </TabsContent>
          <TabsContent
            value="us-texas"
            forceMount={tab === "us-texas" ? true : undefined}
            hidden={tab !== "us-texas"}
          >
            {tab === "us-texas" && (
              <Suspense fallback={fallback}>
                <TexasSection />
              </Suspense>
            )}
          </TabsContent>
          <TabsContent
            value="nigeria"
            forceMount={tab === "nigeria" ? true : undefined}
            hidden={tab !== "nigeria"}
          >
            {tab === "nigeria" && (
              <Suspense fallback={fallback}>
                <NigeriaSection />
              </Suspense>
            )}
          </TabsContent>
          <TabsContent
            value="saudi"
            forceMount={tab === "saudi" ? true : undefined}
            hidden={tab !== "saudi"}
          >
            {tab === "saudi" && (
              <Suspense fallback={fallback}>
                <SaudiSection />
              </Suspense>
            )}
          </TabsContent>
          <TabsContent
            value="china"
            forceMount={tab === "china" ? true : undefined}
            hidden={tab !== "china"}
          >
            {tab === "china" && (
              <Suspense fallback={fallback}>
                <ChinaSection />
              </Suspense>
            )}
          </TabsContent>
          <TabsContent
            value="india"
            forceMount={tab === "india" ? true : undefined}
            hidden={tab !== "india"}
          >
            {tab === "india" && (
              <Suspense fallback={fallback}>
                <IndiaSection />
              </Suspense>
            )}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
