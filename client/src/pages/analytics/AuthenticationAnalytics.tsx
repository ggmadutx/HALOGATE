import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchWithCsrf } from "@/lib/queryClient";
import {
  AlertCircle,
  Shield,
  TrendingUp,
  Users,
  Key,
  Building2,
  Activity,
  Download,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";

interface AuthStats {
  totalLogins: number;
  successfulLogins: number;
  failedLogins: number;
  successRate: number;
  ssoLogins: number;
  passwordLogins: number;
  socialLogins: number;
  magicLinkLogins: number;
  uniqueUsers: number;
  newUsers: number;
}

interface SsoAdoptionMetrics {
  totalUsers: number;
  ssoEnabledUsers: number;
  ssoAdoptionRate: number;
  ssoLoginPercentage: number;
}

interface SecurityAlert {
  id: string;
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  message: string;
  timestamp: string;
  userId?: string;
  email?: string;
}

interface AuthEvent {
  id: string;
  type: string;
  email: string;
  success: boolean;
  authMethod: string;
  ipAddress?: string;
  timestamp: string;
}

export default function AuthenticationAnalytics() {
  const [timeRange, setTimeRange] = useState("7d");
  const [stats, setStats] = useState<AuthStats | null>(null);
  const [ssoMetrics, setSsoMetrics] = useState<SsoAdoptionMetrics | null>(null);
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>([]);
  const [recentEvents, setRecentEvents] = useState<AuthEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    setLoading(true);
    setError("");

    try {
      // Fetch authentication statistics
      const statsResponse = await fetch(`/api/admin/auth/stats?timeRange=${timeRange}`, {
        credentials: "include",
      });

      if (!statsResponse.ok) {
        throw new Error("Failed to fetch statistics");
      }

      const statsData = await statsResponse.json();
      setStats(statsData);

      // Fetch SSO adoption metrics
      const ssoResponse = await fetch(`/api/admin/auth/sso-adoption`, {
        credentials: "include",
      });

      if (ssoResponse.ok) {
        const ssoData = await ssoResponse.json();
        setSsoMetrics(ssoData);
      }

      // Fetch security alerts
      const alertsResponse = await fetch(`/api/admin/auth/security-alerts?limit=10`, {
        credentials: "include",
      });

      if (alertsResponse.ok) {
        const alertsData = await alertsResponse.json();
        setSecurityAlerts(alertsData);
      }

      // Fetch recent events
      const eventsResponse = await fetch(`/api/admin/auth/events?limit=20`, {
        credentials: "include",
      });

      if (eventsResponse.ok) {
        const eventsData = await eventsResponse.json();
        setRecentEvents(eventsData);
      }

      setLoading(false);
    } catch (err: any) {
      console.error("Failed to fetch analytics:", err);
      setError(err.message || "Failed to load analytics");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const generateAuditReport = async () => {
    try {
      const response = await fetchWithCsrf("/api/admin/auth/audit-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          endDate: new Date(),
          includeSuccessful: true,
          includeFailed: true,
          includeSSO: true,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate report");
      }

      const report = await response.json();
      // Download as JSON
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `auth-audit-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
    } catch (err) {
      console.error("Failed to generate report:", err);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "destructive";
      case "high":
        return "destructive";
      case "medium":
        return "default";
      case "low":
        return "secondary";
      default:
        return "default";
    }
  };

  if (loading && !stats) {
    return (
      <div className="p-8 space-y-8">
        {" "}
        <div>
          {" "}
          <Skeleton className="h-8 w-64 mb-2" /> <Skeleton className="h-4 w-96" />{" "}
        </div>{" "}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {" "}
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                {" "}
                <Skeleton className="h-4 w-24" /> <Skeleton className="h-4 w-4" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Skeleton className="h-8 w-16 mb-2" /> <Skeleton className="h-3 w-32" />{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>{" "}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        {" "}
        <Card className="border-destructive">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2 text-destructive">
              {" "}
              <AlertCircle className="h-5 w-5" /> Error Loading Analytics
            </CardTitle>{" "}
            <CardDescription>{error}</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <Button onClick={fetchAnalytics}>
              {" "}
              <RefreshCw className="mr-2 h-4 w-4" /> Retry
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      {" "}
      {/* Header */}
      <div className="flex items-center justify-between">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold">Authentication Analytics</h1>{" "}
          <p className="text-muted-foreground">Monitor and analyze authentication activity</p>{" "}
        </div>{" "}
        <div className="flex items-center gap-4">
          {" "}
          <Select value={timeRange} onValueChange={setTimeRange}>
            {" "}
            <SelectTrigger className="w-[180px]">
              {" "}
              <SelectValue placeholder="Select time range" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="24h">Last 24 hours</SelectItem>{" "}
              <SelectItem value="7d">Last 7 days</SelectItem>{" "}
              <SelectItem value="30d">Last 30 days</SelectItem>{" "}
              <SelectItem value="90d">Last 90 days</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
          <Button onClick={fetchAnalytics} variant="outline">
            {" "}
            <RefreshCw className="mr-2 h-4 w-4" /> Refresh
          </Button>{" "}
          <Button onClick={generateAuditReport}>
            {" "}
            <Download className="mr-2 h-4 w-4" /> Export Report
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      {/* Key Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Logins</CardTitle>{" "}
            <Activity className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {stats?.totalLogins.toLocaleString() || 0}
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {" "}
              Success rate: {stats?.successRate.toFixed(1)}%
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Unique Users</CardTitle>{" "}
            <Users className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {stats?.uniqueUsers.toLocaleString() || 0}
            </div>{" "}
            <p className="text-xs text-muted-foreground"> +{stats?.newUsers || 0} new users</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">SSO Adoption</CardTitle>{" "}
            <Building2 className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {" "}
              {ssoMetrics?.ssoAdoptionRate.toFixed(1) || 0}%
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {" "}
              {ssoMetrics?.ssoEnabledUsers || 0} SSO users
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Failed Logins</CardTitle>{" "}
            <AlertCircle className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {stats?.failedLogins.toLocaleString() || 0}
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {" "}
              {(((stats?.failedLogins || 0) / (stats?.totalLogins || 1)) * 100).toFixed(1)}% failure
              rate
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="overview">Overview</TabsTrigger>{" "}
          <TabsTrigger value="methods">Auth Methods</TabsTrigger>{" "}
          <TabsTrigger value="security">Security Alerts</TabsTrigger>{" "}
          <TabsTrigger value="events">Recent Events</TabsTrigger>{" "}
        </TabsList>{" "}
        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          {" "}
          <div className="grid gap-4 md:grid-cols-2">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle>Login Success Rate</CardTitle>{" "}
                <CardDescription>Successful vs failed login attempts</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
                    <span className="text-sm">Successful</span>{" "}
                  </div>{" "}
                  <span className="font-semibold">
                    {stats?.successfulLogins.toLocaleString() || 0}
                  </span>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500" />{" "}
                    <span className="text-sm">Failed</span>{" "}
                  </div>{" "}
                  <span className="font-semibold">
                    {stats?.failedLogins.toLocaleString() || 0}
                  </span>{" "}
                </div>{" "}
                <div className="pt-4 border-t">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />{" "}
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      {stats?.successRate.toFixed(1)}% success rate
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle>SSO Adoption Metrics</CardTitle>{" "}
                <CardDescription>Enterprise SSO usage statistics</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm">Total Users</span>{" "}
                  <span className="font-semibold">
                    {ssoMetrics?.totalUsers.toLocaleString() || 0}
                  </span>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm">SSO Enabled</span>{" "}
                  <span className="font-semibold">
                    {ssoMetrics?.ssoEnabledUsers.toLocaleString() || 0}
                  </span>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm">SSO Logins</span>{" "}
                  <span className="font-semibold">
                    {stats?.ssoLogins.toLocaleString() || 0}
                  </span>{" "}
                </div>{" "}
                <div className="pt-4 border-t">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Building2 className="h-4 w-4 text-muted-foreground" />{" "}
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      {ssoMetrics?.ssoLoginPercentage.toFixed(1)}% of logins via SSO
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </TabsContent>{" "}
        {/* Auth Methods Tab */}
        <TabsContent value="methods" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Authentication Methods</CardTitle>{" "}
              <CardDescription>Distribution of login methods used</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-4">
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Key className="h-4 w-4 text-muted-foreground" />{" "}
                    <span>Password-based Login</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Badge variant="secondary">
                      {stats?.passwordLogins.toLocaleString() || 0}
                    </Badge>{" "}
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      {(((stats?.passwordLogins || 0) / (stats?.totalLogins || 1)) * 100).toFixed(
                        1,
                      )}
                      %
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Building2 className="h-4 w-4 text-muted-foreground" />{" "}
                    <span>Enterprise SSO</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Badge variant="secondary">{stats?.ssoLogins.toLocaleString() || 0}</Badge>{" "}
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      {(((stats?.ssoLogins || 0) / (stats?.totalLogins || 1)) * 100).toFixed(1)}%
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Users className="h-4 w-4 text-muted-foreground" />{" "}
                    <span>Social Login</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Badge variant="secondary">
                      {stats?.socialLogins.toLocaleString() || 0}
                    </Badge>{" "}
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      {(((stats?.socialLogins || 0) / (stats?.totalLogins || 1)) * 100).toFixed(1)}%
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Shield className="h-4 w-4 text-muted-foreground" />{" "}
                    <span>Magic Link</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Badge variant="secondary">
                      {stats?.magicLinkLogins.toLocaleString() || 0}
                    </Badge>{" "}
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      {(((stats?.magicLinkLogins || 0) / (stats?.totalLogins || 1)) * 100).toFixed(
                        1,
                      )}
                      %
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {/* Security Alerts Tab */}
        <TabsContent value="security" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Security Alerts</CardTitle>{" "}
              <CardDescription>Recent security events and potential threats</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {securityAlerts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {" "}
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-green-500" />{" "}
                  <p>No security alerts in the selected time range</p>{" "}
                </div>
              ) : (
                <div className="space-y-4">
                  {" "}
                  {securityAlerts.map((alert) => (
                    <div key={alert.id} className="flex items-start gap-4 p-4 rounded-lg border">
                      {" "}
                      <AlertCircle className="h-5 w-5 mt-0.5 text-destructive" />{" "}
                      <div className="flex-1 space-y-1">
                        {" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <p className="font-medium">{alert.message}</p>{" "}
                          <Badge variant={getSeverityColor(alert.severity) as any}>
                            {" "}
                            {alert.severity}
                          </Badge>{" "}
                        </div>{" "}
                        {alert.email && (
                          <p className="text-sm text-muted-foreground">User: {alert.email}</p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {" "}
                          {new Date(alert.timestamp).toLocaleString()}
                        </p>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {/* Recent Events Tab */}
        <TabsContent value="events" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Recent Authentication Events</CardTitle>{" "}
              <CardDescription>Last 20 authentication attempts</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-2">
                {" "}
                {recentEvents.map((event) => (
                  <div key={event.id} className="flex items-center gap-4 p-3 rounded-lg border">
                    {" "}
                    {event.success ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <div className="flex-1">
                      {" "}
                      <div className="flex items-center justify-between">
                        {" "}
                        <span className="font-medium">{event.email}</span>{" "}
                        <Badge variant="outline">{event.authMethod}</Badge>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        {" "}
                        <span>{event.type}</span>{" "}
                        {event.ipAddress && <span>IP: {event.ipAddress}</span>}
                        <span className="flex items-center gap-1">
                          {" "}
                          <Clock className="h-3 w-3" /> {new Date(event.timestamp).toLocaleString()}
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
