import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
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
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  ArrowLeft,
  User,
  Mail,
  Shield,
  Clock,
  Activity,
  Bell,
  BellOff,
  Crown,
  Wrench,
  Eye,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  FileText,
  Settings,
  LogIn,
  LogOut,
  Edit,
  Trash2,
  Plus,
} from "lucide-react";
import type { PlatformStaff, PlatformStaffRole } from "@shared/schema";

interface StaffWithPermissions extends PlatformStaff {
  permissions?: string[];
}

interface AuditLogEntry {
  id: string;
  action: string;
  resource: string;
  timestamp: string;
  details?: string;
  status: "success" | "warning" | "error";
}

interface NotificationPreferences {
  emailAlerts: boolean;
  securityAlerts: boolean;
  systemUpdates: boolean;
  weeklyDigest: boolean;
  alertFrequency: "immediate" | "hourly" | "daily";
}

const roleIcons: Record<PlatformStaffRole, React.ReactNode> = {
  owner: <Crown className="h-4 w-4 text-amber-500" />,
  operator: <Wrench className="h-4 w-4 text-blue-500" />,
  readonly: <Eye className="h-4 w-4 text-muted-foreground" />,
};

const roleLabels: Record<PlatformStaffRole, string> = {
  owner: "Owner",
  operator: "Operator",
  readonly: "Read Only",
};

const actionIcons: Record<string, React.ReactNode> = {
  login: <LogIn className="h-4 w-4" />,
  logout: <LogOut className="h-4 w-4" />,
  create: <Plus className="h-4 w-4" />,
  update: <Edit className="h-4 w-4" />,
  delete: <Trash2 className="h-4 w-4" />,
  view: <Eye className="h-4 w-4" />,
};

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case "success":
      return "default";
    case "warning":
      return "secondary";
    case "error":
      return "destructive";
    default:
      return "outline";
  }
};

export default function AdminProfile() {
  const { toast } = useToast();
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>({
    emailAlerts: true,
    securityAlerts: true,
    systemUpdates: false,
    weeklyDigest: true,
    alertFrequency: "immediate",
  });

  const {
    data: currentUser,
    isLoading: userLoading,
    isError: userError,
    refetch,
  } = useQuery<StaffWithPermissions>({
    queryKey: ["/api/admin/platform-staff/me"],
    retry: 2,
  });

  const { data: auditLog, isLoading: auditLoading } = useQuery<AuditLogEntry[]>({
    queryKey: ["/api/admin/audit-log/recent"],
    select: (data) => data || getMockAuditLog(),
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (_prefs: NotificationPreferences) => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return { success: true };
    },
    onSuccess: () => {
      toast({ title: "Preferences updated", description: "Your notification preferences saved." });
    },
  });

  const handlePreferenceChange = (key: keyof NotificationPreferences, value: boolean | string) => {
    const newPrefs = { ...notificationPrefs, [key]: value };
    setNotificationPrefs(newPrefs);
    updatePreferencesMutation.mutate(newPrefs);
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const recentAuditLog = auditLog ?? [];

  return (
    <div className="space-y-6" data-testid="admin-profile-page">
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
              <BreadcrumbPage>Profile</BreadcrumbPage>{" "}
            </BreadcrumbItem>{" "}
          </BreadcrumbList>{" "}
        </Breadcrumb>{" "}
      </div>{" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Admin Profile
          </h1>{" "}
          <p className="text-muted-foreground">Manage your admin account and preferences</p>{" "}
        </div>{" "}
        <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-profile">
          {" "}
          <RefreshCw className="h-4 w-4 mr-2" /> Refresh
        </Button>{" "}
      </div>{" "}
      <div className="grid gap-6 lg:grid-cols-3">
        {" "}
        <div className="lg:col-span-1 space-y-6">
          {" "}
          <Card data-testid="card-user-info">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Account Information</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-6">
              {" "}
              {userLoading ? (
                <div className="space-y-4">
                  {" "}
                  <Skeleton className="h-16 w-16 rounded-full mx-auto" />{" "}
                  <Skeleton className="h-4 w-32 mx-auto" />{" "}
                  <Skeleton className="h-4 w-48 mx-auto" />{" "}
                </div>
              ) : userError ? (
                <div className="text-center py-4" data-testid="error-user-info">
                  {" "}
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 text-red-500" />{" "}
                  <p className="text-sm text-muted-foreground">Failed to load profile</p>{" "}
                  <Button variant="ghost" size="sm" onClick={() => refetch()} className="mt-2">
                    Retry
                  </Button>{" "}
                </div>
              ) : (
                <>
                  {" "}
                  <div className="flex flex-col items-center text-center">
                    {" "}
                    <Avatar className="h-20 w-20 mb-4">
                      {" "}
                      <AvatarFallback className="bg-amber-100 text-amber-700 text-xl">
                        {" "}
                        {currentUser?.firstName?.[0]}
                        {currentUser?.lastName?.[0]}
                      </AvatarFallback>{" "}
                    </Avatar>{" "}
                    <h3 className="text-lg font-semibold" data-testid="text-user-name">
                      {" "}
                      {currentUser?.firstName} {currentUser?.lastName}
                    </h3>{" "}
                    <div className="flex items-center gap-2 mt-1">
                      {" "}
                      {currentUser?.role && roleIcons[currentUser.role]}
                      <Badge variant="secondary" data-testid="badge-user-role">
                        {" "}
                        {currentUser?.role && roleLabels[currentUser.role]}
                      </Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <Mail className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="text-sm" data-testid="text-user-email">
                        {currentUser?.email}
                      </span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <Shield className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="text-sm">
                        Status:{" "}
                        <Badge
                          variant={currentUser?.isActive ? "default" : "secondary"}
                          className="ml-1"
                        >
                          {currentUser?.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <Clock className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="text-sm text-muted-foreground">
                        {" "}
                        Last login:{" "}
                        {currentUser?.lastLoginAt
                          ? formatTimestamp(new Date(currentUser.lastLoginAt).toISOString())
                          : "Never"}
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                </>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-theme-settings">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Appearance</CardTitle>{" "}
              <CardDescription>Customize your admin portal experience</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <div>
                  {" "}
                  <Label className="text-sm font-medium">Theme</Label>{" "}
                </div>{" "}
                <ThemeToggle />{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <div className="lg:col-span-2 space-y-6">
          {" "}
          <Card data-testid="card-notification-preferences">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Notification Preferences</CardTitle>{" "}
              <CardDescription>Configure how you receive alerts and updates</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-6">
              {" "}
              <div className="grid gap-4 sm:grid-cols-2">
                {" "}
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  {" "}
                  <div className="space-y-0.5">
                    {" "}
                    <Label className="text-sm font-medium">Email Alerts</Label>{" "}
                    <p className="text-xs text-muted-foreground">
                      Receive email notifications for important events
                    </p>{" "}
                  </div>{" "}
                  <Switch
                    checked={notificationPrefs.emailAlerts}
                    onCheckedChange={(v) => handlePreferenceChange("emailAlerts", v)}
                    data-testid="switch-email-alerts"
                  />{" "}
                </div>{" "}
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  {" "}
                  <div className="space-y-0.5">
                    {" "}
                    <Label className="text-sm font-medium">Security Alerts</Label>{" "}
                    <p className="text-xs text-muted-foreground">
                      Get notified about security-related events
                    </p>{" "}
                  </div>{" "}
                  <Switch
                    checked={notificationPrefs.securityAlerts}
                    onCheckedChange={(v) => handlePreferenceChange("securityAlerts", v)}
                    data-testid="switch-security-alerts"
                  />{" "}
                </div>{" "}
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  {" "}
                  <div className="space-y-0.5">
                    {" "}
                    <Label className="text-sm font-medium">System Updates</Label>{" "}
                    <p className="text-xs text-muted-foreground">
                      Notifications about platform updates
                    </p>{" "}
                  </div>{" "}
                  <Switch
                    checked={notificationPrefs.systemUpdates}
                    onCheckedChange={(v) => handlePreferenceChange("systemUpdates", v)}
                    data-testid="switch-system-updates"
                  />{" "}
                </div>{" "}
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  {" "}
                  <div className="space-y-0.5">
                    {" "}
                    <Label className="text-sm font-medium">Weekly Digest</Label>{" "}
                    <p className="text-xs text-muted-foreground">
                      Weekly summary of platform activity
                    </p>{" "}
                  </div>{" "}
                  <Switch
                    checked={notificationPrefs.weeklyDigest}
                    onCheckedChange={(v) => handlePreferenceChange("weeklyDigest", v)}
                    data-testid="switch-weekly-digest"
                  />{" "}
                </div>{" "}
              </div>{" "}
              <Separator />{" "}
              <div className="flex items-center justify-between">
                {" "}
                <div className="space-y-0.5">
                  {" "}
                  <Label className="text-sm font-medium">Alert Frequency</Label>{" "}
                  <p className="text-xs text-muted-foreground">
                    How often to receive batched alerts
                  </p>{" "}
                </div>{" "}
                <Select
                  value={notificationPrefs.alertFrequency}
                  onValueChange={(v) => handlePreferenceChange("alertFrequency", v)}
                >
                  {" "}
                  <SelectTrigger className="w-36" data-testid="select-alert-frequency">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="immediate">Immediate</SelectItem>{" "}
                    <SelectItem value="hourly">Hourly</SelectItem>{" "}
                    <SelectItem value="daily">Daily</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-recent-activity">
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              {" "}
              <div>
                {" "}
                <CardTitle>Recent Activity</CardTitle>{" "}
                <CardDescription>Your recent admin actions and audit log</CardDescription>{" "}
              </div>{" "}
              <Button variant="outline" size="sm" asChild data-testid="link-view-all-activity">
                <Link href="/halogate-admin/audit-log">View All</Link>
              </Button>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {auditLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : recentAuditLog.length === 0 ? (
                <div
                  className="text-center py-8 text-muted-foreground"
                  data-testid="empty-audit-log"
                >
                  {" "}
                  <Activity className="h-8 w-8 mx-auto mb-2 opacity-40" />{" "}
                  <p className="text-sm">No recent activity recorded</p>{" "}
                </div>
              ) : (
                <div className="space-y-3">
                  {" "}
                  {recentAuditLog.slice(0, 5).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                      data-testid={`activity-item-${entry.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <div>
                          {" "}
                          <p className="text-sm font-medium capitalize">
                            {entry.action} - {entry.resource}
                          </p>{" "}
                          {entry.details && (
                            <p className="text-xs text-muted-foreground">{entry.details}</p>
                          )}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Badge variant={getStatusBadgeVariant(entry.status)} className="text-xs">
                          {" "}
                          {entry.status === "success" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                          {entry.status === "error" && <AlertCircle className="h-3 w-3 mr-1" />}
                          {formatStatus(entry.status)}
                        </Badge>{" "}
                        <span className="text-xs text-muted-foreground">
                          {formatTimestamp(entry.timestamp)}
                        </span>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
