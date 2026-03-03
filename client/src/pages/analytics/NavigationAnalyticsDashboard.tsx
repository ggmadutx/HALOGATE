import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Download,
  RefreshCw,
  Clock,
  Mouse,
  Star,
  Target,
} from "lucide-react";
import { navigationAnalytics } from "@/lib/navigationAnalytics";

export default function NavigationAnalyticsDashboard() {
  const [metrics, setMetrics] = useState(() => navigationAnalytics.getNavigationMetrics());
  const [frequentlyUsed, setFrequentlyUsed] = useState(() =>
    navigationAnalytics.getFrequentlyUsed(10)
  );
  const [recentlyAccessed, setRecentlyAccessed] = useState(() =>
    navigationAnalytics.getRecentlyAccessed(10)
  );
  const [variant, setVariant] = useState(() => navigationAnalytics.getDomainOrderingVariant());

  const refresh = () => {
    setMetrics(navigationAnalytics.getNavigationMetrics());
    setFrequentlyUsed(navigationAnalytics.getFrequentlyUsed(10));
    setRecentlyAccessed(navigationAnalytics.getRecentlyAccessed(10));
    setVariant(navigationAnalytics.getDomainOrderingVariant());
  };

  const exportData = () => {
    const data = navigationAnalytics.exportAnalytics();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `navigation-analytics-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearData = () => {
    if (confirm("Are you sure you want to clear all analytics data?")) {
      navigationAnalytics.clearAnalytics();
      refresh();
    }
  };

  const changeVariant = (newVariant: "default" | "role-optimized" | "usage-based") => {
    navigationAnalytics.setDomainOrderingVariant(newVariant);
    setVariant(newVariant);
  };

  useEffect(() => {
    const interval = setInterval(refresh, 5000);
    return () => clearInterval(interval);
  }, []);

  // Calculate improvement vs target
  const targetClicks = 2.0;
  const clicksImprovement = metrics.averageClicksToFeature > 0
    ? ((targetClicks - metrics.averageClicksToFeature) / targetClicks) * 100
    : 0;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Navigation Analytics</h1>
          <p className="text-muted-foreground">
            Track navigation efficiency and optimize user experience
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={refresh} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={exportData} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={clearData} variant="destructive" size="sm">
            Clear Data
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Clicks to Feature
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold">{metrics.averageClicksToFeature}</div>
                <div className="flex items-center gap-1 text-xs mt-1">
                  {clicksImprovement > 0 ? (
                    <>
                      <TrendingUp className="h-3 w-3 text-green-500" />
                      <span className="text-green-500">
                        {Math.abs(clicksImprovement).toFixed(0)}% below target
                      </span>
                    </>
                  ) : (
                    <>
                      <TrendingDown className="h-3 w-3 text-red-500" />
                      <span className="text-red-500">
                        {Math.abs(clicksImprovement).toFixed(0)}% above target
                      </span>
                    </>
                  )}
                </div>
              </div>
              <Mouse className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
            <Progress
              value={Math.max(0, Math.min(100, 100 - (metrics.averageClicksToFeature / 5) * 100))}
              className="mt-3"
            />
            <p className="text-xs text-muted-foreground mt-2">Target: ≤ 2.0 clicks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Feature Accesses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold">{metrics.totalFeatureAccesses}</div>
                <p className="text-xs text-muted-foreground mt-1">This session</p>
              </div>
              <BarChart3 className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Unique Features Accessed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold">{metrics.uniqueFeaturesAccessed}</div>
                <p className="text-xs text-muted-foreground mt-1">Of 348 total features</p>
              </div>
              <Target className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
            <Progress
              value={(metrics.uniqueFeaturesAccessed / 348) * 100}
              className="mt-3"
            />
            <p className="text-xs text-muted-foreground mt-2">
              {((metrics.uniqueFeaturesAccessed / 348) * 100).toFixed(1)}% feature discovery
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Session Duration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold">
                  {Math.floor(metrics.sessionDuration / 60000)}m
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {Math.floor((metrics.sessionDuration % 60000) / 1000)}s
                </p>
              </div>
              <Clock className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="frequently-used" className="space-y-4">
        <TabsList>
          <TabsTrigger value="frequently-used">Frequently Used</TabsTrigger>
          <TabsTrigger value="recently-accessed">Recently Accessed</TabsTrigger>
          <TabsTrigger value="ab-testing">A/B Testing</TabsTrigger>
        </TabsList>

        {/* Frequently Used */}
        <TabsContent value="frequently-used">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                Most Frequently Used Features
              </CardTitle>
              <CardDescription>
                Top 10 features by access count (used for "Frequently Used" section)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {frequentlyUsed.length === 0 && (
                  <p className="text-muted-foreground text-center py-8">
                    No feature usage data yet. Start navigating to build analytics.
                  </p>
                )}
                {frequentlyUsed.map((feature, index) => (
                  <div
                    key={feature.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="w-8 h-8 flex items-center justify-center">
                        {index + 1}
                      </Badge>
                      <div>
                        <div className="font-medium">{feature.title}</div>
                        <div className="text-xs text-muted-foreground">{feature.path}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-2xl font-bold">{feature.count}</div>
                        <div className="text-xs text-muted-foreground">accesses</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recently Accessed */}
        <TabsContent value="recently-accessed">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Recently Accessed Features
              </CardTitle>
              <CardDescription>
                Last 10 features accessed (used for "Recently Accessed" section)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentlyAccessed.length === 0 && (
                  <p className="text-muted-foreground text-center py-8">
                    No recent access history. Start navigating to build history.
                  </p>
                )}
                {recentlyAccessed.map((feature, index) => (
                  <div
                    key={`${feature.id}-${feature.timestamp}`}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="w-8 h-8 flex items-center justify-center">
                        {index + 1}
                      </Badge>
                      <div>
                        <div className="font-medium">{feature.title}</div>
                        <div className="text-xs text-muted-foreground">{feature.path}</div>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(feature.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* A/B Testing */}
        <TabsContent value="ab-testing">
          <Card>
            <CardHeader>
              <CardTitle>Domain Ordering A/B Test</CardTitle>
              <CardDescription>
                Test different domain ordering strategies to optimize navigation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Current Variant</label>
                <div className="flex gap-2">
                  <Button
                    variant={variant === "default" ? "default" : "outline"}
                    onClick={() => changeVariant("default")}
                  >
                    Default
                  </Button>
                  <Button
                    variant={variant === "role-optimized" ? "default" : "outline"}
                    onClick={() => changeVariant("role-optimized")}
                  >
                    Role-Optimized
                  </Button>
                  <Button
                    variant={variant === "usage-based" ? "default" : "outline"}
                    onClick={() => changeVariant("usage-based")}
                  >
                    Usage-Based
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Default</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Phase-based ordering: Discovery → Policy → Technical → Blockchain
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Role-Optimized</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Domains ordered by relevance to user's role. Most-used domains appear first.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Usage-Based</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Domains dynamically ordered by your actual usage patterns. AI-powered adaptation.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
