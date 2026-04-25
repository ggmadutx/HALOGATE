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
import { Shield, Vote, FileText, Percent, AlertTriangle } from "lucide-react";

interface GovernanceEvent {
  id: number;
  dao_name: string;
  chain: string;
  attack_type: string;
  proposal_id: string;
  voting_power_concentrated: number;
  prevention_status: string;
  detected_at: string;
}

interface GovernanceData {
  events: GovernanceEvent[];
  stats: {
    daos_monitored: number;
    attacks_blocked: number;
    active_proposals: number;
    avg_voting_power: number;
  };
}

function GovernanceAttacksContent({ showHeader = true }: { showHeader?: boolean }) {
  const { data, isLoading, isError } = useQuery<GovernanceData>({
    queryKey: ["/api/governance-attacks"],
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "blocked":
        return <Badge className="bg-green-500/10 text-green-500">Blocked</Badge>;
      case "detected":
        return <Badge className="bg-yellow-500/10 text-yellow-500">Detected</Badge>;
      case "investigating":
        return <Badge className="bg-orange-500/10 text-orange-500">Investigating</Badge>;
      case "monitoring":
        return <Badge className="bg-blue-500/10 text-blue-500">Monitoring</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className={`${showHeader ? "p-6 " : ""}space-y-6`} data-testid="governance-loading">
        {" "}
        {showHeader && <Skeleton className="h-8 w-64" />}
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
    <div className={`${showHeader ? "p-6 " : ""}space-y-6`} data-testid="governance-attacks-page">
      {" "}
      {showHeader && (
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Governance Attack Prevention
          </h1>{" "}
          <p className="text-muted-foreground">Monitor and prevent DAO governance attacks</p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-daos">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">DAOs Monitored</CardTitle>{" "}
            <Shield className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.daos_monitored}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-blocked">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Attacks Blocked</CardTitle>{" "}
            <Shield className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-green-500">
              {data?.stats.attacks_blocked}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-proposals">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Active Proposals</CardTitle>{" "}
            <FileText className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.active_proposals}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-voting">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Avg Voting Power</CardTitle>{" "}
            <Percent className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.avg_voting_power}%</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Attack Events</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>DAO</TableHead> <TableHead>Chain</TableHead>{" "}
                <TableHead>Attack Type</TableHead> <TableHead>Proposal</TableHead>{" "}
                <TableHead>Voting Power</TableHead> <TableHead>Status</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {data?.events && data.events.length > 0 ? (
                data.events.map((e) => (
                  <TableRow key={e.id} data-testid={`row-event-${e.id}`}>
                    {" "}
                    <TableCell className="font-medium">{e.dao_name}</TableCell>{" "}
                    <TableCell>{e.chain}</TableCell>{" "}
                    <TableCell>
                      <Badge variant="outline">{e.attack_type.replace(/_/g, " ")}</Badge>
                    </TableCell>{" "}
                    <TableCell className="font-mono">#{e.proposal_id}</TableCell>{" "}
                    <TableCell>
                      <Badge variant={e.voting_power_concentrated > 50 ? "destructive" : "outline"}>
                        {e.voting_power_concentrated}%
                      </Badge>
                    </TableCell>{" "}
                    <TableCell>{getStatusBadge(e.prevention_status)}</TableCell>{" "}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No governance events found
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

export default function GovernanceAttacks() {
  return <GovernanceAttacksContent showHeader={true} />;
}

export function GovernanceAttacksTab() {
  return <GovernanceAttacksContent showHeader={false} />;
}
