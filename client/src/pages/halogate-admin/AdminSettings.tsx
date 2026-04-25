import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  ArrowLeft,
  Settings,
  Shield,
  Bell,
  Gauge,
  Server,
  AlertTriangle,
  RefreshCw,
  Save,
  Zap,
  Clock,
  Database,
  Mail,
  Wrench,
  Lock,
  Globe,
  Activity,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";

interface PlatformSettings {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  apiRateLimit: number;
  sessionTimeout: number;
  maxConcurrentUsers: number;
  debugMode: boolean;
  logLevel: "error" | "warn" | "info" | "debug";
  backupFrequency: "hourly" | "daily" | "weekly";
  dataRetentionDays: number;
}

interface NotificationSettings {
  systemAlertEmail: string;
  alertThreshold: "low" | "medium" | "high" | "critical";
  slackWebhookEnabled: boolean;
  slackWebhookUrl: string;
  emailDigestEnabled: boolean;
  emailDigestFrequency: "daily" | "weekly";
}

interface SystemPreferences {
  defaultTimezone: string;
  dateFormat: string;
  enableAnalytics: boolean;
  enableAuditLogging: boolean;
  autoBackup: boolean;
  twoFactorRequired: boolean;
}

export default function AdminSettings() {
  const { toast } = useToast();

  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>({
    maintenanceMode: false,
    maintenanceMessage:
      "The platform is currently undergoing scheduled maintenance. Please check back soon.",
    apiRateLimit: 1000,
    sessionTimeout: 30,
    maxConcurrentUsers: 500,
    debugMode: false,
    logLevel: "info",
    backupFrequency: "daily",
    dataRetentionDays: 90,
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    systemAlertEmail: "support@halogate.io",
    alertThreshold: "medium",
    slackWebhookEnabled: false,
    slackWebhookUrl: "",
    emailDigestEnabled: true,
    emailDigestFrequency: "daily",
  });

  const [systemPreferences, setSystemPreferences] = useState<SystemPreferences>({
    defaultTimezone: "UTC",
    dateFormat: "MM/DD/YYYY",
    enableAnalytics: true,
    enableAuditLogging: true,
    autoBackup: true,
    twoFactorRequired: false,
  });

  const [hasChanges, setHasChanges] = useState(false);

  const {
    data: currentSettings,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["/api/admin/platform-settings"],
    staleTime: 5 * 60 * 1000,
    select: (data: any) => data,
  });

  // Sync loaded settings into local state
  useState(() => {
    if (currentSettings?.platform)
      setPlatformSettings((s) => ({ ...s, ...currentSettings.platform }));
    if (currentSettings?.notifications)
      setNotificationSettings((s) => ({ ...s, ...currentSettings.notifications }));
    if (currentSettings?.preferences)
      setSystemPreferences((s) => ({ ...s, ...currentSettings.preferences }));
  });

  const savePlatformMutation = useMutation({
    mutationFn: async (settings: PlatformSettings) => {
      return apiRequest("PATCH", "/api/admin/platform-settings", { platform: settings });
    },
    onSuccess: () => {
      setHasChanges(false);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/platform-settings"] });
      toast({ title: "Settings saved", description: "Platform settings updated successfully." });
    },
    onError: () => {
      toast({
        title: "Save failed",
        description: "Could not save platform settings.",
        variant: "destructive",
      });
    },
  });

  const saveNotificationMutation = useMutation({
    mutationFn: async (settings: NotificationSettings) => {
      return apiRequest("PATCH", "/api/admin/platform-settings", { notifications: settings });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/platform-settings"] });
      toast({
        title: "Notification settings saved",
        description: "Your notification preferences updated.",
      });
    },
    onError: () => {
      toast({
        title: "Save failed",
        description: "Could not save notification settings.",
        variant: "destructive",
      });
    },
  });

  const savePreferencesMutation = useMutation({
    mutationFn: async (prefs: SystemPreferences) => {
      return apiRequest("PATCH", "/api/admin/platform-settings", { preferences: prefs });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/platform-settings"] });
      toast({ title: "Preferences saved", description: "System preferences updated." });
    },
    onError: () => {
      toast({
        title: "Save failed",
        description: "Could not save system preferences.",
        variant: "destructive",
      });
    },
  });

  const handlePlatformChange = <K extends keyof PlatformSettings>(
    key: K,
    value: PlatformSettings[K],
  ) => {
    setPlatformSettings((prev) => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleNotificationChange = <K extends keyof NotificationSettings>(
    key: K,
    value: NotificationSettings[K],
  ) => {
    setNotificationSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handlePreferenceChange = <K extends keyof SystemPreferences>(
    key: K,
    value: SystemPreferences[K],
  ) => {
    setSystemPreferences((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveAll = () => {
    savePlatformMutation.mutate(platformSettings);
    saveNotificationMutation.mutate(notificationSettings);
    savePreferencesMutation.mutate(systemPreferences);
  };

  return (
    <div className="space-y-6" data-testid="admin-settings-page">
      {" "}
      <div className="flex items-center gap-4">
        {" "}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Back to admin"
          asChild
          data-testid="button-back-to-admin"
        >
          <Link href="/halogate-admin">
            {" "}
            <ArrowLeft className="h-4 w-4" />{" "}
          </Link>
        </Button>{" "}
        <Breadcrumb>
          {" "}
          <BreadcrumbList>
            {" "}
            <BreadcrumbItem>
              {" "}
              <BreadcrumbLink asChild>
                <Link href="/halogate-admin">Admin Portal</Link>
              </BreadcrumbLink>{" "}
            </BreadcrumbItem>{" "}
            <BreadcrumbSeparator />{" "}
            <BreadcrumbItem>
              {" "}
              <BreadcrumbPage>Settings</BreadcrumbPage>{" "}
            </BreadcrumbItem>{" "}
          </BreadcrumbList>{" "}
        </Breadcrumb>{" "}
      </div>{" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Platform Settings
          </h1>{" "}
          <p className="text-muted-foreground">
            Configure system-wide settings and preferences
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-settings">
            {" "}
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </Button>{" "}
          <Button
            onClick={handleSaveAll}
            disabled={savePlatformMutation.isPending}
            data-testid="button-save-settings"
          >
            {" "}
            <Save className="h-4 w-4 mr-2" />{" "}
            {savePlatformMutation.isPending ? "Saving..." : "Save All Changes"}
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid gap-6 lg:grid-cols-2">
        {" "}
        <Card data-testid="card-platform-settings">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle>Platform Settings</CardTitle>{" "}
            <CardDescription>Core platform configuration and limits</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-6">
            {" "}
            <div className="flex items-center justify-between p-4 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <AlertTriangle className="h-5 w-5 text-amber-600" />{" "}
                <div>
                  {" "}
                  <Label className="text-sm font-medium">Maintenance Mode</Label>{" "}
                  <p className="text-xs text-muted-foreground">
                    Temporarily disable platform access
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Switch
                    checked={platformSettings.maintenanceMode}
                    data-testid="switch-maintenance-mode"
                  />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  {" "}
                  <AlertDialogHeader>
                    {" "}
                    <AlertDialogTitle>
                      {" "}
                      {platformSettings.maintenanceMode
                        ? "Disable Maintenance Mode?"
                        : "Enable Maintenance Mode?"}
                    </AlertDialogTitle>{" "}
                    <AlertDialogDescription>
                      {" "}
                      {platformSettings.maintenanceMode
                        ? "This will restore access to all users."
                        : "This will prevent all users from accessing the platform. Only administrators will have access."}
                    </AlertDialogDescription>{" "}
                  </AlertDialogHeader>{" "}
                  <AlertDialogFooter>
                    {" "}
                    <AlertDialogCancel>Cancel</AlertDialogCancel>{" "}
                    <AlertDialogAction
                      onClick={() =>
                        handlePlatformChange("maintenanceMode", !platformSettings.maintenanceMode)
                      }
                    >
                      {" "}
                      {platformSettings.maintenanceMode ? "Disable" : "Enable"}
                    </AlertDialogAction>{" "}
                  </AlertDialogFooter>{" "}
                </AlertDialogContent>{" "}
              </AlertDialog>{" "}
            </div>{" "}
            <Separator />{" "}
            <div className="space-y-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <Label className="text-sm font-medium">API Rate Limit</Label>{" "}
                  <span className="text-sm text-muted-foreground">
                    {platformSettings.apiRateLimit} req/min
                  </span>{" "}
                </div>{" "}
                <Slider
                  value={[platformSettings.apiRateLimit]}
                  onValueChange={(v) => handlePlatformChange("apiRateLimit", v[0])}
                  min={100}
                  max={5000}
                  step={100}
                  data-testid="slider-api-rate-limit"
                />{" "}
                <p className="text-xs text-muted-foreground">
                  Maximum API requests per minute per user
                </p>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <Label className="text-sm font-medium">Session Timeout</Label>{" "}
                  <span className="text-sm text-muted-foreground">
                    {platformSettings.sessionTimeout} min
                  </span>{" "}
                </div>{" "}
                <Slider
                  value={[platformSettings.sessionTimeout]}
                  onValueChange={(v) => handlePlatformChange("sessionTimeout", v[0])}
                  min={5}
                  max={120}
                  step={5}
                  data-testid="slider-session-timeout"
                />{" "}
                <p className="text-xs text-muted-foreground">
                  Idle session timeout in minutes
                </p>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <Label className="text-sm font-medium">Max Concurrent Users</Label>{" "}
                  <span className="text-sm text-muted-foreground">
                    {platformSettings.maxConcurrentUsers}
                  </span>{" "}
                </div>{" "}
                <Slider
                  value={[platformSettings.maxConcurrentUsers]}
                  onValueChange={(v) => handlePlatformChange("maxConcurrentUsers", v[0])}
                  min={50}
                  max={2000}
                  step={50}
                  data-testid="slider-max-users"
                />{" "}
              </div>{" "}
            </div>{" "}
            <Separator />{" "}
            <div className="space-y-4">
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <div>
                  {" "}
                  <Label className="text-sm font-medium">Debug Mode</Label>{" "}
                  <p className="text-xs text-muted-foreground">
                    Enable detailed logging for troubleshooting
                  </p>{" "}
                </div>{" "}
                <Switch
                  checked={platformSettings.debugMode}
                  onCheckedChange={(v) => handlePlatformChange("debugMode", v)}
                  data-testid="switch-debug-mode"
                />{" "}
              </div>{" "}
              <div className="flex items-center justify-between">
                {" "}
                <Label className="text-sm font-medium">Log Level</Label>{" "}
                <Select
                  value={platformSettings.logLevel}
                  onValueChange={(v: "error" | "warn" | "info" | "debug") =>
                    handlePlatformChange("logLevel", v)
                  }
                >
                  {" "}
                  <SelectTrigger className="w-32" data-testid="select-log-level">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="error">Error</SelectItem>{" "}
                    <SelectItem value="warn">Warning</SelectItem>{" "}
                    <SelectItem value="info">Info</SelectItem>{" "}
                    <SelectItem value="debug">Debug</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-notification-settings">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle>Notification Settings</CardTitle>{" "}
            <CardDescription>Configure system alerts and notifications</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-6">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label className="text-sm font-medium">System Alert Email</Label>{" "}
              <Input
                type="email"
                value={notificationSettings.systemAlertEmail}
                onChange={(e) => handleNotificationChange("systemAlertEmail", e.target.value)}
                placeholder="admin@example.com"
                data-testid="input-alert-email"
              />{" "}
              <p className="text-xs text-muted-foreground">
                Primary email for system-wide alerts
              </p>{" "}
            </div>{" "}
            <div className="flex items-center justify-between">
              {" "}
              <Label className="text-sm font-medium">Alert Threshold</Label>{" "}
              <Select
                value={notificationSettings.alertThreshold}
                onValueChange={(v: "low" | "medium" | "high" | "critical") =>
                  handleNotificationChange("alertThreshold", v)
                }
              >
                {" "}
                <SelectTrigger className="w-32" data-testid="select-alert-threshold">
                  {" "}
                  <SelectValue />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="low">Low</SelectItem>{" "}
                  <SelectItem value="medium">Medium</SelectItem>{" "}
                  <SelectItem value="high">High</SelectItem>{" "}
                  <SelectItem value="critical">Critical Only</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <Separator />{" "}
            <div className="space-y-4">
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <div>
                  {" "}
                  <Label className="text-sm font-medium">Slack Integration</Label>{" "}
                  <p className="text-xs text-muted-foreground">Send alerts to Slack channel</p>{" "}
                </div>{" "}
                <Switch
                  checked={notificationSettings.slackWebhookEnabled}
                  onCheckedChange={(v) => handleNotificationChange("slackWebhookEnabled", v)}
                  data-testid="switch-slack-enabled"
                />{" "}
              </div>{" "}
              {notificationSettings.slackWebhookEnabled && (
                <div className="space-y-2">
                  {" "}
                  <Label className="text-sm font-medium">Slack Webhook URL</Label>{" "}
                  <Input
                    type="url"
                    value={notificationSettings.slackWebhookUrl}
                    onChange={(e) => handleNotificationChange("slackWebhookUrl", e.target.value)}
                    placeholder="https://hooks.slack.com/services/..."
                    data-testid="input-slack-webhook"
                  />{" "}
                </div>
              )}
            </div>{" "}
            <Separator />{" "}
            <div className="space-y-4">
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <div>
                  {" "}
                  <Label className="text-sm font-medium">Email Digest</Label>{" "}
                  <p className="text-xs text-muted-foreground">Send periodic summary emails</p>{" "}
                </div>{" "}
                <Switch
                  checked={notificationSettings.emailDigestEnabled}
                  onCheckedChange={(v) => handleNotificationChange("emailDigestEnabled", v)}
                  data-testid="switch-email-digest"
                />{" "}
              </div>{" "}
              {notificationSettings.emailDigestEnabled && (
                <div className="flex items-center justify-between">
                  {" "}
                  <Label className="text-sm font-medium">Digest Frequency</Label>{" "}
                  <Select
                    value={notificationSettings.emailDigestFrequency}
                    onValueChange={(v: "daily" | "weekly") =>
                      handleNotificationChange("emailDigestFrequency", v)
                    }
                  >
                    {" "}
                    <SelectTrigger className="w-32" data-testid="select-digest-frequency">
                      {" "}
                      <SelectValue />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="daily">Daily</SelectItem>{" "}
                      <SelectItem value="weekly">Weekly</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>
              )}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="lg:col-span-2" data-testid="card-system-preferences">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle>System Preferences</CardTitle>{" "}
            <CardDescription>
              Global system configuration and security settings
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {" "}
              <div className="space-y-2">
                {" "}
                <Label className="text-sm font-medium">Default Timezone</Label>{" "}
                <Select
                  value={systemPreferences.defaultTimezone}
                  onValueChange={(v) => handlePreferenceChange("defaultTimezone", v)}
                >
                  {" "}
                  <SelectTrigger data-testid="select-timezone">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="UTC">UTC</SelectItem>{" "}
                    <SelectItem value="America/New_York">Eastern (US)</SelectItem>{" "}
                    <SelectItem value="America/Los_Angeles">Pacific (US)</SelectItem>{" "}
                    <SelectItem value="Europe/London">London</SelectItem>{" "}
                    <SelectItem value="Europe/Paris">Paris</SelectItem>{" "}
                    <SelectItem value="Asia/Tokyo">Tokyo</SelectItem>{" "}
                    <SelectItem value="Asia/Singapore">Singapore</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label className="text-sm font-medium">Date Format</Label>{" "}
                <Select
                  value={systemPreferences.dateFormat}
                  onValueChange={(v) => handlePreferenceChange("dateFormat", v)}
                >
                  {" "}
                  <SelectTrigger data-testid="select-date-format">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>{" "}
                    <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>{" "}
                    <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label className="text-sm font-medium">Backup Frequency</Label>{" "}
                <Select
                  value={platformSettings.backupFrequency}
                  onValueChange={(v: "hourly" | "daily" | "weekly") =>
                    handlePlatformChange("backupFrequency", v)
                  }
                >
                  {" "}
                  <SelectTrigger data-testid="select-backup-frequency">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="hourly">Hourly</SelectItem>{" "}
                    <SelectItem value="daily">Daily</SelectItem>{" "}
                    <SelectItem value="weekly">Weekly</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <div className="flex items-center justify-between p-4 rounded-lg border">
                {" "}
                <div className="space-y-0.5">
                  {" "}
                  <Label className="text-sm font-medium flex items-center gap-2">
                    {" "}
                    <Activity className="h-4 w-4 text-muted-foreground" /> Analytics
                  </Label>{" "}
                  <p className="text-xs text-muted-foreground">Platform usage analytics</p>{" "}
                </div>{" "}
                <Switch
                  checked={systemPreferences.enableAnalytics}
                  onCheckedChange={(v) => handlePreferenceChange("enableAnalytics", v)}
                  data-testid="switch-analytics"
                />{" "}
              </div>{" "}
              <div className="flex items-center justify-between p-4 rounded-lg border">
                {" "}
                <div className="space-y-0.5">
                  {" "}
                  <Label className="text-sm font-medium flex items-center gap-2">
                    {" "}
                    <Database className="h-4 w-4 text-muted-foreground" /> Audit Logging
                  </Label>{" "}
                  <p className="text-xs text-muted-foreground">Track all user actions</p>{" "}
                </div>{" "}
                <Switch
                  checked={systemPreferences.enableAuditLogging}
                  onCheckedChange={(v) => handlePreferenceChange("enableAuditLogging", v)}
                  data-testid="switch-audit-logging"
                />{" "}
              </div>{" "}
              <div className="flex items-center justify-between p-4 rounded-lg border">
                {" "}
                <div className="space-y-0.5">
                  {" "}
                  <Label className="text-sm font-medium flex items-center gap-2">
                    {" "}
                    <Lock className="h-4 w-4 text-muted-foreground" /> Require 2FA
                  </Label>{" "}
                  <p className="text-xs text-muted-foreground">Enforce two-factor auth</p>{" "}
                </div>{" "}
                <Switch
                  checked={systemPreferences.twoFactorRequired}
                  onCheckedChange={(v) => handlePreferenceChange("twoFactorRequired", v)}
                  data-testid="switch-2fa-required"
                />{" "}
              </div>{" "}
            </div>{" "}
            <Separator className="my-6" />{" "}
            <div className="flex items-center justify-between p-4 rounded-lg border">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <Database className="h-5 w-5 text-amber-500" />{" "}
                <div>
                  {" "}
                  <Label className="text-sm font-medium">Data Retention Period</Label>{" "}
                  <p className="text-xs text-muted-foreground">
                    How long to retain audit logs and system data
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-center gap-2">
                {" "}
                <Input
                  type="number"
                  className="w-20"
                  value={platformSettings.dataRetentionDays}
                  onChange={(e) =>
                    handlePlatformChange("dataRetentionDays", parseInt(e.target.value) || 90)
                  }
                  min={30}
                  max={365}
                  data-testid="input-retention-days"
                />{" "}
                <span className="text-sm text-muted-foreground">days</span>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}
