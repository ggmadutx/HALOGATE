import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  XOctagon,
  TrendingUp,
  Timer,
  Calendar,
  ChevronRight,
} from "lucide-react";
import { format } from "date-fns";
import type { DsarRequest } from "@shared/schema";

interface SLAStatus {
  summary: {
    onTrack: number;
    atRisk: number;
    breached: number;
    completed: number;
    total: number;
  };
  avgResponseDays: number;
  atRiskDsars: (DsarRequest & { daysRemaining: number })[];
  breachedDsars: (DsarRequest & { daysRemaining: number })[];
}

const JURISDICTION_CONFIG: Record<string, { label: string; days: number }> = {
  gdpr: { label: "GDPR", days: 30 },
  uk_gdpr: { label: "UK GDPR", days: 30 },
  ccpa: { label: "CCPA", days: 45 },
  cpra: { label: "CPRA", days: 45 },
  lgpd: { label: "LGPD", days: 15 },
  pipl: { label: "PIPL", days: 15 },
  vcdpa: { label: "VCDPA", days: 45 },
  cpa: { label: "CPA", days: 45 },
  ctdpa: { label: "CTDPA", days: 45 },
  ucpa: { label: "UCPA", days: 45 },
  ndpa: { label: "NDPA (Nigeria)", days: 30 },
  "ke-dpa": { label: "KE-DPA (Kenya)", days: 30 },
  popia: { label: "POPIA (South Africa)", days: 30 },
  "gh-dpa": { label: "GH-DPA (Ghana)", days: 30 },
  other: { label: "Other", days: 30 },
};

interface DSARSLATrackerProps {
  compact?: boolean;
  onDsarClick?: (dsar: DsarRequest) => void;
}

export function DSARSLATracker({ compact = false, onDsarClick }: DSARSLATrackerProps) {
  const { data: slaStatus, isLoading } = useQuery<SLAStatus>({
    queryKey: ["/api/dsar/sla-status"],
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!slaStatus) {
    return null;
  }

  const { summary, avgResponseDays, atRiskDsars, breachedDsars } = slaStatus;
  const activeTotal = summary.total - summary.completed;
  const onTrackPercent = activeTotal > 0 ? (summary.onTrack / activeTotal) * 100 : 100;

  if (compact) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Timer className="h-5 w-5" />
            SLA Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className="text-center p-3 rounded-md bg-green-500/10"
                  data-testid="stat-on-track"
                >
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {summary.onTrack}
                  </div>
                  <div className="text-xs text-muted-foreground">On Track</div>
                </div>
              </TooltipTrigger>
              <TooltipContent>DSARs with more than 3 days remaining</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className="text-center p-3 rounded-md bg-amber-500/10"
                  data-testid="stat-at-risk"
                >
                  <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                    {summary.atRisk}
                  </div>
                  <div className="text-xs text-muted-foreground">At Risk</div>
                </div>
              </TooltipTrigger>
              <TooltipContent>DSARs with 3 or fewer days remaining</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className="text-center p-3 rounded-md bg-red-500/10"
                  data-testid="stat-breached"
                >
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {summary.breached}
                  </div>
                  <div className="text-xs text-muted-foreground">Breached</div>
                </div>
              </TooltipTrigger>
              <TooltipContent>DSARs past their deadline</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <div className="text-center p-3 rounded-md bg-muted" data-testid="stat-completed">
                  <div className="text-2xl font-bold">{summary.completed}</div>
                  <div className="text-xs text-muted-foreground">Completed</div>
                </div>
              </TooltipTrigger>
              <TooltipContent>Successfully closed DSARs</TooltipContent>
            </Tooltip>
          </div>

          {(atRiskDsars.length > 0 || breachedDsars.length > 0) && (
            <div className="mt-4 pt-4 border-t">
              <div className="text-sm font-medium mb-2 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Urgent Attention Required
              </div>
              <div className="space-y-2">
                {breachedDsars.slice(0, 2).map((dsar) => (
                  <div
                    key={dsar.id}
                    className="flex items-center justify-between p-2 rounded-md bg-red-500/10 cursor-pointer hover-elevate"
                    onClick={() => onDsarClick?.(dsar)}
                    data-testid={`alert-breached-${dsar.id}`}
                  >
                    <span className="text-sm font-medium">{dsar.ticketNumber}</span>
                    <Badge variant="destructive" className="text-xs">
                      {Math.abs(dsar.daysRemaining)}d overdue
                    </Badge>
                  </div>
                ))}
                {atRiskDsars.slice(0, 2).map((dsar) => (
                  <div
                    key={dsar.id}
                    className="flex items-center justify-between p-2 rounded-md bg-amber-500/10 cursor-pointer hover-elevate"
                    onClick={() => onDsarClick?.(dsar)}
                    data-testid={`alert-at-risk-${dsar.id}`}
                  >
                    <span className="text-sm font-medium">{dsar.ticketNumber}</span>
                    <Badge variant="secondary" className="text-xs">
                      {dsar.daysRemaining}d left
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Timer className="h-5 w-5" />
          SLA Compliance Tracker
        </CardTitle>
        <CardDescription>
          Monitor DSAR response times and regulatory deadline compliance
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="col-span-2 lg:col-span-1 p-4 rounded-md border" data-testid="stat-total">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Total Active</span>
            </div>
            <div className="text-3xl font-bold">{activeTotal}</div>
            <div className="text-xs text-muted-foreground mt-1">
              {summary.total} total, {summary.completed} completed
            </div>
          </div>

          <div
            className="p-4 rounded-md bg-green-500/10 border border-green-500/20"
            data-testid="stat-on-track-full"
          >
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
              <span className="text-sm text-green-600 dark:text-green-400">On Track</span>
            </div>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">
              {summary.onTrack}
            </div>
          </div>

          <div
            className="p-4 rounded-md bg-amber-500/10 border border-amber-500/20"
            data-testid="stat-at-risk-full"
          >
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span className="text-sm text-amber-600 dark:text-amber-400">At Risk</span>
            </div>
            <div className="text-3xl font-bold text-amber-600 dark:text-amber-400">
              {summary.atRisk}
            </div>
          </div>

          <div
            className="p-4 rounded-md bg-red-500/10 border border-red-500/20"
            data-testid="stat-breached-full"
          >
            <div className="flex items-center gap-2 mb-2">
              <XOctagon className="h-4 w-4 text-red-600 dark:text-red-400" />
              <span className="text-sm text-red-600 dark:text-red-400">Breached</span>
            </div>
            <div className="text-3xl font-bold text-red-600 dark:text-red-400">
              {summary.breached}
            </div>
          </div>

          <div className="p-4 rounded-md border" data-testid="stat-avg-response">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Avg Response</span>
            </div>
            <div className="text-3xl font-bold">{avgResponseDays}</div>
            <div className="text-xs text-muted-foreground mt-1">days to complete</div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">SLA Compliance Rate</span>
            <span className="text-sm text-muted-foreground">
              {Math.round(onTrackPercent)}% on track
            </span>
          </div>
          <Progress value={onTrackPercent} className="h-2" />
        </div>

        {breachedDsars.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-3 flex items-center gap-2 text-red-600 dark:text-red-400">
              <XOctagon className="h-4 w-4" />
              Breached Deadlines ({breachedDsars.length})
            </h4>
            <ScrollArea className="h-[200px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Jurisdiction</TableHead>
                    <TableHead>Overdue By</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {breachedDsars.map((dsar) => {
                    const jurisdiction =
                      JURISDICTION_CONFIG[(dsar.jurisdiction || "gdpr").toLowerCase()];
                    return (
                      <TableRow
                        key={dsar.id}
                        className="cursor-pointer"
                        onClick={() => onDsarClick?.(dsar)}
                        data-testid={`row-breached-${dsar.id}`}
                      >
                        <TableCell className="font-medium">{dsar.ticketNumber}</TableCell>
                        <TableCell className="capitalize">{dsar.type}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {jurisdiction?.label || dsar.jurisdiction}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-red-600 dark:text-red-400 font-medium">
                            {Math.abs(dsar.daysRemaining)} days
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {dsar.createdAt && format(new Date(dsar.createdAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>
        )}

        {atRiskDsars.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-3 flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-4 w-4" />
              At Risk - Approaching Deadline ({atRiskDsars.length})
            </h4>
            <ScrollArea className="h-[200px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Jurisdiction</TableHead>
                    <TableHead>Days Remaining</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {atRiskDsars.map((dsar) => {
                    const jurisdiction =
                      JURISDICTION_CONFIG[(dsar.jurisdiction || "gdpr").toLowerCase()];
                    return (
                      <TableRow
                        key={dsar.id}
                        className="cursor-pointer"
                        onClick={() => onDsarClick?.(dsar)}
                        data-testid={`row-at-risk-${dsar.id}`}
                      >
                        <TableCell className="font-medium">{dsar.ticketNumber}</TableCell>
                        <TableCell className="capitalize">{dsar.type}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {jurisdiction?.label || dsar.jurisdiction}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-amber-600 dark:text-amber-400 font-medium">
                            {dsar.daysRemaining} days
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {dsar.createdAt && format(new Date(dsar.createdAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>
        )}

        {breachedDsars.length === 0 && atRiskDsars.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-green-500 opacity-50" />
            <p className="text-sm font-medium">All DSARs are on track</p>
            <p className="text-xs">No immediate SLA concerns at this time</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
