import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTabUrl } from "@/hooks/use-tab-url";
import { L2ControlsTab } from "./L2Controls";
import { BridgeRiskTab } from "./BridgeRiskSuite";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeftRight,
  Shield,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Activity,
  Globe,
  Lock,
  Zap,
  TrendingUp,
  Clock,
  FileSearch,
  RefreshCw,
  ExternalLink,
  Layers,
} from "lucide-react";

interface BridgeStatus {
  id: string;
  name: string;
  sourceChain: string;
  targetChain: string;
  status: "healthy" | "warning" | "critical" | "maintenance";
  securityScore: number;
  lastAudit: string;
  tvl: string;
  dailyVolume: string;
  complianceStatus: {
    aml: boolean;
    sanctions: boolean;
    travelRule: boolean;
  };
  riskLevel: "low" | "medium" | "high";
  alerts: number;
}

interface CrossChainFlow {
  id: string;
  timestamp: string;
  sourceChain: string;
  targetChain: string;
  asset: string;
  amount: string;
  status: "completed" | "pending" | "flagged" | "blocked";
  riskScore: number;
  jurisdiction: string;
}

interface ComplianceAlert {
  id: string;
  severity: "critical" | "high" | "medium" | "low";
  type: string;
  bridge: string;
  message: string;
  timestamp: string;
  status: "open" | "investigating" | "resolved";
}

const L2_VALID_TABS = ["overview", "controls", "risk"] as const;

export default function L2BridgeMonitoring() {
  const [activeTab, handleTabChange] = useTabUrl(
    "/l2-bridge-monitoring",
    "overview",
    L2_VALID_TABS,
  );
  const [selectedBridge, setSelectedBridge] = useState<string | null>(null);

  const {
    data: monitoringData,
    isLoading,
    isError,
    refetch,
  } = useQuery<{
    bridges: BridgeStatus[];
    flows: CrossChainFlow[];
    alerts: ComplianceAlert[];
    jurisdictions: Array<{
      jurisdiction: string;
      framework: string;
      travelRuleThreshold: string;
      amlRequired: boolean;
      status: string;
    }>;
  }>({ queryKey: ["/api/blockchain/l2-bridge-monitoring"] });

  const bridges = monitoringData?.bridges ?? [];
  const flows = monitoringData?.flows ?? [];
  const alerts = monitoringData?.alerts ?? [];
  const jurisdictions = monitoringData?.jurisdictions ?? [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "healthy":
      case "compliant":
      case "completed":
      case "resolved":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "warning":
      case "partial":
      case "pending":
      case "investigating":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "critical":
      case "flagged":
      case "open":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "maintenance":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "blocked":
        return "bg-red-600/30 text-red-300 border-red-600/40";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-600/30 text-red-300 border-red-600/40";
      case "high":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "low":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case "low":
        return "text-green-400";
      case "medium":
        return "text-yellow-400";
      case "high":
        return "text-red-400";
      default:
        return "text-muted-foreground";
    }
  };

  const healthyBridges = bridges.filter((b) => b.status === "healthy").length;
  const totalAlerts = alerts.filter((a) => a.status !== "resolved").length;
  const avgSecurityScore =
    bridges.length > 0
      ? Math.round(bridges.reduce((sum, b) => sum + b.securityScore, 0) / bridges.length)
      : 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-10 w-64" /> <Skeleton className="h-96 w-full" />{" "}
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
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            {" "}
            <Layers className="h-6 w-6 text-primary" /> Layer-2 Bridge Monitoring
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            Cross-chain compliance and security monitoring
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-3">
          {" "}
          <Badge
            variant="outline"
            className="gap-1 text-muted-foreground"
            data-testid="badge-last-updated"
          >
            {" "}
            <Clock className="h-3 w-3" /> Last updated: 2 min ago
          </Badge>{" "}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            data-testid="button-refresh"
          >
            {" "}
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </Button>{" "}
          <Button
            size="sm"
            data-testid="button-export"
            onClick={() => {
              if (data) {
                const blob = new Blob([JSON.stringify(data, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "l2_bridge_report.json";
                a.click();
                URL.revokeObjectURL(url);
              }
            }}
          >
            {" "}
            <FileSearch className="h-4 w-4 mr-2" /> Export Report
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Bridge Health</p>{" "}
                <p className="text-2xl font-bold" data-testid="text-bridge-health">
                  {healthyBridges}/{bridges.length}
                </p>{" "}
              </div>{" "}
              <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center">
                {" "}
                <Shield className="h-6 w-6 text-green-400" />{" "}
              </div>{" "}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-2">Healthy bridges operational</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Security Score</p>{" "}
                <p className="text-2xl font-bold" data-testid="text-security-score">
                  {avgSecurityScore}%
                </p>{" "}
              </div>{" "}
              <div className="h-12 w-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                {" "}
                <Lock className="h-6 w-6 text-blue-400" />{" "}
              </div>{" "}
            </div>{" "}
            <Progress value={avgSecurityScore} className="mt-2" />{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Active Alerts</p>{" "}
                <p className="text-2xl font-bold" data-testid="text-active-alerts">
                  {totalAlerts}
                </p>{" "}
              </div>{" "}
              <div className="h-12 w-12 rounded-full bg-orange-500/20 flex items-center justify-center">
                {" "}
                <AlertTriangle className="h-6 w-6 text-orange-400" />{" "}
              </div>{" "}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-2">Requiring attention</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">24h Volume</p>{" "}
                <p className="text-2xl font-bold" data-testid="text-daily-volume">
                  $46.2M
                </p>{" "}
              </div>{" "}
              <div className="h-12 w-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                {" "}
                <TrendingUp className="h-6 w-6 text-purple-400" />{" "}
              </div>{" "}
            </div>{" "}
            <p className="text-xs text-green-400 mt-2">+12.4% from yesterday</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        {" "}
        <TabsList data-testid="tabs-bridge-monitoring">
          {" "}
          <TabsTrigger value="overview" data-testid="tab-overview">
            Bridge Overview
          </TabsTrigger>{" "}
          <TabsTrigger value="flows" data-testid="tab-flows">
            Transaction Flows
          </TabsTrigger>{" "}
          <TabsTrigger value="alerts" data-testid="tab-alerts">
            Compliance Alerts
          </TabsTrigger>{" "}
          <TabsTrigger value="jurisdictions" data-testid="tab-jurisdictions">
            Jurisdiction Rules
          </TabsTrigger>{" "}
          <TabsTrigger value="l2-controls" data-testid="tab-l2-controls">
            L2 Controls
          </TabsTrigger>{" "}
          <TabsTrigger value="bridge-risk" data-testid="tab-bridge-risk">
            Bridge Risk
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="overview" className="mt-6 space-y-4">
          {" "}
          <div className="grid gap-4">
            {" "}
            {bridges.map((bridge) => (
              <Card
                key={bridge.id}
                className="hover-elevate"
                data-testid={`card-bridge-${bridge.id}`}
              >
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        {" "}
                        <ArrowLeftRight className="h-6 w-6 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h3 className="font-semibold">{bridge.name}</h3>{" "}
                        <p className="text-sm text-muted-foreground">
                          {bridge.sourceChain} → {bridge.targetChain}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex flex-wrap items-center gap-4">
                      {" "}
                      <Badge className={getStatusColor(bridge.status)}>
                        {" "}
                        {(bridge.status || "unknown").charAt(0).toUpperCase() +
                          (bridge.status || "unknown").slice(1)}
                      </Badge>{" "}
                      <div className="text-center">
                        {" "}
                        <p className="text-xs text-muted-foreground">Security</p>{" "}
                        <p className="font-semibold">{bridge.securityScore}%</p>{" "}
                      </div>{" "}
                      <div className="text-center">
                        {" "}
                        <p className="text-xs text-muted-foreground">TVL</p>{" "}
                        <p className="font-semibold">{bridge.tvl}</p>{" "}
                      </div>{" "}
                      <div className="text-center">
                        {" "}
                        <p className="text-xs text-muted-foreground">24h Vol</p>{" "}
                        <p className="font-semibold">{bridge.dailyVolume}</p>{" "}
                      </div>{" "}
                      <div className="flex gap-1">
                        {" "}
                        <Badge
                          variant={bridge.complianceStatus.aml ? "outline" : "destructive"}
                          className="text-xs"
                        >
                          {" "}
                          AML{" "}
                          {bridge.complianceStatus.aml ? (
                            <CheckCircle2 className="h-3 w-3 ml-1" />
                          ) : (
                            <XCircle className="h-3 w-3 ml-1" />
                          )}
                        </Badge>{" "}
                        <Badge
                          variant={bridge.complianceStatus.sanctions ? "outline" : "destructive"}
                          className="text-xs"
                        >
                          {" "}
                          Sanctions{" "}
                          {bridge.complianceStatus.sanctions ? (
                            <CheckCircle2 className="h-3 w-3 ml-1" />
                          ) : (
                            <XCircle className="h-3 w-3 ml-1" />
                          )}
                        </Badge>{" "}
                        <Badge
                          variant={bridge.complianceStatus.travelRule ? "outline" : "destructive"}
                          className="text-xs"
                        >
                          {" "}
                          Travel Rule{" "}
                          {bridge.complianceStatus.travelRule ? (
                            <CheckCircle2 className="h-3 w-3 ml-1" />
                          ) : (
                            <XCircle className="h-3 w-3 ml-1" />
                          )}
                        </Badge>{" "}
                      </div>{" "}
                      <div className={`font-medium ${getRiskColor(bridge.riskLevel)}`}>
                        {" "}
                        Risk: {(bridge.riskLevel || "unknown").toUpperCase()}
                      </div>{" "}
                      {bridge.alerts > 0 && (
                        <Badge variant="destructive">{bridge.alerts} Alerts</Badge>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        data-testid={`button-details-${bridge.id}`}
                        aria-label="Open link"
                        onClick={() =>
                          setSelectedBridge(selectedBridge === bridge.id ? null : bridge.id)
                        }
                      >
                        {" "}
                        <ExternalLink className="h-4 w-4" />{" "}
                      </Button>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="flows" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Activity className="h-5 w-5" /> Real-Time Cross-Chain Flows
              </CardTitle>{" "}
              <CardDescription>Monitor transactions</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div
                className="mb-4 p-3 rounded-lg bg-muted/30 flex flex-wrap items-center gap-4"
                data-testid="risk-legend"
              >
                {" "}
                <span className="text-sm font-medium text-muted-foreground">
                  Risk Score Legend:
                </span>{" "}
                <div className="flex items-center gap-1">
                  {" "}
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>{" "}
                  <span className="text-xs">0-25 Low</span>{" "}
                </div>{" "}
                <div className="flex items-center gap-1">
                  {" "}
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>{" "}
                  <span className="text-xs">26-50 Medium</span>{" "}
                </div>{" "}
                <div className="flex items-center gap-1">
                  {" "}
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>{" "}
                  <span className="text-xs">51-75 High</span>{" "}
                </div>{" "}
                <div className="flex items-center gap-1">
                  {" "}
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>{" "}
                  <span className="text-xs">76-100 Critical</span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                {flows.map((flow) => (
                  <div
                    key={flow.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover-elevate"
                    data-testid={`row-flow-${flow.id}`}
                  >
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="text-xs text-muted-foreground w-32">
                        {flow.timestamp}
                      </div>{" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Badge variant="outline" className="text-xs">
                          {flow.sourceChain}
                        </Badge>{" "}
                        <ArrowLeftRight className="h-3 w-3 text-muted-foreground" />{" "}
                        <Badge variant="outline" className="text-xs">
                          {flow.targetChain}
                        </Badge>{" "}
                      </div>{" "}
                      <div className="font-medium">{flow.asset}</div>{" "}
                      <div className="font-semibold">{flow.amount}</div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Globe className="h-4 w-4 text-muted-foreground" />{" "}
                        <span className="text-sm">{flow.jurisdiction}</span>{" "}
                      </div>{" "}
                      <div className="text-sm">
                        {" "}
                        Risk:{" "}
                        <span
                          className={
                            flow.riskScore > 50
                              ? "text-red-400"
                              : flow.riskScore > 25
                                ? "text-yellow-400"
                                : "text-green-400"
                          }
                        >
                          {flow.riskScore}
                        </span>{" "}
                      </div>{" "}
                      <Badge className={getStatusColor(flow.status)}>
                        {" "}
                        {(flow.status || "unknown").charAt(0).toUpperCase() +
                          (flow.status || "unknown").slice(1)}
                      </Badge>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="alerts" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5" /> Compliance Alerts
              </CardTitle>{" "}
              <CardDescription>Active and recent compliance issues requiring</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-3">
                {" "}
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="flex items-center justify-between p-4 rounded-lg border bg-card"
                    data-testid={`row-alert-${alert.id}`}
                  >
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <Badge className={getSeverityColor(alert.severity)}>
                        {" "}
                        {(alert.severity || "unknown").toUpperCase()}
                      </Badge>{" "}
                      <div>
                        {" "}
                        <p className="font-medium">{alert.type}</p>{" "}
                        <p className="text-sm text-muted-foreground">{alert.message}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="text-sm text-muted-foreground">{alert.bridge}</div>{" "}
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        {" "}
                        <Clock className="h-3 w-3" /> {alert.timestamp}
                      </div>{" "}
                      <Badge className={getStatusColor(alert.status)}>
                        {" "}
                        {(alert.status || "unknown").charAt(0).toUpperCase() +
                          (alert.status || "unknown").slice(1)}
                      </Badge>{" "}
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid={`button-investigate-${alert.id}`}
                        onClick={() => setSelectedBridge(alert.bridgeId)}
                      >
                        {" "}
                        Investigate
                      </Button>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="jurisdictions" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Globe className="h-5 w-5" /> Multi-Jurisdiction Compliance Rules
              </CardTitle>{" "}
              <CardDescription>Travel Rule thresholds</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid gap-4">
                {" "}
                {jurisdictions.map((jur) => (
                  <div
                    key={jur.jurisdiction}
                    className="flex items-center justify-between p-4 rounded-lg bg-muted/30"
                    data-testid={`row-jurisdiction-${jur.jurisdiction.toLowerCase()}`}
                  >
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        {" "}
                        <Globe className="h-5 w-5 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <p className="font-semibold">{jur.jurisdiction}</p>{" "}
                        <p className="text-sm text-muted-foreground">{jur.framework}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-6">
                      {" "}
                      <div className="text-center">
                        {" "}
                        <p className="text-xs text-muted-foreground">Travel Rule Threshold</p>{" "}
                        <p className="font-medium">{jur.travelRuleThreshold}</p>{" "}
                      </div>{" "}
                      <div className="text-center">
                        {" "}
                        <p className="text-xs text-muted-foreground">AML Required</p>{" "}
                        <Badge variant="outline">{jur.amlRequired ? "Yes" : "No"}</Badge>{" "}
                      </div>{" "}
                      <Badge className={getStatusColor(jur.status)}>
                        {" "}
                        {jur.status.charAt(0).toUpperCase() + jur.status.slice(1)}
                      </Badge>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="l2-controls" className="mt-6">
          {" "}
          <L2ControlsTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="bridge-risk" className="mt-6">
          {" "}
          <BridgeRiskTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
