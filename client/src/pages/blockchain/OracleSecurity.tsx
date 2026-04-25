import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Activity,
  AlertTriangle,
  Shield,
  CheckCircle,
  Database,
  BarChart3,
  Clock,
  Zap,
} from "lucide-react";

const riskLevelColors: Record<string, string> = {
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const statusColors: Record<string, string> = {
  resolved: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  active: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  investigating: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  healthy: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  monitoring: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  alert: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

function OracleSecurityContent({ showHeader = true }: { showHeader?: boolean }) {
  const { data, isLoading, isError } = useQuery<any>({
    queryKey: ["/api/oracle-security"],
  });

  const stats = data?.stats ?? {
    monitored_feeds: 0,
    healthy: 0,
    alerts: 0,
    avg_uptime: 0,
  };

  const events = data?.events ?? [];

  const uptimeValue =
    typeof stats.avg_uptime === "string" ? stats.avg_uptime : `${stats.avg_uptime}%`;

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div data-testid="header-oracle-security">
          {" "}
          <h1
            className="text-2xl font-semibold flex items-center gap-2"
            data-testid="title-oracle-security"
          >
            {" "}
            <Database className="h-8 w-8 text-primary" /> Oracle Security Monitoring
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="description-oracle-security">
            Real-time monitoring of price feeds and
          </p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-monitored-feeds">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Monitored Feeds</p>{" "}
                <p className="text-3xl font-bold">
                  {isLoading ? <Skeleton className="h-8 w-12" /> : stats.monitored_feeds}
                </p>{" "}
              </div>{" "}
              <Activity className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-healthy-feeds">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Healthy Feeds</p>{" "}
                <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {" "}
                  {isLoading ? <Skeleton className="h-8 w-12" /> : stats.healthy}
                </p>{" "}
              </div>{" "}
              <CheckCircle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-active-alerts">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Active Alerts</p>{" "}
                <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                  {" "}
                  {isLoading ? <Skeleton className="h-8 w-12" /> : stats.alerts}
                </p>{" "}
              </div>{" "}
              <AlertTriangle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-avg-uptime">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Avg Uptime</p>{" "}
                <p className="text-3xl font-bold">
                  {isLoading ? <Skeleton className="h-8 w-20" /> : uptimeValue}
                </p>{" "}
              </div>{" "}
              <BarChart3 className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Shield className="h-5 w-5" /> Recent Oracle Events
          </CardTitle>{" "}
          <CardDescription>Detailed log of price update anomalies</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Provider</TableHead> <TableHead>Feed</TableHead>{" "}
                <TableHead>Chain</TableHead> <TableHead>Event Type</TableHead>{" "}
                <TableHead className="text-right">Deviation</TableHead>{" "}
                <TableHead className="text-right">Confidence</TableHead>{" "}
                <TableHead>Risk Level</TableHead> <TableHead>Status</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {" "}
                    {Array.from({ length: 8 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : events.length === 0 ? (
                <TableRow>
                  {" "}
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    {" "}
                    No oracle events detected
                  </TableCell>{" "}
                </TableRow>
              ) : (
                events.map((event: any) => (
                  <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
                    {" "}
                    <TableCell className="font-medium" data-testid={`text-provider-${event.id}`}>
                      {" "}
                      {event.oracle_provider}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-feed-${event.id}`}> {event.feed_name}</TableCell>{" "}
                    <TableCell data-testid={`text-chain-${event.id}`}>
                      {" "}
                      <Badge variant="outline">{event.chain}</Badge>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-type-${event.id}`}>
                      {" "}
                      <span className="flex items-center gap-1">
                        {" "}
                        {event.event_type === "deviation" && (
                          <Zap className="h-3 w-3 text-yellow-500" />
                        )}
                        {event.event_type === "manipulation_attempt" && (
                          <Shield className="h-3 w-3 text-red-500" />
                        )}
                        {String(event.event_type).replace("_", " ")}
                      </span>{" "}
                    </TableCell>{" "}
                    <TableCell
                      className="text-right font-mono"
                      data-testid={`text-deviation-${event.id}`}
                    >
                      {" "}
                      {event.deviation_percentage > 0
                        ? `+${event.deviation_percentage}%`
                        : `${event.deviation_percentage}%`}
                    </TableCell>{" "}
                    <TableCell
                      className="text-right font-mono"
                      data-testid={`text-confidence-${event.id}`}
                    >
                      {" "}
                      {event.manipulation_confidence}%
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        className={riskLevelColors[event.risk_level] || riskLevelColors.low}
                        variant="outline"
                        data-testid={`badge-risk-${event.id}`}
                      >
                        {" "}
                        {event.risk_level}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        className={statusColors[event.status] || statusColors.healthy}
                        variant="outline"
                        data-testid={`badge-status-${event.id}`}
                      >
                        {" "}
                        {formatStatus(event.status)}
                      </Badge>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))
              )}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

export default function OracleSecurity() {
  return <OracleSecurityContent showHeader={true} />;
}

export function OracleSecurityTab() {
  return <OracleSecurityContent showHeader={false} />;
}
