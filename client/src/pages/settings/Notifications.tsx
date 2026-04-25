import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  Bell,
  Calendar,
  FileText,
  AlertTriangle,
  BookOpen,
  GraduationCap,
  Info,
  Trash2,
  Check,
  CheckCheck,
  Filter,
  ArrowRightLeft,
  Scale,
  ExternalLink,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Notification, CrossPortalNotification, RegulatoryAlert } from "@shared/schema";
import { formatDistanceToNow, format } from "date-fns";

interface CombinedNotification {
  id: number | string;
  type: "standard" | "cross_portal" | "regulatory";
  notificationType?: string;
  title: string;
  message?: string | null;
  isRead: boolean;
  link?: string | null;
  priority?: string | null;
  severity?: string | null;
  createdAt: Date | string | null;
  sourceUrl?: string | null;
  regulation?: string | null;
  impactLevel?: string | null;
}

const typeIcons: Record<string, typeof Bell> = {
  deadline: Calendar,
  dsar_update: FileText,
  incident_alert: AlertTriangle,
  policy_review: BookOpen,
  training_due: GraduationCap,
  system: Info,
  cross_portal: ArrowRightLeft,
  regulatory: Scale,
};

const typeLabels: Record<string, string> = {
  deadline: "Deadline",
  dsar_update: "DSAR Update",
  incident_alert: "Incident",
  policy_review: "Policy Review",
  training_due: "Training Due",
  system: "System",
  cross_portal: "Portal",
  regulatory: "Regulatory",
};

const priorityColors: Record<string, string> = {
  low: "bg-muted text-muted-foreground",
  normal: "bg-secondary text-secondary-foreground",
  high: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  urgent: "bg-destructive text-destructive-foreground",
};

const severityColors: Record<string, string> = {
  info: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  warning: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  critical: "bg-destructive text-destructive-foreground",
};

export default function Notifications() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [readFilter, setReadFilter] = useState<string>("all");
  const [selectedNotification, setSelectedNotification] = useState<CombinedNotification | null>(
    null,
  );

  // Fetch all three notification types
  const {
    data: notificationsRaw,
    isLoading,
    isError: isErrorNotifications,
  } = useQuery<any>({
    queryKey: ["/api/notifications"],
  });

  const {
    data: crossPortalData,
    isLoading: crossPortalLoading,
    isError: isErrorCrossPortal,
  } = useQuery<{ notifications: CrossPortalNotification[] }>({
    queryKey: ["/api/cross-portal-notifications"],
  });

  const {
    data: alertsData,
    isLoading: alertsLoading,
    isError: isErrorAlerts,
  } = useQuery<{ alerts: RegulatoryAlert[] }>({
    queryKey: ["/api/regulatory-alerts"],
  });

  // Standard notification mutations
  const markAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("PATCH", `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      // Mark all three types of notifications as read
      const promises: Promise<unknown>[] = [apiRequest("POST", "/api/notifications/mark-all-read")];

      // Mark all unread cross-portal notifications as read
      const unreadCrossPortal = crossPortalNotifications.filter((n) => !n.readAt);
      for (const n of unreadCrossPortal) {
        promises.push(apiRequest("PATCH", `/api/cross-portal-notifications/${n.id}/read`));
      }

      // Mark all unread regulatory alerts as read
      const unreadAlerts = regulatoryAlerts.filter((a) => !a.isRead);
      for (const a of unreadAlerts) {
        promises.push(apiRequest("POST", `/api/regulatory-alerts/${a.id}/read`));
      }

      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cross-portal-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/regulatory-alerts"] });
      toast({ title: "All notifications marked as read" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/notifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({ title: "Notification deleted" });
    },
  });

  // Cross-portal notification mutations
  const markCrossPortalAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("POST", `/api/cross-portal-notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cross-portal-notifications"] });
    },
  });

  // Regulatory alert mutations
  const markRegulatoryAlertAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("POST", `/api/regulatory-alerts/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/regulatory-alerts"] });
    },
  });

  const notifications: Notification[] = Array.isArray(notificationsRaw)
    ? notificationsRaw
    : (notificationsRaw?.data ?? notificationsRaw?.notifications ?? []);
  const crossPortalNotifications = crossPortalData?.notifications ?? [];
  const regulatoryAlerts = alertsData?.alerts ?? [];

  // Combine all notification types
  const combinedNotifications: CombinedNotification[] = [
    ...notifications.map(
      (n): CombinedNotification => ({
        id: n.id,
        type: "standard",
        notificationType: n.type || "system",
        title: n.title,
        message: n.message,
        isRead: n.isRead ?? false,
        link: n.link,
        priority: n.priority,
        createdAt: n.createdAt,
      }),
    ),
    ...crossPortalNotifications.map(
      (n): CombinedNotification => ({
        id: n.id,
        type: "cross_portal",
        notificationType: "cross_portal",
        title: n.title,
        message: n.message,
        isRead: !!n.readAt,
        link: n.actionUrl,
        severity: n.severity,
        createdAt: n.createdAt,
      }),
    ),
    ...regulatoryAlerts.map(
      (a): CombinedNotification => ({
        id: a.id,
        type: "regulatory",
        notificationType: "regulatory",
        title: a.title,
        message: a.summary,
        isRead: a.isRead ?? false,
        link: "/regulatory-intelligence",
        severity:
          a.impactLevel === "high" ? "critical" : a.impactLevel === "medium" ? "warning" : "info",
        createdAt: a.effectiveDate,
        sourceUrl: a.sourceUrl,
        regulation: a.regulation,
        impactLevel: a.impactLevel,
      }),
    ),
  ].sort((a, b) => {
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return dateB - dateA;
  });

  const unreadCount = combinedNotifications.filter((n) => !n.isRead).length;

  const filteredNotifications = combinedNotifications.filter((n) => {
    // Type filter
    if (typeFilter !== "all") {
      if (typeFilter === "cross_portal" && n.type !== "cross_portal") return false;
      if (typeFilter === "regulatory" && n.type !== "regulatory") return false;
      if (
        typeFilter !== "cross_portal" &&
        typeFilter !== "regulatory" &&
        n.notificationType !== typeFilter
      )
        return false;
    }
    // Read filter
    if (readFilter === "unread" && n.isRead) return false;
    if (readFilter === "read" && !n.isRead) return false;
    return true;
  });

  const handleNotificationClick = (notification: CombinedNotification) => {
    if (!notification.isRead) {
      if (notification.type === "cross_portal") {
        markCrossPortalAsReadMutation.mutate(notification.id as string);
      } else if (notification.type === "regulatory") {
        markRegulatoryAlertAsReadMutation.mutate(notification.id as number);
      } else {
        markAsReadMutation.mutate(notification.id as number);
      }
    }
    // Show the notification detail dialog
    setSelectedNotification(notification);
  };

  const handleGoToLink = () => {
    if (selectedNotification?.link) {
      navigate(selectedNotification.link);
      setSelectedNotification(null);
    }
  };

  const isPageLoading = isLoading || crossPortalLoading || alertsLoading;

  if (isPageLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-10 w-64" />{" "}
        <div className="space-y-4">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            {" "}
            Notifications
          </h1>{" "}
          <p className="text-muted-foreground text-sm">
            {" "}
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}`
              : "All caught up!"}
          </p>{" "}
        </div>{" "}
        {unreadCount > 0 && (
          <Button
            variant="outline"
            onClick={() => markAllAsReadMutation.mutate()}
            disabled={markAllAsReadMutation.isPending}
            data-testid="button-mark-all-read"
          >
            {" "}
            <CheckCheck className="h-4 w-4 mr-2" /> Mark All as Read
          </Button>
        )}
      </div>{" "}
      <div className="flex flex-wrap gap-4 items-center">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <Filter className="h-4 w-4 text-muted-foreground" />{" "}
          <span className="text-sm text-muted-foreground">Filters:</span>{" "}
        </div>{" "}
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          {" "}
          <SelectTrigger className="w-40" data-testid="select-type-filter">
            {" "}
            <SelectValue placeholder="All Types" />{" "}
          </SelectTrigger>{" "}
          <SelectContent>
            {" "}
            <SelectItem value="all">All Types</SelectItem>{" "}
            <SelectItem value="deadline">Deadline</SelectItem>{" "}
            <SelectItem value="dsar_update">DSAR Update</SelectItem>{" "}
            <SelectItem value="incident_alert">Incident</SelectItem>{" "}
            <SelectItem value="policy_review">Policy Review</SelectItem>{" "}
            <SelectItem value="training_due">Training Due</SelectItem>{" "}
            <SelectItem value="system">System</SelectItem>{" "}
            <SelectItem value="cross_portal">Portal</SelectItem>{" "}
            <SelectItem value="regulatory">Regulatory</SelectItem>{" "}
          </SelectContent>{" "}
        </Select>{" "}
        <Select value={readFilter} onValueChange={setReadFilter}>
          {" "}
          <SelectTrigger className="w-32" data-testid="select-read-filter">
            {" "}
            <SelectValue placeholder="All" />{" "}
          </SelectTrigger>{" "}
          <SelectContent>
            {" "}
            <SelectItem value="all">All</SelectItem> <SelectItem value="unread">Unread</SelectItem>{" "}
            <SelectItem value="read">Read</SelectItem>{" "}
          </SelectContent>{" "}
        </Select>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader className="border-b">
          {" "}
          <CardTitle className="text-lg">
            {" "}
            {filteredNotifications.length} Notification
            {filteredNotifications.length !== 1 ? "s" : ""}
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent className="p-0">
          {" "}
          {filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <Bell className="h-12 w-12 mb-4 opacity-50" />{" "}
              <p className="text-lg font-medium">No notifications</p>{" "}
              <p className="text-sm">
                {" "}
                {typeFilter !== "all" || readFilter !== "all"
                  ? "Try adjusting your filters"
                  : "You're all caught up!"}
              </p>{" "}
            </div>
          ) : (
            <div className="divide-y">
              {" "}
              {filteredNotifications.map((notification) => {
                // Determine icon based on notification type
                const iconKey =
                  notification.type === "cross_portal"
                    ? "cross_portal"
                    : notification.type === "regulatory"
                      ? "regulatory"
                      : notification.notificationType || "system";
                const IconComponent = typeIcons[iconKey] || Bell;

                // Determine color class based on notification type
                const colorClass =
                  notification.type === "cross_portal" || notification.type === "regulatory"
                    ? severityColors[notification.severity || "info"]
                    : priorityColors[notification.priority || "normal"];

                return (
                  <div
                    key={`${notification.type}-${notification.id}`}
                    className={`flex items-start gap-4 p-4 hover-elevate cursor-pointer ${
                      !notification.isRead ? "bg-primary/5" : ""
                    }`}
                    onClick={() => handleNotificationClick(notification)}
                    data-testid={`notification-row-${notification.type}-${notification.id}`}
                  >
                    {" "}
                    <div className={`mt-0.5 p-2 rounded-md ${colorClass || "bg-muted"}`}>
                      {" "}
                      <IconComponent className="h-5 w-5" />{" "}
                    </div>{" "}
                    <div className="flex-1 min-w-0">
                      {" "}
                      <div className="flex items-center gap-2 flex-wrap">
                        {" "}
                        {!notification.isRead && (
                          <span
                            className="h-2 w-2 rounded-full bg-primary shrink-0"
                            data-testid={`indicator-unread-${notification.type}-${notification.id}`}
                          />
                        )}
                        <span
                          className={`font-medium ${
                            !notification.isRead ? "" : "text-muted-foreground"
                          }`}
                          data-testid={`text-notification-title-${notification.type}-${notification.id}`}
                        >
                          {" "}
                          {notification.title}
                        </span>{" "}
                        <Badge variant="outline" className="text-xs">
                          {" "}
                          {typeLabels[notification.notificationType || "system"] ||
                            notification.notificationType}
                        </Badge>{" "}
                        {notification.type === "standard" &&
                          (notification.priority === "high" ||
                            notification.priority === "urgent") && (
                            <Badge
                              className={`text-xs ${colorClass}`}
                              data-testid={`badge-priority-${notification.type}-${notification.id}`}
                            >
                              {" "}
                              {notification.priority}
                            </Badge>
                          )}
                        {(notification.type === "cross_portal" ||
                          notification.type === "regulatory") &&
                          notification.severity && (
                            <Badge
                              className={`text-xs ${colorClass}`}
                              data-testid={`badge-severity-${notification.type}-${notification.id}`}
                            >
                              {" "}
                              {notification.severity}
                            </Badge>
                          )}
                      </div>{" "}
                      {notification.message && (
                        <p
                          className="text-sm text-muted-foreground mt-1"
                          data-testid={`text-notification-message-${notification.type}-${notification.id}`}
                        >
                          {" "}
                          {notification.message}
                        </p>
                      )}
                      <span className="text-xs text-muted-foreground mt-2 block">
                        {" "}
                        {notification.createdAt
                          ? formatDistanceToNow(new Date(notification.createdAt), {
                              addSuffix: true,
                            })
                          : "Just now"}
                      </span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-1 shrink-0">
                      {" "}
                      {notification.isRead && <Check className="h-4 w-4 text-muted-foreground" />}
                      {notification.type === "standard" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteMutation.mutate(notification.id as number);
                          }}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${notification.type}-${notification.id}`}
                        >
                          {" "}
                          <Trash2 className="h-4 w-4" />{" "}
                        </Button>
                      )}
                    </div>{" "}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      {/* Notification Detail Dialog */}
      <Dialog
        open={!!selectedNotification}
        onOpenChange={(open) => !open && setSelectedNotification(null)}
      >
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              {selectedNotification &&
                (() => {
                  const iconKey =
                    selectedNotification.type === "cross_portal"
                      ? "cross_portal"
                      : selectedNotification.type === "regulatory"
                        ? "regulatory"
                        : selectedNotification.notificationType || "system";
                  const IconComponent = typeIcons[iconKey] || Bell;
                  return <IconComponent className="h-5 w-5" />;
                })()}
              {selectedNotification?.title}
            </DialogTitle>{" "}
            <DialogDescription className="sr-only"> Notification details</DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedNotification && (
            <div className="space-y-4">
              {" "}
              <div className="flex items-center gap-2 flex-wrap">
                {" "}
                <Badge variant="outline">
                  {" "}
                  {typeLabels[selectedNotification.notificationType || "system"]}
                </Badge>{" "}
                {selectedNotification.type === "regulatory" && selectedNotification.regulation && (
                  <Badge variant="secondary">
                    {" "}
                    {(selectedNotification.regulation || "").toUpperCase()}
                  </Badge>
                )}
                {selectedNotification.impactLevel && (
                  <Badge className={severityColors[selectedNotification.severity || "info"]}>
                    {" "}
                    {selectedNotification.impactLevel} impact
                  </Badge>
                )}
                {selectedNotification.priority &&
                  (selectedNotification.priority === "high" ||
                    selectedNotification.priority === "urgent") && (
                    <Badge className={priorityColors[selectedNotification.priority]}>
                      {" "}
                      {selectedNotification.priority}
                    </Badge>
                  )}
              </div>{" "}
              {selectedNotification.message && (
                <div className="bg-muted/50 p-4 rounded-md">
                  {" "}
                  <p
                    className="text-sm leading-relaxed"
                    data-testid="text-notification-detail-message"
                  >
                    {" "}
                    {selectedNotification.message}
                  </p>{" "}
                </div>
              )}
              <div className="text-xs text-muted-foreground">
                {" "}
                {selectedNotification.createdAt
                  ? format(new Date(selectedNotification.createdAt), "MMMM d, yyyy 'at' h:mm a")
                  : "Just now"}
              </div>{" "}
              {selectedNotification.sourceUrl && (
                <div className="text-xs text-muted-foreground border-t pt-3">
                  {" "}
                  <span className="font-medium">Source:</span>{" "}
                  <a
                    href={selectedNotification.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline break-all"
                    data-testid="link-source-url"
                  >
                    {" "}
                    {selectedNotification.sourceUrl}
                  </a>{" "}
                </div>
              )}
              <div className="flex items-center gap-2 pt-2">
                {" "}
                {selectedNotification.sourceUrl && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={selectedNotification.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="button-view-source"
                    >
                      {" "}
                      <ExternalLink className="h-4 w-4 mr-2" /> View Source
                    </a>
                  </Button>
                )}
                {selectedNotification.link && (
                  <Button size="sm" onClick={handleGoToLink} data-testid="button-go-to-related">
                    {" "}
                    Go to Related Page
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedNotification(null)}
                  data-testid="button-close-dialog"
                >
                  {" "}
                  Close
                </Button>{" "}
              </div>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
