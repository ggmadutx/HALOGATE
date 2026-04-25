import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Anchor,
  Shield,
  CheckCircle2,
  Clock,
  ExternalLink,
  Users,
  FileCheck,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Link } from "wouter";

interface ClientAnchorSummary {
  orgId: string;
  orgName: string;
  lastAnchorTimestamp: string | null;
  totalItemsAnchored: number;
  pendingItems: number;
  integrityStatus: "healthy" | "pending" | "no_anchors";
}

interface PartnerAnchorSummaryResponse {
  totalClients: number;
  clientsWithActiveAnchoring: number;
  totalEvidenceItems: number;
  totalAnchors: number;
  anchorCadence: string;
  clients: ClientAnchorSummary[];
}

export default function PartnerEvidenceAnchoring() {
  const { data, isLoading, isError, refetch, isRefetching } =
    useQuery<PartnerAnchorSummaryResponse>({
      queryKey: ["/api/verification/partner/anchor-summary"],
    });

  const statusBadge = (status: string) => {
    switch (status) {
      case "healthy":
        return (
          <Badge variant="default" data-testid="badge-status-healthy">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Healthy
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="secondary" data-testid="badge-status-pending">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" data-testid="badge-status-none">
            <AlertCircle className="h-3 w-3 mr-1" />
            No Anchors
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Evidence Anchoring
          </h1>{" "}
          <p className="text-muted-foreground text-sm mt-1">
            Cross-client Bitcoin anchoring overview
          </p>{" "}
        </div>{" "}
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isRefetching}
          data-testid="button-refresh"
        >
          {" "}
          <RefreshCw className={`h-4 w-4 mr-2 ${isRefetching ? "animate-spin" : ""}`} /> Refresh
        </Button>{" "}
      </div>{" "}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              {" "}
              <CardHeader className="pb-2">
                {" "}
                <Skeleton className="h-4 w-24" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Skeleton className="h-8 w-16" />{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>
      ) : isError ? (
        <div
          className="flex items-center justify-center gap-2 py-12 text-destructive"
          data-testid="error-anchor-data"
        >
          {" "}
          <AlertCircle className="h-5 w-5 shrink-0" />{" "}
          <span className="text-sm">Failed to load anchoring data. Please try again.</span>{" "}
        </div>
      ) : (
        <>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
                {" "}
                <CardTitle className="text-sm font-medium">Active Clients</CardTitle>{" "}
                <Users className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-active-clients">
                  {" "}
                  {data?.clientsWithActiveAnchoring ?? 0}
                </div>{" "}
                <p className="text-xs text-muted-foreground mt-1">
                  {" "}
                  of {data?.totalClients ?? 0} total clients
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
                {" "}
                <CardTitle className="text-sm font-medium">Evidence Items</CardTitle>{" "}
                <FileCheck className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-total-evidence">
                  {" "}
                  {data?.totalEvidenceItems ?? 0}
                </div>{" "}
                <p className="text-xs text-muted-foreground mt-1"> Total items anchored</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
                {" "}
                <CardTitle className="text-sm font-medium">Bitcoin Anchors</CardTitle>{" "}
                <Anchor className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-total-anchors">
                  {" "}
                  {data?.totalAnchors ?? 0}
                </div>{" "}
                <p className="text-xs text-muted-foreground mt-1"> Total on-chain anchors</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
                {" "}
                <CardTitle className="text-sm font-medium">Anchor Cadence</CardTitle>{" "}
                <Clock className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold capitalize" data-testid="text-cadence">
                  {" "}
                  {data?.anchorCadence ?? "Daily"}
                </div>{" "}
                <p className="text-xs text-muted-foreground mt-1"> Batching frequency</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Shield className="h-5 w-5" /> Per-Client Breakdown
              </CardTitle>{" "}
              <CardDescription>Anchoring status and evidence integrity</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {data?.clients && data.clients.length > 0 ? (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Client</TableHead> <TableHead>Last Anchor</TableHead>{" "}
                      <TableHead className="text-right">Items Anchored</TableHead>{" "}
                      <TableHead className="text-right">Pending</TableHead>{" "}
                      <TableHead>Integrity</TableHead>{" "}
                      <TableHead className="text-right">Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {data.clients.map((client) => (
                      <TableRow key={client.orgId} data-testid={`row-client-${client.orgId}`}>
                        {" "}
                        <TableCell
                          className="font-medium"
                          data-testid={`text-client-name-${client.orgId}`}
                        >
                          {" "}
                          {client.orgName}
                        </TableCell>{" "}
                        <TableCell data-testid={`text-last-anchor-${client.orgId}`}>
                          {" "}
                          {client.lastAnchorTimestamp
                            ? new Date(client.lastAnchorTimestamp).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "Never"}
                        </TableCell>{" "}
                        <TableCell
                          className="text-right"
                          data-testid={`text-items-anchored-${client.orgId}`}
                        >
                          {" "}
                          {client.totalItemsAnchored}
                        </TableCell>{" "}
                        <TableCell
                          className="text-right"
                          data-testid={`text-pending-${client.orgId}`}
                        >
                          {" "}
                          {client.pendingItems}
                        </TableCell>{" "}
                        <TableCell> {statusBadge(client.integrityStatus)}</TableCell>{" "}
                        <TableCell className="text-right">
                          {" "}
                          <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            data-testid={`button-view-client-${client.orgId}`}
                          >
                            <Link href={`/partners/client-health?client=${client.orgId}`}>
                              {" "}
                              <ExternalLink className="h-4 w-4 mr-1" /> View
                            </Link>
                          </Button>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <Anchor className="h-12 w-12 mx-auto mb-4 opacity-30" />{" "}
                  <p className="text-sm">No client anchoring data available yet.</p>{" "}
                  <p className="text-xs mt-1">
                    {" "}
                    Client evidence will appear here once they begin anchoring documents.
                  </p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </>
      )}
    </div>
  );
}
