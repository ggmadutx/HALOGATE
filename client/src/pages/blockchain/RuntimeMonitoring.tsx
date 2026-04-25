import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Activity,
  AlertTriangle,
  Shield,
  Code,
  Clock,
  CheckCircle,
  XCircle,
  Zap,
  Eye,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

interface MonitoredContract {
  id: string;
  name: string;
  address: string;
  chain: string;
  riskLevel: "critical" | "high" | "medium" | "low";
  status: "active" | "paused" | "flagged";
  lastActivity: string;
  transactionCount: number;
  alertCount: number;
  coverage: number;
}

interface ContractAlert {
  id: string;
  contractId: string;
  contractName: string;
  contractAddress: string;
  alertType:
    | "anomaly"
    | "vulnerability"
    | "rug_pull"
    | "flash_loan"
    | "reentrancy"
    | "unusual_activity";
  severity: "critical" | "high" | "medium" | "low";
  description: string;
  status: "active" | "investigating" | "resolved" | "false_positive";
  detectedAt: string;
  resolvedAt: string | null;
  transactionHash: string | null;
}

interface MonitoringStats {
  contractsMonitored: number;
  activeAlerts: number;
  avgRiskLevel: number;
  coverage: number;
}

const riskColors = {
  critical: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const statusColors = {
  active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  paused: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  flagged: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  investigating: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  resolved: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  false_positive: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

const alertTypeIcons = {
  anomaly: Activity,
  vulnerability: Shield,
  rug_pull: AlertTriangle,
  flash_loan: Zap,
  reentrancy: Code,
  unusual_activity: Eye,
};

const alertTypeLabels = {
  anomaly: "Anomaly Detected",
  vulnerability: "Vulnerability",
  rug_pull: "Rug Pull Risk",
  flash_loan: "Flash Loan Attack",
  reentrancy: "Reentrancy Risk",
  unusual_activity: "Unusual Activity",
};

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

function getRiskLevelLabel(level: number): string {
  if (level >= 75) return "Critical";
  if (level >= 50) return "High";
  if (level >= 25) return "Medium";
  return "Low";
}

export default function RuntimeMonitoring() {
  const [activeTab, setActiveTab] = useState("contracts");

  const {
    data: contractsData,
    isLoading: isLoadingContracts,
    isError: isErrorContracts,
  } = useQuery<{
    contracts: MonitoredContract[];
    stats: MonitoringStats;
  }>({
    queryKey: ["/api/contracts/monitoring"],
  });

  const {
    data: alertsData,
    isLoading: isLoadingAlerts,
    isError: isErrorAlerts,
  } = useQuery<{
    alerts: ContractAlert[];
  }>({
    queryKey: ["/api/contracts/alerts"],
  });

  const contracts = contractsData?.contracts ?? [];
  const stats = contractsData?.stats ?? {
    contractsMonitored: 0,
    activeAlerts: 0,
    avgRiskLevel: 0,
    coverage: 0,
  };
  const alerts = alertsData?.alerts ?? [];

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-runtime-monitoring">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-runtime-monitoring"
        >
          {" "}
          <Activity className="h-8 w-8 text-primary" /> Smart Contract Runtime Monitoring
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-runtime-monitoring">
          Real-time monitoring and anomaly detection
        </p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-contracts-monitored">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Contracts Monitored</p>{" "}
                <p className="text-3xl font-bold">{stats.contractsMonitored}</p>{" "}
              </div>{" "}
              <Code className="h-10 w-10 text-muted-foreground/30" />{" "}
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
                <p className="text-3xl font-bold">{stats.activeAlerts}</p>{" "}
              </div>{" "}
              <AlertTriangle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-avg-risk">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Avg Risk Level</p>{" "}
                <p className="text-3xl font-bold">{getRiskLevelLabel(stats.avgRiskLevel)}</p>{" "}
              </div>{" "}
              <Shield className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-coverage">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Coverage</p>{" "}
                <p className="text-3xl font-bold">{stats.coverage}%</p>{" "}
              </div>{" "}
              <Activity className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-monitoring">
          {" "}
          <TabsTrigger value="contracts" data-testid="tab-contracts">
            {" "}
            <Code className="h-4 w-4 mr-2" /> Monitored Contracts
          </TabsTrigger>{" "}
          <TabsTrigger value="alerts" data-testid="tab-alerts">
            {" "}
            <AlertTriangle className="h-4 w-4 mr-2" /> Real-time Alerts
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="contracts" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Code className="h-5 w-5" /> Monitored Smart Contracts
              </CardTitle>{" "}
              <CardDescription>Track smart contracts for anomalies</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingContracts ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : contracts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Code className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No contracts monitored</p>{" "}
                  <p className="text-xs mt-1">Add smart contracts to start monitoring</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {contracts.map((contract) => (
                      <div
                        key={contract.id}
                        className="p-4 rounded-md border"
                        data-testid={`contract-${contract.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-3">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Code className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{contract.name}</p>{" "}
                              <p className="text-xs text-muted-foreground font-mono">
                                {" "}
                                {contract.address.slice(0, 10)}...{contract.address.slice(-8)}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Badge className={riskColors[contract.riskLevel]} variant="outline">
                              {" "}
                              {contract.riskLevel} risk
                            </Badge>{" "}
                            <Badge className={statusColors[contract.status]} variant="outline">
                              {" "}
                              {contract.status === "active" && (
                                <CheckCircle className="h-3 w-3 mr-1" />
                              )}
                              {contract.status === "flagged" && (
                                <AlertTriangle className="h-3 w-3 mr-1" />
                              )}
                              {formatStatus(contract.status)}
                            </Badge>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <div className="flex items-center justify-between text-sm">
                            {" "}
                            <span className="text-muted-foreground">Monitoring Coverage</span>{" "}
                            <span className="font-medium">{contract.coverage}%</span>{" "}
                          </div>{" "}
                          <Progress value={contract.coverage} className="h-2" />{" "}
                        </div>{" "}
                        <div className="flex items-center justify-between mt-3 text-sm">
                          {" "}
                          <div className="flex items-center gap-4 text-muted-foreground">
                            {" "}
                            <span className="flex items-center gap-1">
                              {" "}
                              <Activity className="h-3 w-3" />{" "}
                              {contract.transactionCount.toLocaleString()} txns
                            </span>{" "}
                            <span className="flex items-center gap-1">
                              {" "}
                              <AlertTriangle className="h-3 w-3" /> {contract.alertCount} alerts
                            </span>{" "}
                            <span>Chain: {contract.chain}</span>{" "}
                          </div>{" "}
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            {" "}
                            <Clock className="h-3 w-3" /> Last activity{" "}
                            {formatDistanceToNow(new Date(contract.lastActivity), {
                              addSuffix: true,
                            })}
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
        <TabsContent value="alerts" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5" /> Real-time Alerts
              </CardTitle>{" "}
              <CardDescription>Security alerts and anomalies detected in</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingAlerts ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-28" />
                  ))}
                </div>
              ) : alerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Shield className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No active alerts</p>{" "}
                  <p className="text-xs mt-1">
                    All monitored contracts are operating normally
                  </p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {alerts.map((alert) => {
                      const AlertIcon = alertTypeIcons[alert.alertType];
                      return (
                        <div
                          key={alert.id}
                          className="p-4 rounded-md border"
                          data-testid={`alert-${alert.id}`}
                        >
                          {" "}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <div
                                className={`p-2 rounded-md ${
                                  alert.severity === "critical"
                                    ? "bg-red-100 dark:bg-red-900/30"
                                    : alert.severity === "high"
                                      ? "bg-orange-100 dark:bg-orange-900/30"
                                      : "bg-muted"
                                }`}
                              >
                                {" "}
                                <AlertIcon
                                  className={`h-5 w-5 ${
                                    alert.severity === "critical"
                                      ? "text-red-600 dark:text-red-400"
                                      : alert.severity === "high"
                                        ? "text-orange-600 dark:text-orange-400"
                                        : ""
                                  }`}
                                />{" "}
                              </div>{" "}
                              <div>
                                {" "}
                                <p className="font-medium">
                                  {alertTypeLabels[alert.alertType]}
                                </p>{" "}
                                <p className="text-xs text-muted-foreground">
                                  {" "}
                                  {alert.contractName} ({alert.contractAddress.slice(0, 8)}...)
                                </p>{" "}
                              </div>{" "}
                            </div>{" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Badge className={riskColors[alert.severity]} variant="outline">
                                {" "}
                                {alert.severity}
                              </Badge>{" "}
                              <Badge className={statusColors[alert.status]} variant="outline">
                                {" "}
                                {alert.status === "resolved" && (
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                )}
                                {alert.status === "active" && (
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                )}
                                {(alert.status || "unknown").replace("_", " ")}
                              </Badge>{" "}
                            </div>{" "}
                          </div>{" "}
                          <p className="text-sm text-muted-foreground mb-2"> {alert.description}</p>{" "}
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              {alert.transactionHash && (
                                <span className="font-mono text-xs">
                                  {" "}
                                  TX: {alert.transactionHash.slice(0, 12)}...
                                </span>
                              )}
                            </div>{" "}
                            <div className="flex items-center gap-3">
                              {" "}
                              <span className="flex items-center gap-1">
                                {" "}
                                <Clock className="h-3 w-3" /> Detected{" "}
                                {format(new Date(alert.detectedAt), "MMM d, HH:mm")}
                              </span>{" "}
                              {alert.resolvedAt && (
                                <span className="flex items-center gap-1">
                                  {" "}
                                  <CheckCircle className="h-3 w-3 text-green-500" /> Resolved{" "}
                                  {format(new Date(alert.resolvedAt), "MMM d, HH:mm")}
                                </span>
                              )}
                            </div>{" "}
                          </div>{" "}
                        </div>
                      );
                    })}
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
