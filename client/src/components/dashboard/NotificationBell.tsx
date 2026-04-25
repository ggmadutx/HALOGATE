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
  Check,
  Scale,
  Globe,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Notification, RegulatoryAlert, CrossPortalNotification } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

const typeIcons: Record<string, typeof Bell> = {
  deadline: Calendar,
  dsar_update: FileText,
  incident_alert: AlertTriangle,
  policy_review: BookOpen,
  training_due: GraduationCap,
  regulatory_alert: Scale,
  regulatory: Scale,
  cross_portal: Globe,
  system: Info,
};

const priorityColors: Record<string, string> = {
  low: "bg-muted text-muted-foreground",
  normal: "",
  high: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  urgent: "bg-destructive/20 text-destructive",
};

const severityColors: Record<string, string> = {
  info: "bg-muted text-muted-foreground",
  warning: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  critical: "bg-destructive/20 text-destructive",
};

interface CombinedNotification {
  id: string | number;
  type: "standard" | "cross_portal" | "regulatory";
  title: string;
  message?: string | null;
  link?: string | null;
  isRead: boolean;
  priority?: string | null;
  severity?: string | null;
  createdAt?: Date | string | null;
}

export function NotificationBell() {
  const [, navigate] = useLocation();
  const [open, setOpen] = useState(false);

  const { data } = useQuery<{
    success: boolean;
    data: { notifications: Notification[]; unreadCount: number };
  }>({
    queryKey: ["/api/notifications"],
    refetchInterval: 30000,
  });

  const { data: crossPortalData } = useQuery<{
    notifications: CrossPortalNotification[];
    unreadCount: number;
  }>({
    queryKey: ["/api/cross-portal-notifications"],
    refetchInterval: 30000,
  });

  const { data: alertsData } = useQuery<{ alerts: RegulatoryAlert[]; unreadCount: number }>({
    queryKey: ["/api/regulatory-alerts"],
    refetchInterval: 60000,
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("PATCH", `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const markCrossPortalAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/cross-portal-notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cross-portal-notifications"] });
    },
  });

  const dismissCrossPortalMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("POST", `/api/cross-portal-notifications/${id}/dismiss`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cross-portal-notifications"] });
    },
  });

  const markRegulatoryAlertAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("POST", `/api/regulatory-alerts/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/regulatory-alerts"] });
    },
  });

  const notifications = data?.data?.notifications ?? [];
  const crossPortalNotifications = crossPortalData?.notifications ?? [];
  const regulatoryAlerts = alertsData?.alerts ?? [];
  const notificationUnreadCount = data?.data?.unreadCount ?? 0;
  const crossPortalUnreadCount = crossPortalData?.unreadCount ?? 0;
  const regulatoryAlertsUnreadCount = alertsData?.unreadCount ?? 0;
  const totalUnreadCount =
    notificationUnreadCount + crossPortalUnreadCount + regulatoryAlertsUnreadCount;

  // Map impact level to severity for display
  const impactToSeverity = (impact: string | null | undefined): string => {
    if (!impact) return "info";
    if (impact === "high") return "critical";
    if (impact === "medium") return "warning";
    return "info";
  };

  const combinedNotifications: CombinedNotification[] = [
    ...crossPortalNotifications.map((n) => ({
      id: n.id,
      type: "cross_portal" as const,
      title: n.title,
      message: n.message,
      link: n.actionUrl,
      isRead: !!n.readAt,
      priority: null,
      severity: n.severity,
      createdAt: n.createdAt,
    })),
    ...regulatoryAlerts.map((a) => ({
      id: a.id,
      type: "regulatory" as const,
      title: a.title,
      message: a.summary,
      link: "/regulatory-intelligence",
      isRead: !!a.isRead,
      priority: null,
      severity: impactToSeverity(a.impactLevel),
      createdAt: a.createdAt,
    })),
    ...notifications.map((n) => ({
      id: n.id,
      type: "standard" as const,
      title: n.title,
      message: n.message,
      link: n.link,
      isRead: !!n.isRead,
      priority: n.priority,
      severity: null,
      createdAt: n.createdAt,
    })),
  ]
    .sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    })
    .slice(0, 8);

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
    if (notification.link) {
      navigate(notification.link);
    }
    setOpen(false);
  };

  const handleDismiss = (e: React.MouseEvent, notification: CombinedNotification) => {
    e.stopPropagation();
    if (notification.type === "cross_portal") {
      dismissCrossPortalMutation.mutate(notification.id as string);
    }
  };

  const handleViewAll = () => {
    setOpen(false);
    navigate("/notification-center");
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          data-testid="button-notification-bell"
          aria-label={
            totalUnreadCount > 0 ? `${totalUnreadCount} unread notifications` : "Notifications"
          }
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
          {totalUnreadCount > 0 && (
            <span
              className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-medium text-destructive-foreground"
              data-testid="badge-unread-count"
              aria-live="polite"
              aria-atomic="true"
            >
              {totalUnreadCount > 99 ? "99+" : totalUnreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-80 z-[100]"
        data-testid="dropdown-notifications"
      >
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b">
          <span className="font-semibold text-sm">Notifications</span>
          {totalUnreadCount > 0 && (
            <Badge variant="secondary" className="text-xs">
              {totalUnreadCount} unread
            </Badge>
          )}
          {regulatoryAlertsUnreadCount > 0 && (
            <Badge
              variant="outline"
              className="text-xs cursor-pointer"
              onClick={() => {
                setOpen(false);
                navigate("/regulatory-intelligence");
              }}
            >
              {regulatoryAlertsUnreadCount} alerts
            </Badge>
          )}
        </div>
        <ScrollArea className="h-80">
          {combinedNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Bell className="h-8 w-8 mb-2 opacity-50" />
              <p className="text-sm">No notifications</p>
            </div>
          ) : (
            combinedNotifications.map((notification) => {
              const IconComponent =
                notification.type === "cross_portal"
                  ? typeIcons["cross_portal"]
                  : notification.type === "regulatory"
                    ? typeIcons["regulatory"]
                    : typeIcons["system"] || Bell;
              const colorClass =
                notification.type === "cross_portal" || notification.type === "regulatory"
                  ? severityColors[notification.severity || "info"]
                  : priorityColors[notification.priority || "normal"];
              return (
                <DropdownMenuItem
                  key={`${notification.type}-${notification.id}`}
                  className="flex items-start gap-3 p-3 cursor-pointer"
                  onClick={() => handleNotificationClick(notification)}
                  data-testid={`notification-item-${notification.type}-${notification.id}`}
                >
                  <div className={`mt-0.5 p-1.5 rounded-md ${colorClass || "bg-muted"}`}>
                    <IconComponent className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {!notification.isRead && (
                        <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                      )}
                      <span
                        className={`text-sm font-medium truncate ${!notification.isRead ? "" : "text-muted-foreground"}`}
                      >
                        {notification.title}
                      </span>
                      {notification.type === "cross_portal" && (
                        <Badge variant="outline" className="text-xs shrink-0">
                          Portal
                        </Badge>
                      )}
                      {notification.type === "regulatory" && (
                        <Badge variant="outline" className="text-xs shrink-0">
                          Regulatory
                        </Badge>
                      )}
                    </div>
                    {notification.message && (
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {notification.message}
                      </p>
                    )}
                    <span className="text-xs text-muted-foreground mt-1 block">
                      {notification.createdAt
                        ? formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })
                        : "Just now"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 mt-1">
                    {notification.isRead && <Check className="h-3 w-3 text-muted-foreground" />}
                    {notification.type === "cross_portal" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5"
                        onClick={(e) => handleDismiss(e, notification)}
                        data-testid={`button-dismiss-${notification.id}`}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </DropdownMenuItem>
              );
            })
          )}
        </ScrollArea>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="justify-center text-sm font-medium text-primary cursor-pointer"
          onClick={handleViewAll}
          data-testid="link-view-all-notifications"
        >
          View All Notifications
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
