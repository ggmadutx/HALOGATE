import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Link2,
  Shield,
  AlertTriangle,
  TrendingUp,
  CheckCircle,
  Clock,
  ExternalLink,
} from "lucide-react";
import { formatCurrencyDollars } from "@/lib/adminUtils";
import { format } from "date-fns";

interface BridgeProtocol {
  id: string;
  name: string;
  chain: string;
  targetChain: string;
  tvl: number;
  securityScore: number;
  auditStatus: "audited" | "pending" | "unaudited";
  lastAuditDate: string | null;
  isActive: boolean;
}

interface BridgeIncident {
  id: string;
  bridgeId: string;
  bridgeName: string;
  severity: "critical" | "high" | "medium" | "low";
  type: string;
  description: string;
  amountAffected: number;
  occurredAt: string;
  status: "active" | "resolved" | "investigating";
}

interface BridgeStats {
  totalTVL: number;
  protocolsMonitored: number;
  activeIncidents: number;
  avgSecurityScore: number;
}

const severityColors = {
  critical: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const auditStatusColors = {
  audited: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  unaudited: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const incidentStatusColors = {
  active: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  investigating: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  resolved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export function BridgeRiskTab() {
  const [activeTab, setActiveTab] = useState("protocols");

  const {
    data: protocolsData,
    isLoading: isLoadingProtocols,
    isError: isErrorProtocols,
  } = useQuery<{
    protocols: BridgeProtocol[];
    stats: BridgeStats;
  }>({
    queryKey: ["/api/bridge/protocols"],
  });

  const {
    data: incidentsData,
    isLoading: isLoadingIncidents,
    isError: isErrorIncidents,
  } = useQuery<{
    incidents: BridgeIncident[];
  }>({
    queryKey: ["/api/bridge/incidents"],
  });

  const protocols = protocolsData?.protocols ?? [];
  const stats = protocolsData?.stats ?? {
    totalTVL: 0,
    protocolsMonitored: 0,
    activeIncidents: 0,
    avgSecurityScore: 0,
  };
  const incidents = incidentsData?.incidents ?? [];

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-tvl">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Total TVL</p>{" "}
                <p className="text-3xl font-bold">{formatCurrencyDollars(stats.totalTVL)}</p>{" "}
              </div>{" "}
              <TrendingUp className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-protocols-monitored">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Protocols Monitored</p>{" "}
                <p className="text-3xl font-bold">{stats.protocolsMonitored}</p>{" "}
              </div>{" "}
              <Link2 className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-active-incidents">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Active Incidents</p>{" "}
                <p className="text-3xl font-bold">{stats.activeIncidents}</p>{" "}
              </div>{" "}
              <AlertTriangle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-avg-security">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Avg Security Score</p>{" "}
                <p className="text-3xl font-bold">{stats.avgSecurityScore.toFixed(1)}/10</p>{" "}
              </div>{" "}
              <Shield className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-bridge">
          {" "}
          <TabsTrigger value="protocols" data-testid="tab-protocols">
            {" "}
            <Link2 className="h-4 w-4 mr-2" /> Bridge Protocols
          </TabsTrigger>{" "}
          <TabsTrigger value="incidents" data-testid="tab-incidents">
            {" "}
            <AlertTriangle className="h-4 w-4 mr-2" /> Security Incidents
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="protocols" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Link2 className="h-5 w-5" /> Monitored Bridge Protocols
              </CardTitle>{" "}
              <CardDescription>Cross-chain bridges with security assessments</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingProtocols ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-24" />
                  ))}
                </div>
              ) : protocols.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Link2 className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No bridge protocols configured</p>{" "}
                  <p className="text-xs mt-1">Add bridges to start monitoring</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {protocols.map((protocol) => (
                      <div
                        key={protocol.id}
                        className="p-4 rounded-md border"
                        data-testid={`protocol-${protocol.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Link2 className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{protocol.name}</p>{" "}
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                {" "}
                                {protocol.chain}
                                <ExternalLink className="h-3 w-3" /> {protocol.targetChain}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <Badge
                            className={auditStatusColors[protocol.auditStatus]}
                            variant="outline"
                          >
                            {" "}
                            {protocol.auditStatus}
                          </Badge>{" "}
                        </div>{" "}
                        <div className="grid grid-cols-3 gap-4 mt-3 text-sm">
                          {" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">TVL</p>{" "}
                            <p className="font-medium">
                              {formatCurrencyDollars(protocol.tvl)}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Security Score</p>{" "}
                            <p className="font-medium">{protocol.securityScore}/10</p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Last Audit</p>{" "}
                            <p className="font-medium">
                              {" "}
                              {protocol.lastAuditDate
                                ? format(new Date(protocol.lastAuditDate), "MMM d, yyyy")
                                : "Never"}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2 mt-3">
                          {" "}
                          {protocol.isActive ? (
                            <Badge
                              variant="outline"
                              className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                            >
                              {" "}
                              <CheckCircle className="h-3 w-3 mr-1" /> Active
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
                            >
                              {" "}
                              <Clock className="h-3 w-3 mr-1" /> Inactive
                            </Badge>
                          )}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="incidents" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5" /> Security Incidents
              </CardTitle>{" "}
              <CardDescription>Recent bridge security incidents</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingIncidents ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-28" />
                  ))}
                </div>
              ) : incidents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Shield className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No incidents reported</p>{" "}
                  <p className="text-xs mt-1">All monitored bridges are operating normally</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {incidents.map((incident) => (
                      <div
                        key={incident.id}
                        className="p-4 rounded-md border"
                        data-testid={`incident-${incident.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <AlertTriangle className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{incident.bridgeName}</p>{" "}
                              <p className="text-xs text-muted-foreground">{incident.type}</p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Badge className={severityColors[incident.severity]} variant="outline">
                              {" "}
                              {incident.severity}
                            </Badge>{" "}
                            <Badge
                              className={incidentStatusColors[incident.status]}
                              variant="outline"
                            >
                              {" "}
                              {formatStatus(incident.status)}
                            </Badge>{" "}
                          </div>{" "}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground mb-3">
                          {" "}
                          {incident.description}
                        </p>{" "}
                        <div className="flex items-center justify-between text-sm">
                          {" "}
                          <span className="text-muted-foreground">
                            {" "}
                            Amount Affected:{" "}
                            <span className="font-medium">
                              {formatCurrencyDollars(incident.amountAffected)}
                            </span>{" "}
                          </span>{" "}
                          <span className="text-muted-foreground">
                            {" "}
                            {format(new Date(incident.occurredAt), "MMM d, yyyy HH:mm")}
                          </span>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}

export default function BridgeRiskSuite() {
  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-bridge-risk">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-bridge-risk"
        >
          {" "}
          <Link2 className="h-8 w-8 text-primary" /> Bridge Risk Suite
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-bridge-risk">
          Cross-chain bridge risk monitoring
        </p>{" "}
      </div>{" "}
      <BridgeRiskTab />{" "}
    </div>
  );
}
