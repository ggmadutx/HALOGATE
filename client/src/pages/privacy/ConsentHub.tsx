import { useState, Suspense } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, FileText, Users, Cookie, Link2 } from "lucide-react";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { TabLoadingFallback } from "@/components/ui/TabLoadingFallback";
import { ConsentManagementContent } from "./ConsentManagement";
import { ConsentPreferenceCenterContent } from "./ConsentPreferenceCenter";
import { ConsentPlatformContent } from "./ConsentPlatform";
import { CookieProfilingContent } from "./CookieProfiling";
import { ConsentOrchestrationContent } from "./ConsentOrchestration";
import { ConsentHubOverviewContent } from "./ConsentHubOverview";
import { useTabUrl } from "@/hooks/use-tab-url";

const VALID_TABS = ["overview", "records", "preferences", "platform", "orchestration"] as const;

export default function ConsentHub() {
  const [location] = useLocation();
  const [activeTab, handleTabChange] = useTabUrl(location, "overview", VALID_TABS);

  return (
    <div className="space-y-6" data-testid="page-consent-hub">
      {" "}
      <div data-testid="header-consent-hub">
        {" "}
        <h1 className="text-2xl font-semibold" data-testid="title-consent-hub">
          {" "}
          Consent Hub
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-consent-hub">
          Unified consent management, cookie compliance
        </p>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        {" "}
        <TabsList data-testid="tabs-consent-hub">
          {" "}
          <TabsTrigger value="overview" data-testid="tab-overview">
            {" "}
            <BarChart3 className="h-4 w-4 mr-1" /> Overview
          </TabsTrigger>{" "}
          <TabsTrigger value="records" data-testid="tab-records">
            {" "}
            <FileText className="h-4 w-4 mr-1" /> Consent Records
          </TabsTrigger>{" "}
          <TabsTrigger value="preferences" data-testid="tab-preferences">
            {" "}
            <Users className="h-4 w-4 mr-1" /> Preferences
          </TabsTrigger>{" "}
          <TabsTrigger value="platform" data-testid="tab-platform">
            {" "}
            <Cookie className="h-4 w-4 mr-1" /> Platform & Cookies
          </TabsTrigger>{" "}
          <TabsTrigger value="orchestration" data-testid="tab-orchestration">
            {" "}
            <Link2 className="h-4 w-4 mr-1" /> Orchestration
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="overview">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <ConsentHubOverviewContent />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="records">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <ConsentManagementContent />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="preferences">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <ConsentPreferenceCenterContent />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="platform">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <ConsentPlatformContent />{" "}
              <div className="mt-6">
                {" "}
                <CookieProfilingContent />{" "}
              </div>{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="orchestration">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <ConsentOrchestrationContent />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
