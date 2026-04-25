import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { MessageSquare, CheckCircle, Search, Clock, AlertTriangle } from "lucide-react";

interface Report {
  id: number;
  report_id: string;
  category: string;
  severity: string;
  anonymous: boolean;
  status: string;
  submitted_at: string;
}

interface WhistleblowerData {
  reports: Report[];
  stats: {
    total_reports: number;
    resolved: number;
    investigating: number;
    avg_resolution_days: number;
  };
}

export default function WhistleblowerPortal() {
  const { data, isLoading, isError } = useQuery<WhistleblowerData>({
    queryKey: ["/api/whistleblower-reports"],
  });

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "critical":
        return <Badge className="bg-red-500/10 text-red-500">Critical</Badge>;
      case "high":
        return <Badge className="bg-orange-500/10 text-orange-500">High</Badge>;
      case "medium":
        return <Badge className="bg-yellow-500/10 text-yellow-500">Medium</Badge>;
      default:
        return <Badge variant="outline">{severity}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "resolved":
        return <Badge className="bg-green-500/10 text-green-500">Resolved</Badge>;
      case "investigating":
        return <Badge className="bg-yellow-500/10 text-yellow-500">Investigating</Badge>;
      case "received":
        return <Badge className="bg-blue-500/10 text-blue-500">Received</Badge>;
      case "escalated":
        return <Badge className="bg-red-500/10 text-red-500">Escalated</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="whistleblower-loading">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="whistleblower-page">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Whistleblower Portal
        </h1>{" "}
        <p className="text-muted-foreground">Anonymous compliance reporting system</p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>{" "}
            <MessageSquare className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.total_reports}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-resolved">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>{" "}
            <CheckCircle className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-green-500">{data?.stats.resolved}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-investigating">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Investigating</CardTitle>{" "}
            <Search className="h-4 w-4 text-yellow-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-yellow-500">
              {data?.stats.investigating}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-resolution">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Avg Resolution</CardTitle>{" "}
            <Clock className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.avg_resolution_days} days</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Reports</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Report ID</TableHead> <TableHead>Category</TableHead>{" "}
                <TableHead>Severity</TableHead> <TableHead>Anonymous</TableHead>{" "}
                <TableHead>Status</TableHead> <TableHead>Submitted</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {data?.reports && data.reports.length > 0 ? (
                data.reports.map((r) => (
                  <TableRow key={r.id} data-testid={`row-report-${r.id}`}>
                    {" "}
                    <TableCell className="font-mono">{r.report_id}</TableCell>{" "}
                    <TableCell>{r.category}</TableCell>{" "}
                    <TableCell>{getSeverityBadge(r.severity)}</TableCell>{" "}
                    <TableCell>
                      {r.anonymous ? (
                        <Badge variant="outline">Yes</Badge>
                      ) : (
                        <Badge variant="outline">No</Badge>
                      )}
                    </TableCell>{" "}
                    <TableCell>{getStatusBadge(r.status)}</TableCell>{" "}
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(r.submitted_at).toLocaleDateString()}
                    </TableCell>{" "}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No reports found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
