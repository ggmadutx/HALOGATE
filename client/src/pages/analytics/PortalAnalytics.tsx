import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Building2, Users, Activity, Bell, Clock, Monitor } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";
import type { PortalActivityLog } from "@shared/schema";

interface AnalyticsSummary {
  activeTenants: number;
  partnerApplications: {
    pending: number;
    approved: number;
  };
  eventsProcessed: {
    last24h: number;
    last7d: number;
  };
  crossPortalNotificationsSent: number;
}

interface EventsByType {
  topic: string;
  count: number;
}

interface ActivityTimelineItem {
  date: string;
  count: number;
  portalType: string;
}

function EventsBarChart({ data, isLoading }: { data: EventsByType[]; isLoading: boolean }) {
  if (isLoading) {
    return (
      <Card data-testid="card-events-chart">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-sm font-medium">Event Volume by Type</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Skeleton className="h-64 w-full" />{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  const chartData = data.map((item) => ({
    name: item.topic.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
    count: item.count,
  }));

  return (
    <Card data-testid="card-events-chart">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="text-sm font-medium">Event Volume by Type</CardTitle>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {chartData.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            {" "}
            <p>No event data available</p>{" "}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={256}>
            {" "}
            <BarChart data={chartData}>
              {" "}
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />{" "}
              <XAxis dataKey="name" tick={{ fontSize: 12 }} className="fill-muted-foreground" />{" "}
              <YAxis tick={{ fontSize: 12 }} className="fill-muted-foreground" />{" "}
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
              />{" "}
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />{" "}
            </BarChart>{" "}
          </ResponsiveContainer>
        )}
      </CardContent>{" "}
    </Card>
  );
}

function ActivityLineChart({
  data,
  isLoading,
}: {
  data: ActivityTimelineItem[];
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <Card data-testid="card-activity-chart">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-sm font-medium">Portal Activity Over Time</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Skeleton className="h-64 w-full" />{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  const groupedByDate = data.reduce(
    (acc, item) => {
      if (!acc[item.date]) {
        acc[item.date] = { date: item.date };
      }
      acc[item.date][item.portalType] = (acc[item.date][item.portalType] || 0) + item.count;
      return acc;
    },
    {} as Record<string, Record<string, string | number>>,
  );

  const chartData = Object.values(groupedByDate).sort((a, b) =>
    (a.date as string).localeCompare(b.date as string),
  );

  const portalTypes = [...new Set(data.map((d) => d.portalType))];
  const colors = [
    "hsl(var(--primary))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
  ];

  return (
    <Card data-testid="card-activity-chart">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="text-sm font-medium">Portal Activity Over Time</CardTitle>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {chartData.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            {" "}
            <p>No activity data available</p>{" "}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={256}>
            {" "}
            <LineChart data={chartData}>
              {" "}
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />{" "}
              <XAxis dataKey="date" tick={{ fontSize: 12 }} className="fill-muted-foreground" />{" "}
              <YAxis tick={{ fontSize: 12 }} className="fill-muted-foreground" />{" "}
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
              />{" "}
              <Legend />{" "}
              {portalTypes.map((type, i) => (
                <Line
                  key={type}
                  type="monotone"
                  dataKey={type}
                  stroke={colors[i % colors.length]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              ))}
            </LineChart>{" "}
          </ResponsiveContainer>
        )}
      </CardContent>{" "}
    </Card>
  );
}

function RecentActivityFeed({
  data,
  isLoading,
}: {
  data: PortalActivityLog[];
  isLoading: boolean;
}) {
  const getPortalBadgeVariant = (portalType: string) => {
    switch (portalType) {
      case "admin":
        return "default";
      case "tenant":
        return "secondary";
      case "partner":
        return "outline";
      default:
        return "outline";
    }
  };

  return (
    <Card data-testid="card-recent-activity">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          {" "}
          <Activity className="h-4 w-4" /> Recent Activity
        </CardTitle>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {isLoading ? (
          <div className="space-y-3">
            {" "}
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            {" "}
            <p>No recent activity</p>{" "}
          </div>
        ) : (
          <ScrollArea className="h-80">
            {" "}
            <div className="space-y-3">
              {" "}
              {data.map((log, index) => (
                <div
                  key={log.id || index}
                  className="flex items-start gap-3 p-2 rounded-md bg-muted/50"
                  data-testid={`activity-item-${log.id || index}`}
                >
                  {" "}
                  <div className="mt-0.5">
                    {" "}
                    <Monitor className="h-4 w-4 text-muted-foreground" />{" "}
                  </div>{" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <div className="flex items-center gap-2 flex-wrap">
                      {" "}
                      <Badge variant={getPortalBadgeVariant(log.portalType)} className="text-xs">
                        {" "}
                        {log.portalType}
                      </Badge>{" "}
                      <span className="text-sm font-medium truncate">{log.action}</span>{" "}
                    </div>{" "}
                    {log.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {" "}
                        {log.description}
                      </p>
                    )}
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      {" "}
                      <Clock className="h-3 w-3" />{" "}
                      {log.occurredAt
                        ? formatDistanceToNow(new Date(log.occurredAt), { addSuffix: true })
                        : "Just now"}
                    </div>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </ScrollArea>
        )}
      </CardContent>{" "}
    </Card>
  );
}

export default function PortalAnalytics() {
  const {
    data: summary,
    isLoading: summaryLoading,
    isError: summaryError,
  } = useQuery<AnalyticsSummary>({
    queryKey: ["/api/platform/analytics/summary"],
  });

  const {
    data: eventsByType,
    isLoading: eventsLoading,
    isError: eventsError,
  } = useQuery<EventsByType[]>({
    queryKey: ["/api/platform/analytics/events-by-type"],
  });

  const {
    data: activityTimeline,
    isLoading: timelineLoading,
    isError: timelineError,
  } = useQuery<ActivityTimelineItem[]>({
    queryKey: ["/api/platform/analytics/activity-timeline"],
  });

  const {
    data: recentActivityResponse,
    isLoading: activityLoading,
    isError: activityError,
  } = useQuery<any>({
    queryKey: ["/api/platform/analytics/recent-activity"],
  });
  const recentActivity: PortalActivityLog[] = Array.isArray(recentActivityResponse)
    ? recentActivityResponse
    : (recentActivityResponse?.data ?? recentActivityResponse?.items ?? []);

  return (
    <div className="space-y-6" data-testid="page-portal-analytics">
      {" "}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="heading-portal-analytics">
            {" "}
            Portal Analytics
          </h1>{" "}
          <p className="text-muted-foreground text-sm">
            Monitor platform activity across all portals
          </p>{" "}
        </div>{" "}
      </div>{" "}
      <StatGrid columns={4}>
        {" "}
        <RoundedStatCard
          label="Active Tenants"
          value={summary?.activeTenants ?? 0}
          icon={Building2}
          isLoading={summaryLoading}
          testId="card-active-tenants"
        />{" "}
        <RoundedStatCard
          label="Partner Applications"
          value={`${summary?.partnerApplications?.pending ?? 0} / ${summary?.partnerApplications?.approved ?? 0}`}
          subtitle="Pending / Approved"
          icon={Users}
          color="text-blue-500"
          bgColor="bg-blue-500/10"
          isLoading={summaryLoading}
          testId="card-partner-applications"
        />{" "}
        <RoundedStatCard
          label="Events Processed"
          value={summary?.eventsProcessed?.last24h ?? 0}
          subtitle={`${summary?.eventsProcessed?.last7d ?? 0} in last 7 days`}
          icon={Activity}
          color="text-violet-500"
          bgColor="bg-violet-500/10"
          isLoading={summaryLoading}
          testId="card-events-processed"
        />{" "}
        <RoundedStatCard
          label="Notifications Sent"
          value={summary?.crossPortalNotificationsSent ?? 0}
          subtitle="Cross-portal notifications"
          icon={Bell}
          color="text-amber-500"
          bgColor="bg-amber-500/10"
          isLoading={summaryLoading}
          testId="card-notifications-sent"
        />{" "}
      </StatGrid>{" "}
      <div className="grid gap-4 lg:grid-cols-2">
        {" "}
        <EventsBarChart data={eventsByType ?? []} isLoading={eventsLoading} />{" "}
        <ActivityLineChart data={activityTimeline ?? []} isLoading={timelineLoading} />{" "}
      </div>{" "}
      <RecentActivityFeed data={recentActivity} isLoading={activityLoading} />{" "}
    </div>
  );
}
