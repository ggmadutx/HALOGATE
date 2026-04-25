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
  Shield,
  CheckCircle,
  Clock,
  ArrowUpCircle,
  FileCheck,
  AlertCircle,
  Layers,
} from "lucide-react";

const approvalStatusColors: Record<string, string> = {
  approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  voting: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  proposed: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
};

const auditStatusColors: Record<string, string> = {
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  in_progress: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  pending: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
};

function ProtocolUpgradesContent({ showHeader = true }: { showHeader?: boolean }) {
  const { data, isLoading, isError } = useQuery<any>({
    queryKey: ["/api/protocol-upgrades"],
  });

  const stats = data?.stats ?? {
    tracked_protocols: 0,
    pending_upgrades: 0,
    approved: 0,
    security_audits: 0,
  };

  const upgrades = data?.upgrades ?? [];

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div data-testid="header-protocol-upgrades">
          {" "}
          <h1
            className="text-2xl font-semibold flex items-center gap-2"
            data-testid="title-protocol-upgrades"
          >
            {" "}
            <ArrowUpCircle className="h-8 w-8 text-primary" /> Protocol Upgrade Tracking
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="description-protocol-upgrades">
            Monitor
          </p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-tracked-protocols">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Tracked Protocols</p>{" "}
                <p className="text-3xl font-bold">
                  {isLoading ? <Skeleton className="h-8 w-12" /> : stats.tracked_protocols}
                </p>{" "}
              </div>{" "}
              <Layers className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-pending-upgrades">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Pending Upgrades</p>{" "}
                <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                  {" "}
                  {isLoading ? <Skeleton className="h-8 w-12" /> : stats.pending_upgrades}
                </p>{" "}
              </div>{" "}
              <Clock className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-approved-upgrades">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Approved</p>{" "}
                <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {" "}
                  {isLoading ? <Skeleton className="h-8 w-12" /> : stats.approved}
                </p>{" "}
              </div>{" "}
              <CheckCircle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-security-audits">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Security Audits</p>{" "}
                <p className="text-3xl font-bold">
                  {isLoading ? <Skeleton className="h-8 w-20" /> : stats.security_audits}
                </p>{" "}
              </div>{" "}
              <FileCheck className="h-10 w-10 text-muted-foreground/30" />{" "}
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
            <Shield className="h-5 w-5" /> Active Protocol Upgrades
          </CardTitle>{" "}
          <CardDescription>Detailed view of proposed</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Protocol Name</TableHead> <TableHead>Chain</TableHead>{" "}
                <TableHead>Upgrade Type</TableHead> <TableHead>Current Version</TableHead>{" "}
                <TableHead>Proposed Version</TableHead> <TableHead>Approval Status</TableHead>{" "}
                <TableHead>Audit Status</TableHead> <TableHead>Auditor</TableHead>{" "}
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
              ) : upgrades.length === 0 ? (
                <TableRow>
                  {" "}
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    {" "}
                    No protocol upgrades tracked
                  </TableCell>{" "}
                </TableRow>
              ) : (
                upgrades.map((upgrade: any) => (
                  <TableRow key={upgrade.id} data-testid={`row-upgrade-${upgrade.id}`}>
                    {" "}
                    <TableCell
                      className="font-medium"
                      data-testid={`text-protocol-name-${upgrade.id}`}
                    >
                      {" "}
                      {upgrade.protocol_name}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-chain-${upgrade.id}`}>
                      {" "}
                      <Badge variant="outline">{upgrade.chain}</Badge>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-upgrade-type-${upgrade.id}`}>
                      {" "}
                      {upgrade.upgrade_type}
                    </TableCell>{" "}
                    <TableCell
                      className="font-mono"
                      data-testid={`text-current-version-${upgrade.id}`}
                    >
                      {" "}
                      {upgrade.current_version}
                    </TableCell>{" "}
                    <TableCell
                      className="font-mono"
                      data-testid={`text-proposed-version-${upgrade.id}`}
                    >
                      {" "}
                      {upgrade.proposed_version}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        className={approvalStatusColors[upgrade.approval_status] || ""}
                        variant="outline"
                        data-testid={`badge-approval-${upgrade.id}`}
                      >
                        {" "}
                        {upgrade.approval_status}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        className={auditStatusColors[upgrade.security_audit_status] || ""}
                        variant="outline"
                        data-testid={`badge-audit-${upgrade.id}`}
                      >
                        {" "}
                        {upgrade.security_audit_status.replace("_", " ")}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-auditor-${upgrade.id}`}>
                      {" "}
                      {upgrade.auditor_name}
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

export default function ProtocolUpgrades() {
  return <ProtocolUpgradesContent showHeader={true} />;
}

export function ProtocolUpgradesTab() {
  return <ProtocolUpgradesContent showHeader={false} />;
}
