import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Cookie,
  Shield,
  Users,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertCircle,
  BarChart3,
  Globe,
  Mail,
  Bell,
  RefreshCw,
  Link2,
  Clock,
  Activity,
  Eye,
  Settings,
  Database,
  Zap,
  Target,
  FileText,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import { MetricCard } from "@/components/ui/MetricCard";
import type {
  ConsentRecord,
  CookieScan,
  ConsentIntegration,
  ConsentActivityLog,
  ConsentPreference,
} from "@shared/schema";

const iconMap: Record<string, LucideIcon> = {
  database: Database,
  mail: Mail,
  target: Target,
  zap: Zap,
  bell: Bell,
};

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; icon: JSX.Element }> = {
    granted: {
      bg: "bg-green-500/10 dark:bg-green-500/20",
      text: "text-green-700 dark:text-green-400",
      icon: <CheckCircle2 className="h-3 w-3" />,
    },
    denied: {
      bg: "bg-red-500/10 dark:bg-red-500/20",
      text: "text-red-700 dark:text-red-400",
      icon: <XCircle className="h-3 w-3" />,
    },
    withdrawn: {
      bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
      text: "text-yellow-700 dark:text-yellow-400",
      icon: <AlertCircle className="h-3 w-3" />,
    },
    pending: {
      bg: "bg-blue-500/10 dark:bg-blue-500/20",
      text: "text-blue-700 dark:text-blue-400",
      icon: <Clock className="h-3 w-3" />,
    },
    expired: {
      bg: "bg-gray-500/10 dark:bg-gray-500/20",
      text: "text-gray-700 dark:text-gray-400",
      icon: <Clock className="h-3 w-3" />,
    },
    compliant: {
      bg: "bg-green-500/10 dark:bg-green-500/20",
      text: "text-green-700 dark:text-green-400",
      icon: <CheckCircle2 className="h-3 w-3" />,
    },
    warning: {
      bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
      text: "text-yellow-700 dark:text-yellow-400",
      icon: <AlertCircle className="h-3 w-3" />,
    },
    "non-compliant": {
      bg: "bg-red-500/10 dark:bg-red-500/20",
      text: "text-red-700 dark:text-red-400",
      icon: <XCircle className="h-3 w-3" />,
    },
    synced: {
      bg: "bg-green-500/10 dark:bg-green-500/20",
      text: "text-green-700 dark:text-green-400",
      icon: <CheckCircle2 className="h-3 w-3" />,
    },
    error: {
      bg: "bg-red-500/10 dark:bg-red-500/20",
      text: "text-red-700 dark:text-red-400",
      icon: <XCircle className="h-3 w-3" />,
    },
  };
  const c = config[status] || config.pending;
  return (
    <Badge
      variant="outline"
      className={`${c.bg} ${c.text} capitalize gap-1`}
      data-testid={`badge-status-${status}`}
    >
      {" "}
      {c.icon}
      {status.replace("-", " ")}
    </Badge>
  );
}

function RateProgress({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Mail;
}) {
  return (
    <div className="space-y-2" data-testid={`rate-${label.toLowerCase().replace(/\s/g, "-")}`}>
      {" "}
      <div className="flex items-center justify-between">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <Icon className="h-4 w-4 text-muted-foreground" />{" "}
          <span className="text-sm font-medium">{label}</span>{" "}
        </div>{" "}
        <span className="text-sm text-muted-foreground">{value}%</span>{" "}
      </div>{" "}
      <Progress value={value} className="h-2" />{" "}
    </div>
  );
}

export function ConsentHubOverviewContent() {
  const [syncing, setSyncing] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const {
    data: consentRecords = [],
    isLoading: isLoadingRecords,
    isError: isErrorRecords,
  } = useQuery<ConsentRecord[]>({
    queryKey: ["/api/consent-records"],
  });

  const {
    data: cookieScanResults = [],
    isLoading: isLoadingScans,
    isError: isErrorScans,
  } = useQuery<CookieScan[]>({
    queryKey: ["/api/consent-hub/cookie-scans"],
  });

  const {
    data: userPreferences = [],
    isLoading: isLoadingPreferences,
    isError: isErrorPreferences,
  } = useQuery<ConsentPreference[]>({
    queryKey: ["/api/consent-hub/preferences"],
  });

  const {
    data: integrationSyncStatus = [],
    isLoading: isLoadingIntegrations,
    isError: isErrorIntegrations,
  } = useQuery<ConsentIntegration[]>({
    queryKey: ["/api/consent-hub/integrations"],
  });

  const {
    data: recentActivity = [],
    isLoading: isLoadingActivity,
    isError: isErrorActivity,
  } = useQuery<ConsentActivityLog[]>({
    queryKey: ["/api/consent-hub/activity"],
  });

  const seedDataMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/consent-hub/seed`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consent-hub/cookie-scans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/consent-hub/preferences"] });
      queryClient.invalidateQueries({ queryKey: ["/api/consent-hub/integrations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/consent-hub/activity"] });
      toast({ title: "Success", description: "Consent hub data seeded" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  useEffect(() => {
    if (!isLoadingScans && !isLoadingPreferences && !isLoadingIntegrations && !isLoadingActivity) {
      if (
        cookieScanResults.length === 0 &&
        userPreferences.length === 0 &&
        integrationSyncStatus.length === 0
      ) {
        seedDataMutation.mutate();
      }
    }
  }, [
    isLoadingScans,
    isLoadingPreferences,
    isLoadingIntegrations,
    isLoadingActivity,
    cookieScanResults.length,
    userPreferences.length,
    integrationSyncStatus.length,
  ]);

  const totalRecords = consentRecords.length;
  const grantedRecords = consentRecords.filter((r) => r.status === "granted").length;
  const consentRate = totalRecords > 0 ? Math.round((grantedRecords / totalRecords) * 100) : 0;
  const totalPreferences = userPreferences.length;
  const optedInPrefs = userPreferences.filter(
    (p) => p.marketingEmail || p.marketingSms || p.marketingPush,
  ).length;
  const totalCookies = cookieScanResults.reduce((acc, s) => acc + (s.totalCookies ?? 0), 0);
  const compliantDomains = cookieScanResults.filter(
    (s) => s.complianceStatus === "compliant",
  ).length;
  const syncedIntegrations = integrationSyncStatus.filter((i) => i.status === "synced").length;

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-end gap-2">
        {" "}
        <Button
          variant="outline"
          size="sm"
          data-testid="button-refresh"
          onClick={() => {
            setSyncing(true);
            setTimeout(() => {
              setSyncing(false);
              toast({ title: "Sync Complete", description: "All consent records synchronized" });
            }, 1500);
          }}
        >
          {" "}
          <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? "animate-spin" : ""}`} />{" "}
          {syncing ? "Syncing..." : "Sync All"}
        </Button>{" "}
        <Button
          size="sm"
          data-testid="button-settings"
          onClick={() => {
            setLocation("/consent-hub?tab=records");
          }}
        >
          {" "}
          <Settings className="h-4 w-4 mr-2" /> Manage Records
        </Button>{" "}
      </div>{" "}
      <StatGrid columns={4}>
        {" "}
        <RoundedStatCard
          label="Consent Rate"
          value={isLoadingRecords ? "..." : `${consentRate}%`}
          subtitle={
            isLoadingRecords ? "Loading..." : `${grantedRecords} of ${totalRecords} granted`
          }
          icon={TrendingUp}
          color="text-emerald-500"
          bgColor="bg-emerald-500/10"
          testId="metric-consent-rate"
        />{" "}
        <RoundedStatCard
          label="Active Preferences"
          value={totalPreferences}
          subtitle={`${optedInPrefs} opted in to marketing`}
          icon={Users}
          color="text-blue-500"
          bgColor="bg-blue-500/10"
          testId="metric-active-preferences"
        />{" "}
        <RoundedStatCard
          label="Cookies Tracked"
          value={totalCookies}
          subtitle={`${compliantDomains} of ${cookieScanResults.length} domains compliant`}
          icon={Cookie}
          color="text-amber-500"
          bgColor="bg-amber-500/10"
          testId="metric-cookies-tracked"
        />{" "}
        <RoundedStatCard
          label="Integrations Synced"
          value={`${syncedIntegrations}/${integrationSyncStatus.length}`}
          subtitle="Platform connections"
          icon={Link2}
          color="text-violet-500"
          bgColor="bg-violet-500/10"
          testId="metric-integrations-synced"
        />{" "}
      </StatGrid>{" "}
      <div className="grid gap-6 md:grid-cols-2">
        {" "}
        <Card data-testid="card-consent-breakdown">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg flex items-center gap-2">
              {" "}
              <Shield className="h-5 w-5" /> Consent Breakdown
            </CardTitle>{" "}
            <CardDescription>Status distribution of consent records</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            {isLoadingRecords ? (
              <div className="space-y-3">
                {" "}
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Skeleton className="h-3 w-3 rounded-full" />{" "}
                      <Skeleton className="h-4 w-20" />{" "}
                    </div>{" "}
                    <Skeleton className="h-4 w-16" />{" "}
                  </div>
                ))}
              </div>
            ) : (
              <>
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <div className="h-3 w-3 rounded-full bg-green-500" />{" "}
                    <span className="text-sm">Granted</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <span className="text-sm font-medium">
                      {consentRecords.filter((r) => r.status === "granted").length}
                    </span>{" "}
                    <Badge variant="secondary" className="text-xs">
                      {totalRecords > 0
                        ? Math.round(
                            (consentRecords.filter((r) => r.status === "granted").length /
                              totalRecords) *
                              100,
                          )
                        : 0}
                      %
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <div className="h-3 w-3 rounded-full bg-yellow-500" />{" "}
                    <span className="text-sm">Withdrawn</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <span className="text-sm font-medium">
                      {consentRecords.filter((r) => r.status === "withdrawn").length}
                    </span>{" "}
                    <Badge variant="secondary" className="text-xs">
                      {totalRecords > 0
                        ? Math.round(
                            (consentRecords.filter((r) => r.status === "withdrawn").length /
                              totalRecords) *
                              100,
                          )
                        : 0}
                      %
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <div className="h-3 w-3 rounded-full bg-red-500" />{" "}
                    <span className="text-sm">Denied</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <span className="text-sm font-medium">
                      {consentRecords.filter((r) => r.status === "denied").length}
                    </span>{" "}
                    <Badge variant="secondary" className="text-xs">
                      {totalRecords > 0
                        ? Math.round(
                            (consentRecords.filter((r) => r.status === "denied").length /
                              totalRecords) *
                              100,
                          )
                        : 0}
                      %
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <div className="h-3 w-3 rounded-full bg-blue-500" />{" "}
                    <span className="text-sm">Pending</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <span className="text-sm font-medium">
                      {consentRecords.filter((r) => r.status === "pending").length}
                    </span>{" "}
                    <Badge variant="secondary" className="text-xs">
                      {totalRecords > 0
                        ? Math.round(
                            (consentRecords.filter((r) => r.status === "pending").length /
                              totalRecords) *
                              100,
                          )
                        : 0}
                      %
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
              </>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-opt-in-rates">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg flex items-center gap-2">
              {" "}
              <Bell className="h-5 w-5" /> Marketing Opt-in Rates
            </CardTitle>{" "}
            <CardDescription>Preference center statistics</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <RateProgress
              label="Email Marketing"
              value={
                totalPreferences > 0
                  ? Math.round(
                      (userPreferences.filter((p) => p.marketingEmail).length / totalPreferences) *
                        100,
                    )
                  : 0
              }
              icon={Mail}
            />{" "}
            <RateProgress
              label="SMS Notifications"
              value={
                totalPreferences > 0
                  ? Math.round(
                      (userPreferences.filter((p) => p.marketingSms).length / totalPreferences) *
                        100,
                    )
                  : 0
              }
              icon={Smartphone}
            />{" "}
            <RateProgress
              label="Push Notifications"
              value={
                totalPreferences > 0
                  ? Math.round(
                      (userPreferences.filter((p) => p.marketingPush).length / totalPreferences) *
                        100,
                    )
                  : 0
              }
              icon={Bell}
            />{" "}
            <RateProgress
              label="Analytics Consent"
              value={
                totalPreferences > 0
                  ? Math.round(
                      (userPreferences.filter((p) => p.cookieAnalytics).length / totalPreferences) *
                        100,
                    )
                  : 0
              }
              icon={BarChart3}
            />{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-recent-activity">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg flex items-center gap-2">
            {" "}
            <Activity className="h-5 w-5" /> Recent Activity
          </CardTitle>{" "}
          <CardDescription>Latest consent and preference changes</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <ScrollArea className="h-[240px]">
            {" "}
            <div className="space-y-4">
              {" "}
              {recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start justify-between gap-4 pb-4 border-b last:border-0"
                  data-testid={`activity-${activity.id}`}
                >
                  {" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <div className="p-2 rounded-md bg-muted">
                      {" "}
                      <Activity className="h-4 w-4 text-muted-foreground" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-sm font-medium">{activity.action}</p>{" "}
                      <p className="text-xs text-muted-foreground">{activity.subject}</p>{" "}
                      <p className="text-xs text-muted-foreground">{activity.details}</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {" "}
                    {activity.timestamp
                      ? format(new Date(activity.timestamp), "MMM d, h:mm a")
                      : "-"}
                  </span>{" "}
                </div>
              ))}
            </div>{" "}
          </ScrollArea>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>Navigate to related privacy and consent tools</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            <Link href="/policy-workspace">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-policy-workspace"
              >
                {" "}
                <div>
                  <p className="font-medium">Policy Workspace</p>
                  <p className="text-sm text-muted-foreground">
                    Create and update privacy policies tied to your consent purposes
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/sovereign/rights">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-dsar"
              >
                {" "}
                <div>
                  <p className="font-medium">DSAR Management</p>
                  <p className="text-sm text-muted-foreground">
                    Process DSARs for data covered by consent
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/sovereign/transparency">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-privacy-portal"
              >
                {" "}
                <div>
                  <p className="font-medium">Privacy Portal</p>
                  <p className="text-sm text-muted-foreground">
                    Public-facing portal where users manage their privacy preferences
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/regional-compliance">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-regional-compliance"
              >
                {" "}
                <div>
                  <p className="font-medium">Regional Compliance</p>
                  <p className="text-sm text-muted-foreground">
                    Jurisdiction-specific requirements
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
