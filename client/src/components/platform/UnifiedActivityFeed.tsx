import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Activity,
  Bell,
  Shield,
  Users,
  Building,
  Clock,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

interface ActivityEntry {
  id: number | string;
  portalSource: string;
  severity: string;
  actorName: string;
  action: string;
  targetEntity: string;
  isRead: boolean;
  createdAt: string;
}

interface UnifiedActivityFeedProps {
  compact?: boolean;
}

const portalColors: Record<string, string> = {
  admin: "bg-purple-500 dark:bg-purple-600 text-white",
  partner: "bg-blue-500 dark:bg-blue-600 text-white",
  tenant: "bg-green-500 dark:bg-green-600 text-white",
  system: "bg-gray-500 dark:bg-gray-600 text-white",
  public: "bg-orange-500 dark:bg-orange-600 text-white",
};

const portalIcons: Record<string, typeof Activity> = {
  admin: Shield,
  partner: Building,
  tenant: Users,
  system: Activity,
  public: Bell,
};

function SeverityDot({ severity }: { severity: string }) {
  if (severity === "critical") {
    return (
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
      </span>
    );
  }
  const colors: Record<string, string> = {
    high: "bg-red-500",
    medium: "bg-yellow-500",
    low: "bg-blue-500",
    info: "bg-gray-400 dark:bg-gray-500",
  };
  return (
    <span className={`inline-flex rounded-full h-2.5 w-2.5 ${colors[severity] || colors.info}`} />
  );
}

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function UnifiedActivityFeed({ compact = false }: UnifiedActivityFeedProps) {
  const [portalSource, setPortalSource] = useState("all");
  const [severity, setSeverity] = useState("all");

  const queryParams = new URLSearchParams();
  if (portalSource !== "all") queryParams.set("portalSource", portalSource);
  if (severity !== "all") queryParams.set("severity", severity);
  const queryString = queryParams.toString();

  const { data: entries = [], isLoading } = useQuery<ActivityEntry[]>({
    queryKey: ["/api/activity-feed", queryString],
    refetchInterval: 30000,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number | string) => apiRequest("PATCH", `/api/activity-feed/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activity-feed"] });
    },
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/activity-feed/seed"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activity-feed"] });
    },
  });

  if (isLoading) {
    return (
      <Card data-testid="activity-feed-loading">
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className={compact ? "text-base" : "text-lg"}>Activity Feed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-8 w-16 rounded-md bg-muted animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
                  <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="activity-feed">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Activity className="h-5 w-5 text-muted-foreground" />
          <CardTitle className={compact ? "text-base" : "text-lg"}>Activity Feed</CardTitle>
        </div>
        {!compact && (
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={portalSource} onValueChange={setPortalSource}>
              <SelectTrigger className="w-[130px]" data-testid="select-portal-source">
                <SelectValue placeholder="Portal" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Portals</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="partner">Partner</SelectItem>
                <SelectItem value="tenant">Tenant</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
            <Select value={severity} onValueChange={setSeverity}>
              <SelectTrigger className="w-[120px]" data-testid="select-severity">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="info">Info</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 gap-3">
            <Bell className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No activity entries found</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => seedMutation.mutate()}
              disabled={seedMutation.isPending}
              data-testid="button-seed-activity"
            >
              {seedMutation.isPending ? "Seeding..." : "Seed Activity Feed"}
            </Button>
          </div>
        ) : (
          <ScrollArea className={compact ? "h-[300px]" : "h-[500px]"}>
            <div className="space-y-2 pr-3">
              {entries.map((entry) => {
                const PortalIcon = portalIcons[entry.portalSource] || Activity;
                return (
                  <div
                    key={entry.id}
                    className={`flex items-start gap-3 rounded-md p-2 ${entry.isRead ? "opacity-60" : ""}`}
                    data-testid={`activity-entry-${entry.id}`}
                  >
                    <SeverityDot severity={entry.severity} />
                    <Badge
                      variant="secondary"
                      className={`${portalColors[entry.portalSource] || portalColors.system} no-default-hover-elevate shrink-0`}
                    >
                      <PortalIcon className="h-3 w-3 mr-1" />
                      {compact ? "" : entry.portalSource}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <p className={`${compact ? "text-xs" : "text-sm"} font-medium truncate`}>
                        <span className="text-muted-foreground">{entry.actorName}</span>{" "}
                        {entry.action}
                      </p>
                      {!compact && entry.targetEntity && (
                        <p className="text-xs text-muted-foreground truncate">
                          {entry.targetEntity}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {timeAgo(entry.createdAt)}
                      </span>
                      {!entry.isRead && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => markReadMutation.mutate(entry.id)}
                          disabled={markReadMutation.isPending}
                          data-testid={`button-mark-read-${entry.id}`}
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
