import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Cookie,
  Palette,
  Users,
  TrendingUp,
  Shield,
  CheckCircle2,
  BarChart3,
} from "lucide-react";

import ConsentManagement from "./ConsentManagement";
import ConsentPlatform from "./ConsentPlatform";
import ConsentPreferenceCenter from "./ConsentPreferenceCenter";

type CookieCategory = {
  id: string;
  categoryType: string;
};

type ConsentRecord = {
  id: string;
  status: string;
};

type ConsentPreference = {
  id: string;
  marketingEmail: boolean;
  marketingSms: boolean;
  marketingPush: boolean;
  thirdPartySharing: boolean;
};

export default function ConsentOrchestration() {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: categories, isLoading: categoriesLoading } = useQuery<CookieCategory[]>({
    queryKey: ["/api/cookie-categories"],
  });

  const { data: records, isLoading: recordsLoading } = useQuery<ConsentRecord[]>({
    queryKey: ["/api/consent-records"],
  });

  const { data: preferences, isLoading: preferencesLoading } = useQuery<ConsentPreference[]>({
    queryKey: ["/api/consent-preferences"],
  });

  const stats = {
    totalCategories: categories?.length || 0,
    totalRecords: records?.length || 0,
    totalPreferences: preferences?.length || 0,
    grantedRecords: records?.filter(r => r.status === "granted").length || 0,
    optedInPrefs: preferences?.filter(p => p.marketingEmail || p.marketingSms || p.marketingPush).length || 0,
    thirdPartyEnabled: preferences?.filter(p => p.thirdPartySharing).length || 0,
  };

  const consentRate = stats.totalRecords > 0 
    ? Math.round((stats.grantedRecords / stats.totalRecords) * 100) 
    : 0;

  const isLoading = categoriesLoading || recordsLoading || preferencesLoading;

  return (
    <div className="flex flex-col h-full">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between gap-4 px-6 py-4">
          <div>
            <h1 className="text-2xl font-semibold flex items-center gap-2">
              <Cookie className="h-6 w-6 text-primary" />
              Consent Orchestration
            </h1>
            <p className="text-sm text-muted-foreground">
              Unified consent management, cookie banners, and preference center
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-4" data-testid="consent-tabs">
            <TabsTrigger value="overview" data-testid="tab-overview" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="collection" data-testid="tab-collection" className="gap-2">
              <Cookie className="h-4 w-4" />
              Cookie Consent
            </TabsTrigger>
            <TabsTrigger value="platform" data-testid="tab-platform" className="gap-2">
              <Palette className="h-4 w-4" />
              Banner Config
            </TabsTrigger>
            <TabsTrigger value="preferences" data-testid="tab-preferences" className="gap-2">
              <Users className="h-4 w-4" />
              User Prefs
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {isLoading ? (
                <>
                  {[1, 2, 3, 4].map((i) => (
                    <Card key={i}>
                      <CardHeader className="pb-2">
                        <Skeleton className="h-4 w-24" />
                      </CardHeader>
                      <CardContent>
                        <Skeleton className="h-8 w-16" />
                      </CardContent>
                    </Card>
                  ))}
                </>
              ) : (
                <>
                  <Card data-testid="card-consent-rate">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Consent Rate</CardTitle>
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{consentRate}%</div>
                      <p className="text-xs text-muted-foreground">
                        {stats.grantedRecords} of {stats.totalRecords} granted
                      </p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-cookie-categories">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Cookie Categories</CardTitle>
                      <Cookie className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalCategories}</div>
                      <p className="text-xs text-muted-foreground">
                        Configured categories
                      </p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-user-preferences">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">User Preferences</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalPreferences}</div>
                      <p className="text-xs text-muted-foreground">
                        {stats.optedInPrefs} opted into marketing
                      </p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-data-sharing">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Data Sharing</CardTitle>
                      <Shield className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.thirdPartyEnabled}</div>
                      <p className="text-xs text-muted-foreground">
                        Third-party sharing enabled
                      </p>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <Card 
                className="cursor-pointer hover-elevate" 
                onClick={() => setActiveTab("collection")}
                data-testid="card-goto-collection"
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Cookie className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base">Cookie Consent</CardTitle>
                      <CardDescription>Manage cookie categories and consent records</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>GDPR & ePrivacy compliant</span>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer hover-elevate" 
                onClick={() => setActiveTab("platform")}
                data-testid="card-goto-platform"
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Palette className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base">Banner Configuration</CardTitle>
                      <CardDescription>Design and deploy consent banners</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>Customizable look and feel</span>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer hover-elevate" 
                onClick={() => setActiveTab("preferences")}
                data-testid="card-goto-preferences"
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base">User Preferences</CardTitle>
                      <CardDescription>Manage individual consent preferences</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>Marketing, cookies, sharing</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="collection">
            <ConsentManagement />
          </TabsContent>

          <TabsContent value="platform">
            <ConsentPlatform />
          </TabsContent>

          <TabsContent value="preferences">
            <ConsentPreferenceCenter />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export function ConsentOrchestrationContent() {
  return <ConsentOrchestration />;
}
