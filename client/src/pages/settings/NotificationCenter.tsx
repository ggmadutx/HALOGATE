import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bell,
  Search,
  CheckCheck,
  Trash2,
  Filter,
  Calendar,
  FileText,
  AlertTriangle,
  BookOpen,
  GraduationCap,
  Scale,
  Info,
  Clock,
  Archive,
  MailOpen,
  Mail,
} from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import type { Notification } from "@shared/schema";

const typeIcons: Record<string, any> = {
  deadline: Calendar,
  dsar_update: FileText,
  incident_alert: AlertTriangle,
  policy_review: BookOpen,
  training_due: GraduationCap,
  regulatory_alert: Scale,
  system: Info,
};

const typeLabels: Record<string, string> = {
  deadline: "Deadlines",
  dsar_update: "DSAR Updates",
  incident_alert: "Incident Alerts",
  policy_review: "Policy Reviews",
  training_due: "Training",
  regulatory_alert: "Regulatory",
  system: "System",
};

const priorityStyles: Record<string, string> = {
  low: "bg-muted text-muted-foreground",
  normal: "bg-primary/10 text-primary",
  high: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  urgent: "bg-red-500/10 text-red-600 dark:text-red-400",
};

export default function NotificationCenter() {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [tab, setTab] = useState("all");

  const { data, isLoading, isError } = useQuery<{
    data: Notification[];
    pagination: any;
    unreadCount: number;
  }>({
    queryKey: ["/api/notifications"],
    refetchInterval: 30000,
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("PATCH", `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/notifications/mark-all-read");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      setSelectedIds(new Set());
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/notifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const notifications = data?.data || [];
  const unreadCount = data?.unreadCount || 0;

  const filtered = notifications.filter((n) => {
    if (tab === "unread" && n.isRead) return false;
    if (tab === "read" && !n.isRead) return false;
    if (typeFilter !== "all" && n.type !== typeFilter) return false;
    if (priorityFilter !== "all" && n.priority !== priorityFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return n.title?.toLowerCase().includes(q) || n.message?.toLowerCase().includes(q);
    }
    return true;
  });

  const toggleSelect = (id: number) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const selectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((n) => n.id)));
    }
  };

  const batchMarkRead = async () => {
    for (const id of selectedIds) {
      await markReadMutation.mutateAsync(id);
    }
    setSelectedIds(new Set());
  };

  const batchDelete = async () => {
    for (const id of selectedIds) {
      await deleteMutation.mutateAsync(id);
    }
    setSelectedIds(new Set());
  };

  const groupedByDate = filtered.reduce<Record<string, Notification[]>>((groups, n) => {
    const date = n.createdAt
      ? new Date(n.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "Unknown";
    if (!groups[date]) groups[date] = [];
    groups[date].push(n);
    return groups;
  }, {});

  return (
    <div className="space-y-6" data-testid="notification-center-page">
      {" "}
      <div className="flex items-center justify-between">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            {" "}
            <Bell className="h-6 w-6 text-primary" /> Notification Center
          </h1>{" "}
          <p className="text-sm text-muted-foreground mt-1">
            Manage compliance alerts, deadlines
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          {unreadCount > 0 && (
            <Badge variant="secondary" data-testid="badge-unread-count">
              {unreadCount} unread
            </Badge>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllReadMutation.mutate()}
            disabled={unreadCount === 0}
            data-testid="button-mark-all-read"
          >
            {" "}
            <CheckCheck className="h-4 w-4 mr-1" /> Mark All Read
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <div className="flex flex-wrap gap-3 items-center">
        {" "}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          {" "}
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
          <Input
            placeholder="Search notifications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-notifications"
          />{" "}
        </div>{" "}
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          {" "}
          <SelectTrigger className="w-[160px]" data-testid="select-type-filter">
            {" "}
            <SelectValue placeholder="All Types" />{" "}
          </SelectTrigger>{" "}
          <SelectContent>
            {" "}
            <SelectItem value="all">All Types</SelectItem>{" "}
            {Object.entries(typeLabels).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>{" "}
        </Select>{" "}
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          {" "}
          <SelectTrigger className="w-[140px]" data-testid="select-priority-filter">
            {" "}
            <SelectValue placeholder="All Priority" />{" "}
          </SelectTrigger>{" "}
          <SelectContent>
            {" "}
            <SelectItem value="all">All Priority</SelectItem>{" "}
            <SelectItem value="low">Low</SelectItem> <SelectItem value="normal">Normal</SelectItem>{" "}
            <SelectItem value="high">High</SelectItem>{" "}
            <SelectItem value="urgent">Urgent</SelectItem>{" "}
          </SelectContent>{" "}
        </Select>{" "}
      </div>{" "}
      {selectedIds.size > 0 && (
        <div
          className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border"
          data-testid="batch-actions-bar"
        >
          {" "}
          <span className="text-sm font-medium">{selectedIds.size} selected</span>{" "}
          <Button
            variant="outline"
            size="sm"
            onClick={batchMarkRead}
            data-testid="button-batch-mark-read"
          >
            {" "}
            <MailOpen className="h-3.5 w-3.5 mr-1" /> Mark Read
          </Button>{" "}
          <Button
            variant="outline"
            size="sm"
            onClick={batchDelete}
            className="text-red-500"
            data-testid="button-batch-delete"
          >
            {" "}
            <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
          </Button>{" "}
        </div>
      )}
      <Tabs value={tab} onValueChange={setTab}>
        {" "}
        <TabsList data-testid="tabs-notification-filter">
          {" "}
          <TabsTrigger value="all" data-testid="tab-all">
            All ({notifications.length})
          </TabsTrigger>{" "}
          <TabsTrigger value="unread" data-testid="tab-unread">
            Unread ({unreadCount})
          </TabsTrigger>{" "}
          <TabsTrigger value="read" data-testid="tab-read">
            Read ({notifications.length - unreadCount})
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value={tab} className="mt-4">
          {" "}
          {isLoading ? (
            <div className="space-y-3">
              {" "}
              {Array.from({ length: 5 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="h-12 animate-pulse bg-muted rounded" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card>
              {" "}
              <CardContent className="p-12 text-center">
                {" "}
                <Bell className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />{" "}
                <p className="text-muted-foreground">No notifications found</p>{" "}
              </CardContent>{" "}
            </Card>
          ) : (
            <div className="space-y-6">
              {" "}
              {Object.entries(groupedByDate).map(([date, items]) => (
                <div key={date}>
                  {" "}
                  <div className="flex items-center gap-2 mb-2">
                    {" "}
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />{" "}
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {date}
                    </span>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    {items.map((notification) => {
                      const Icon = typeIcons[notification.type || "system"] || Info;
                      const isSelected = selectedIds.has(notification.id);
                      return (
                        <Card
                          key={notification.id}
                          className={`transition-all ${!notification.isRead ? "border-primary/20 bg-primary/[0.02]" : ""} ${isSelected ? "ring-1 ring-primary" : ""}`}
                          data-testid={`notification-item-${notification.id}`}
                        >
                          {" "}
                          <CardContent className="p-4">
                            {" "}
                            <div className="flex items-start gap-3">
                              {" "}
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={() => toggleSelect(notification.id)}
                                className="mt-1"
                                data-testid={`checkbox-notification-${notification.id}`}
                              />{" "}
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                                {" "}
                                <Icon className="h-4 w-4 text-muted-foreground" />{" "}
                              </div>{" "}
                              <div className="flex-1 min-w-0">
                                {" "}
                                <div className="flex items-center gap-2">
                                  {" "}
                                  {!notification.isRead && (
                                    <div className="h-2 w-2 rounded-full bg-primary shrink-0" />
                                  )}
                                  <span
                                    className={`text-sm font-medium truncate ${!notification.isRead ? "font-semibold" : ""}`}
                                  >
                                    {" "}
                                    {notification.title}
                                  </span>{" "}
                                  {notification.priority && notification.priority !== "normal" && (
                                    <Badge
                                      className={`text-[10px] px-1.5 py-0 ${priorityStyles[notification.priority] || ""}`}
                                    >
                                      {" "}
                                      {notification.priority}
                                    </Badge>
                                  )}
                                </div>{" "}
                                {notification.message && (
                                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                    {notification.message}
                                  </p>
                                )}
                                <span className="text-[10px] text-muted-foreground/60 mt-1 block">
                                  {" "}
                                  {notification.createdAt
                                    ? formatDistanceToNow(new Date(notification.createdAt), {
                                        addSuffix: true,
                                      })
                                    : ""}
                                </span>{" "}
                              </div>{" "}
                              <div className="flex items-center gap-1 shrink-0">
                                {" "}
                                {!notification.isRead && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 w-7 p-0"
                                    onClick={() => markReadMutation.mutate(notification.id)}
                                    data-testid={`button-mark-read-${notification.id}`}
                                  >
                                    {" "}
                                    <MailOpen className="h-3.5 w-3.5" />{" "}
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 w-7 p-0 text-muted-foreground"
                                  onClick={() => deleteMutation.mutate(notification.id)}
                                  data-testid={`button-delete-notification-${notification.id}`}
                                >
                                  {" "}
                                  <Trash2 className="h-3.5 w-3.5" />{" "}
                                </Button>{" "}
                              </div>{" "}
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>
                      );
                    })}
                  </div>{" "}
                </div>
              ))}
            </div>
          )}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
