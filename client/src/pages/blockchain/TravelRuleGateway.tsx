import { useState } from "react";
import { useLocation } from "wouter";
import { useTabUrl } from "@/hooks/use-tab-url";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowRightLeft,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle,
  Clock,
  Send,
  XCircle,
  AlertCircle,
  Link2,
  Shield,
  Wallet,
  Users,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Info,
  Globe,
} from "lucide-react";
import { format } from "date-fns";

const JURISDICTION_THRESHOLDS = [
  {
    jurisdiction: "European Union",
    currency: "EUR",
    threshold: 0,
    notes: "No de minimis threshold under TFR",
  },
  {
    jurisdiction: "United States",
    currency: "USD",
    threshold: 3000,
    notes: "FinCEN Travel Rule threshold",
  },
  {
    jurisdiction: "United Kingdom",
    currency: "GBP",
    threshold: 1000,
    notes: "FCA crypto travel rule",
  },
  {
    jurisdiction: "Singapore",
    currency: "SGD",
    threshold: 1500,
    notes: "MAS Payment Services Act",
  },
  {
    jurisdiction: "Japan",
    currency: "JPY",
    threshold: 100000,
    notes: "JFSA travel rule (approx. $750)",
  },
  {
    jurisdiction: "South Korea",
    currency: "KRW",
    threshold: 1000000,
    notes: "FSC regulation (approx. $750)",
  },
  { jurisdiction: "Switzerland", currency: "CHF", threshold: 1000, notes: "FINMA guidance" },
  { jurisdiction: "Canada", currency: "CAD", threshold: 1000, notes: "FINTRAC amendments" },
  {
    jurisdiction: "South Africa",
    currency: "ZAR",
    threshold: 25000,
    notes: "FIC Act / FSCA crypto declaration",
  },
  {
    jurisdiction: "Nigeria",
    currency: "NGN",
    threshold: 0,
    notes: "SEC ARIP / NFIU travel rule — no de minimis",
  },
  {
    jurisdiction: "Kenya",
    currency: "KES",
    threshold: 0,
    notes: "FRC / VASP Act 2025 — no threshold specified",
  },
  {
    jurisdiction: "Ghana",
    currency: "GHS",
    threshold: 0,
    notes: "FIC Ghana / SEC Guidelines — no de minimis threshold",
  },
];

interface Transfer {
  id: string;
  transferId: string;
  direction: "inbound" | "outbound";
  amount: string;
  currency: string;
  originator: string;
  beneficiary: string;
  counterpartyVasp: string;
  protocol: "TRISA" | "Notabene" | "Sygna" | "OpenVASP";
  status: "pending" | "sent" | "received" | "verified" | "failed";
  selfHostedWallet: boolean;
  createdAt: string;
}

interface VaspConnection {
  id: number;
  vaspName: string;
  vaspDid: string;
  protocol: "TRISA" | "Notabene" | "Sygna" | "OpenVASP";
  connectionStatus: "active" | "pending" | "inactive" | "suspended";
  lastSyncAt: string | null;
  successfulTransfers: number;
  failedTransfers: number;
}

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  pending: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  sent: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  received: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  verified: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  failed: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  active: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  inactive: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
  suspended: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
  },
};

const PROTOCOL_COLORS: Record<string, { bg: string; text: string }> = {
  TRISA: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  Notabene: {
    bg: "bg-purple-500/10 dark:bg-purple-500/20",
    text: "text-purple-700 dark:text-purple-400",
  },
  Sygna: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
  },
  OpenVASP: { bg: "bg-teal-500/10 dark:bg-teal-500/20", text: "text-teal-700 dark:text-teal-400" },
};

function StatusBadge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.pending;
  const getIcon = () => {
    switch (status) {
      case "verified":
        return <CheckCircle className="h-3 w-3 mr-1" />;
      case "sent":
        return <Send className="h-3 w-3 mr-1" />;
      case "received":
        return <ArrowDownLeft className="h-3 w-3 mr-1" />;
      case "failed":
        return <XCircle className="h-3 w-3 mr-1" />;
      case "active":
        return <CheckCircle className="h-3 w-3 mr-1" />;
      case "inactive":
        return <AlertCircle className="h-3 w-3 mr-1" />;
      default:
        return <Clock className="h-3 w-3 mr-1" />;
    }
  };

  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} capitalize`}
      data-testid={`badge-status-${status}`}
    >
      {" "}
      {getIcon()}
      {status}
    </Badge>
  );
}

function ProtocolBadge({ protocol }: { protocol: string }) {
  const colors = PROTOCOL_COLORS[protocol] || PROTOCOL_COLORS.TRISA;
  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text}`}
      data-testid={`badge-protocol-${protocol}`}
    >
      {" "}
      {protocol}
    </Badge>
  );
}

function DirectionBadge({ direction }: { direction: "inbound" | "outbound" }) {
  if (direction === "inbound") {
    return (
      <Badge
        variant="outline"
        className="bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400"
      >
        {" "}
        <ArrowDownLeft className="h-3 w-3 mr-1" /> Inbound
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400"
    >
      {" "}
      <ArrowUpRight className="h-3 w-3 mr-1" /> Outbound
    </Badge>
  );
}

export default function TravelRuleGateway() {
  const [location] = useLocation();
  const [activeTab, setActiveTab] = useTabUrl(location, "transfers", ["transfers", "connections"]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showOverview, setShowOverview] = useState(false);

  const {
    data: transfersData,
    isLoading: transfersLoading,
    isError: transfersError,
  } = useQuery<{ transfers: Transfer[]; total: number }>({
    queryKey: ["/api/travel-rule/transfers"],
  });

  const {
    data: connectionsData,
    isLoading: connectionsLoading,
    isError: connectionsError,
  } = useQuery<{ connections: VaspConnection[]; total: number }>({
    queryKey: ["/api/travel-rule/vasp-connections"],
  });

  const transfers = transfersData?.transfers || [];
  const connections = connectionsData?.connections || [];

  const filteredTransfers =
    statusFilter === "all" ? transfers : transfers.filter((t) => t.status === statusFilter);

  const stats = {
    total: transfers.length,
    verified: transfers.filter((t) => t.status === "verified").length,
    verifiedRate:
      transfers.length > 0
        ? Math.round(
            (transfers.filter((t) => t.status === "verified").length / transfers.length) * 100,
          )
        : 0,
    connectedVasps: connections.filter((c) => c.connectionStatus === "active").length,
    selfHostedWallet: transfers.filter((t) => t.selfHostedWallet).length,
  };

  return (
    <div className="space-y-6">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">
          Travel Rule Gateway
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="text-page-description">
          FATF Travel Rule compliance for virtual
        </p>{" "}
      </div>{" "}
      <Card data-testid="card-travel-rule-overview">
        {" "}
        <CardHeader
          className="cursor-pointer"
          onClick={() => setShowOverview(!showOverview)}
          data-testid="button-toggle-overview"
        >
          {" "}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Info className="h-5 w-5 text-muted-foreground" />{" "}
              <CardTitle className="text-base">Learn about the Travel Rule</CardTitle>{" "}
            </div>{" "}
            <Button
              variant="ghost"
              size="icon"
              data-testid="button-expand-overview"
              aria-label="Expand"
              onClick={() => setShowOverview(!showOverview)}
            >
              {" "}
              {showOverview ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>{" "}
          </div>{" "}
          {!showOverview && (
            <CardDescription>FATF Recommendation 16 requires VASPs to</CardDescription>
          )}
        </CardHeader>{" "}
        {showOverview && (
          <CardContent className="space-y-4" data-testid="overview-content">
            {" "}
            <div className="space-y-3 text-sm">
              {" "}
              <div>
                {" "}
                <h4 className="font-medium mb-1">What is the Travel Rule?</h4>{" "}
                <p className="text-muted-foreground">
                  FATF Recommendation 16 (the "Travel Rule")
                </p>{" "}
              </div>{" "}
              <div>
                {" "}
                <h4 className="font-medium mb-1">Key Compliance Requirements</h4>{" "}
                <ul className="text-muted-foreground space-y-1 list-disc list-inside">
                  {" "}
                  <li>
                    Collect and verify originator/beneficiary identity (name, account, address)
                  </li>{" "}
                  <li>Transmit required data to counterparty VASPs before or during transfer</li>{" "}
                  <li>Screen transfers against sanctions lists and risk indicators</li>{" "}
                  <li>Maintain records of all travel rule messages for audit purposes</li>{" "}
                  <li>Implement self-hosted/unhosted wallet verification workflows</li>{" "}
                </ul>{" "}
              </div>{" "}
              <div>
                {" "}
                <h4 className="font-medium mb-1">Supported Protocols</h4>{" "}
                <div className="flex flex-wrap gap-2">
                  {" "}
                  <Badge
                    variant="outline"
                    className="bg-blue-500/10 text-blue-700 dark:text-blue-400"
                  >
                    TRISA
                  </Badge>{" "}
                  <Badge
                    variant="outline"
                    className="bg-purple-500/10 text-purple-700 dark:text-purple-400"
                  >
                    Notabene
                  </Badge>{" "}
                  <Badge
                    variant="outline"
                    className="bg-orange-500/10 text-orange-700 dark:text-orange-400"
                  >
                    Sygna Bridge
                  </Badge>{" "}
                  <Badge
                    variant="outline"
                    className="bg-teal-500/10 text-teal-700 dark:text-teal-400"
                  >
                    OpenVASP
                  </Badge>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <div>
              {" "}
              <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                {" "}
                <Globe className="h-4 w-4" /> Jurisdiction Thresholds
              </h4>{" "}
              <div className="rounded-md border">
                {" "}
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Jurisdiction</TableHead> <TableHead>Currency</TableHead>{" "}
                      <TableHead className="text-right">Threshold</TableHead>{" "}
                      <TableHead className="hidden md:table-cell">Notes</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {JURISDICTION_THRESHOLDS.map((jt) => (
                      <TableRow key={jt.jurisdiction}>
                        {" "}
                        <TableCell className="font-medium">{jt.jurisdiction}</TableCell>{" "}
                        <TableCell>{jt.currency}</TableCell>{" "}
                        <TableCell className="text-right">
                          {" "}
                          {jt.threshold === 0 ? (
                            <Badge
                              variant="outline"
                              className="bg-red-500/10 text-red-700 dark:text-red-400"
                            >
                              No threshold
                            </Badge>
                          ) : (
                            jt.threshold.toLocaleString()
                          )}
                        </TableCell>{" "}
                        <TableCell className="hidden md:table-cell text-muted-foreground text-xs">
                          {jt.notes}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>
        )}
      </Card>{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card data-testid="card-stat-total">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Transfers</CardTitle>{" "}
            <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-stat-total">
              {stats.total}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Travel rule messages</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stat-verified">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Verified Rate</CardTitle>{" "}
            <TrendingUp className="h-4 w-4 text-green-600" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-stat-verified">
              {stats.verifiedRate}%
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {stats.verified} verified transfers
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stat-vasps">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Connected VASPs</CardTitle>{" "}
            <Users className="h-4 w-4 text-blue-600" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-stat-vasps">
              {stats.connectedVasps}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Active connections</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stat-selfhosted">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Self-Hosted Wallets</CardTitle>{" "}
            <Wallet className="h-4 w-4 text-orange-600" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-stat-selfhosted">
              {stats.selfHostedWallet}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Unhosted wallet transfers</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="transfers" data-testid="tab-transfers">
            {" "}
            <ArrowRightLeft className="h-4 w-4 mr-2" /> Transfers
          </TabsTrigger>{" "}
          <TabsTrigger value="connections" data-testid="tab-connections">
            {" "}
            <Link2 className="h-4 w-4 mr-2" /> VASP Connections
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="transfers" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 space-y-0 pb-4">
              {" "}
              <div>
                {" "}
                <CardTitle>Transfer Messages</CardTitle>{" "}
                <CardDescription>Travel rule data transmissions</CardDescription>{" "}
              </div>{" "}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                {" "}
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  {" "}
                  <SelectValue placeholder="Filter by status" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Status</SelectItem>{" "}
                  <SelectItem value="pending">Pending</SelectItem>{" "}
                  <SelectItem value="sent">Sent</SelectItem>{" "}
                  <SelectItem value="received">Received</SelectItem>{" "}
                  <SelectItem value="verified">Verified</SelectItem>{" "}
                  <SelectItem value="failed">Failed</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {transfersLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : filteredTransfers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <ArrowRightLeft className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="font-medium">No transfers found</p>{" "}
                  <p className="text-sm">Travel rule messages will appear here</p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Transfer ID</TableHead> <TableHead>Direction</TableHead>{" "}
                      <TableHead>Amount</TableHead> <TableHead>Originator</TableHead>{" "}
                      <TableHead>Beneficiary</TableHead> <TableHead>Counterparty VASP</TableHead>{" "}
                      <TableHead>Protocol</TableHead> <TableHead>Status</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {filteredTransfers.map((transfer) => (
                      <TableRow key={transfer.id} data-testid={`row-transfer-${transfer.id}`}>
                        {" "}
                        <TableCell className="font-mono text-sm">
                          {transfer.transferId}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <DirectionBadge direction={transfer.direction} />{" "}
                        </TableCell>{" "}
                        <TableCell className="font-medium">
                          {" "}
                          {transfer.amount} {transfer.currency}
                        </TableCell>{" "}
                        <TableCell className="max-w-[150px] truncate" title={transfer.originator}>
                          {" "}
                          {transfer.originator}
                        </TableCell>{" "}
                        <TableCell className="max-w-[150px] truncate" title={transfer.beneficiary}>
                          {" "}
                          {transfer.beneficiary}
                        </TableCell>{" "}
                        <TableCell>{transfer.counterpartyVasp}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <ProtocolBadge protocol={transfer.protocol} />{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <StatusBadge status={transfer.status} />{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="connections" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Link2 className="h-5 w-5" /> VASP Network Connections
              </CardTitle>{" "}
              <CardDescription>Connected Virtual Asset Service Providers</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {connectionsLoading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : connections.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Link2 className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="font-medium">No VASP connections</p>{" "}
                  <p className="text-sm">
                    Connect to counterparty VASPs to exchange travel rule data
                  </p>{" "}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {" "}
                  {connections.map((connection) => (
                    <Card key={connection.id} data-testid={`card-vasp-${connection.id}`}>
                      {" "}
                      <CardHeader className="pb-3">
                        {" "}
                        <div className="flex items-start justify-between gap-2">
                          {" "}
                          <div className="flex-1 min-w-0">
                            {" "}
                            <CardTitle className="text-base truncate">
                              {connection.vaspName}
                            </CardTitle>{" "}
                            <CardDescription className="font-mono text-xs mt-1">
                              {connection.vaspDid}
                            </CardDescription>{" "}
                          </div>{" "}
                          <StatusBadge status={connection.connectionStatus} />{" "}
                        </div>{" "}
                      </CardHeader>{" "}
                      <CardContent className="space-y-3">
                        {" "}
                        <div className="flex items-center justify-between text-sm">
                          {" "}
                          <span className="text-muted-foreground">Protocol</span>{" "}
                          <ProtocolBadge protocol={connection.protocol} />{" "}
                        </div>{" "}
                        <div className="flex items-center justify-between text-sm">
                          {" "}
                          <span className="text-muted-foreground">Transfers</span>{" "}
                          <span className="font-medium">
                            {connection.successfulTransfers} /{" "}
                            {connection.successfulTransfers + connection.failedTransfers}
                          </span>{" "}
                        </div>{" "}
                        <div className="text-xs text-muted-foreground pt-2 border-t">
                          {" "}
                          Last sync:{" "}
                          {connection.lastSyncAt
                            ? format(new Date(connection.lastSyncAt), "MMM d, yyyy HH:mm")
                            : "N/A"}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
