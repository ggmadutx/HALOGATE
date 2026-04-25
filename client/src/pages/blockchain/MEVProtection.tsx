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
import { Shield, Zap, Eye, Activity, AlertTriangle } from "lucide-react";

interface MEVEvent {
  id: number;
  event_type: string;
  chain: string;
  mev_type: string;
  extracted_value: string;
  victim_address: string;
  protection_status: string;
  risk_score: number;
  detected_at: string;
}

interface MEVData {
  events: MEVEvent[];
  stats: {
    totalBlocked: number;
    valueProtected: string;
    activeMonitors: number;
    avgRiskScore: number;
  };
}

export function MEVProtectionTab() {
  const { data, isLoading, isError } = useQuery<MEVData>({
    queryKey: ["/api/mev-protection"],
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "blocked":
        return <Badge className="bg-green-500/10 text-green-500">Blocked</Badge>;
      case "detected":
        return <Badge className="bg-yellow-500/10 text-yellow-500">Detected</Badge>;
      case "monitoring":
        return <Badge className="bg-blue-500/10 text-blue-500">Monitoring</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="mev-tab-loading">
        {" "}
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
    <div className="space-y-6" data-testid="mev-protection-tab">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-blocked">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Attacks Blocked</CardTitle>{" "}
            <Shield className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.totalBlocked}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-protected">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Value Protected</CardTitle>{" "}
            <Zap className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.valueProtected}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-monitors">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Active Monitors</CardTitle>{" "}
            <Eye className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.activeMonitors}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-risk">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Avg Risk Score</CardTitle>{" "}
            <Activity className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.avgRiskScore}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>MEV Events</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Type</TableHead> <TableHead>Chain</TableHead>{" "}
                <TableHead>MEV Type</TableHead> <TableHead>Extracted</TableHead>{" "}
                <TableHead>Victim</TableHead> <TableHead>Status</TableHead>{" "}
                <TableHead>Risk</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {data?.events && data.events.length > 0 ? (
                data.events.map((event) => (
                  <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
                    {" "}
                    <TableCell>{event.event_type}</TableCell> <TableCell>{event.chain}</TableCell>{" "}
                    <TableCell>{event.mev_type}</TableCell>{" "}
                    <TableCell className="font-mono">{event.extracted_value}</TableCell>{" "}
                    <TableCell className="font-mono text-xs">{event.victim_address}</TableCell>{" "}
                    <TableCell>{getStatusBadge(event.protection_status)}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant={event.risk_score > 70 ? "destructive" : "outline"}>
                        {event.risk_score}
                      </Badge>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No MEV events found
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

export default function MEVProtection() {
  const { data, isLoading, isError } = useQuery<MEVData>({
    queryKey: ["/api/mev-protection"],
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "blocked":
        return <Badge className="bg-green-500/10 text-green-500">Blocked</Badge>;
      case "detected":
        return <Badge className="bg-yellow-500/10 text-yellow-500">Detected</Badge>;
      case "monitoring":
        return <Badge className="bg-blue-500/10 text-blue-500">Monitoring</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="mev-protection-loading">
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
    <div className="space-y-6" data-testid="mev-protection-page">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          MEV Protection Compliance
        </h1>{" "}
        <p className="text-muted-foreground">Monitor and prevent MEV extraction attacks</p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-blocked">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Attacks Blocked</CardTitle>{" "}
            <Shield className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.totalBlocked}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-protected">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Value Protected</CardTitle>{" "}
            <Zap className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.valueProtected}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-monitors">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Active Monitors</CardTitle>{" "}
            <Eye className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.activeMonitors}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-risk">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Avg Risk Score</CardTitle>{" "}
            <Activity className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.avgRiskScore}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>MEV Events</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Type</TableHead> <TableHead>Chain</TableHead>{" "}
                <TableHead>MEV Type</TableHead> <TableHead>Extracted</TableHead>{" "}
                <TableHead>Victim</TableHead> <TableHead>Status</TableHead>{" "}
                <TableHead>Risk</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {data?.events && data.events.length > 0 ? (
                data.events.map((event) => (
                  <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
                    {" "}
                    <TableCell>{event.event_type}</TableCell> <TableCell>{event.chain}</TableCell>{" "}
                    <TableCell>{event.mev_type}</TableCell>{" "}
                    <TableCell className="font-mono">{event.extracted_value}</TableCell>{" "}
                    <TableCell className="font-mono text-xs">{event.victim_address}</TableCell>{" "}
                    <TableCell>{getStatusBadge(event.protection_status)}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant={event.risk_score > 70 ? "destructive" : "outline"}>
                        {event.risk_score}
                      </Badge>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No MEV events found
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
