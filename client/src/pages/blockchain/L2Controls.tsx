import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Blocks,
  Network,
  CheckCircle,
  Shield,
  AlertTriangle,
  Clock,
  Activity,
  Database,
} from "lucide-react";
import { formatCurrencyDollars } from "@/lib/adminUtils";
import { format } from "date-fns";

interface L2Network {
  id: string;
  name: string;
  type: "optimistic" | "zk" | "validium" | "plasma";
  tvl: number;
  sequencerStatus: "operational" | "degraded" | "down";
  regulatoryStatus: "compliant" | "pending" | "non-compliant";
  withdrawalDelay: number;
  dataAvailability: string;
  lastBlockAt: string;
}

interface L2Control {
  id: string;
  networkId: string;
  networkName: string;
  controlType: string;
  name: string;
  description: string;
  status: "implemented" | "partial" | "planned" | "not-applicable";
  riskLevel: "low" | "medium" | "high";
  lastAssessedAt: string;
}

interface L2Stats {
  networksMonitored: number;
  totalL2TVL: number;
  compliantNetworks: number;
  pendingReviews: number;
}

const networkTypeColors = {
  optimistic: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  zk: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  validium: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  plasma: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
};

const sequencerStatusColors = {
  operational: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  degraded: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  down: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const regulatoryStatusColors = {
  compliant: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  "non-compliant": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const controlStatusColors = {
  implemented: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  partial: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  planned: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  "not-applicable": "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

const riskLevelColors = {
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

function formatDuration(hours: number): string {
  if (hours >= 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`;
  return `${hours}h`;
}

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export function L2ControlsTab() {
  const [activeTab, setActiveTab] = useState("networks");

  const {
    data: networksData,
    isLoading: isLoadingNetworks,
    isError: isErrorNetworks,
  } = useQuery<{
    networks: L2Network[];
    stats: L2Stats;
  }>({
    queryKey: ["/api/l2/networks"],
  });

  const {
    data: controlsData,
    isLoading: isLoadingControls,
    isError: isErrorControls,
  } = useQuery<{
    controls: L2Control[];
  }>({
    queryKey: ["/api/l2/controls"],
  });

  const networks = networksData?.networks ?? [];
  const stats = networksData?.stats ?? {
    networksMonitored: 0,
    totalL2TVL: 0,
    compliantNetworks: 0,
    pendingReviews: 0,
  };
  const controls = controlsData?.controls ?? [];

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-networks-monitored">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Networks Monitored</p>{" "}
                <p className="text-3xl font-bold">{stats.networksMonitored}</p>{" "}
              </div>{" "}
              <Network className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-total-l2-tvl">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Total L2 TVL</p>{" "}
                <p className="text-3xl font-bold">{formatCurrencyDollars(stats.totalL2TVL)}</p>{" "}
              </div>{" "}
              <Blocks className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-compliant-networks">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Compliant Networks</p>{" "}
                <p className="text-3xl font-bold">{stats.compliantNetworks}</p>{" "}
              </div>{" "}
              <CheckCircle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-pending-reviews">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Pending Reviews</p>{" "}
                <p className="text-3xl font-bold">{stats.pendingReviews}</p>{" "}
              </div>{" "}
              <Shield className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-l2">
          {" "}
          <TabsTrigger value="networks" data-testid="tab-networks">
            {" "}
            <Network className="h-4 w-4 mr-2" /> L2 Networks
          </TabsTrigger>{" "}
          <TabsTrigger value="controls" data-testid="tab-controls">
            {" "}
            <Shield className="h-4 w-4 mr-2" /> Compliance Controls
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="networks" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Network className="h-5 w-5" /> Layer 2 Networks
              </CardTitle>{" "}
              <CardDescription>Monitored L2 networks with TVL, sequencer</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingNetworks ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : networks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Network className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No L2 networks configured</p>{" "}
                  <p className="text-xs mt-1">Add networks to start monitoring</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {networks.map((network) => (
                      <div
                        key={network.id}
                        className="p-4 rounded-md border"
                        data-testid={`network-${network.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Blocks className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{network.name}</p>{" "}
                              <Badge className={networkTypeColors[network.type]} variant="outline">
                                {" "}
                                {(network.type || "").toUpperCase()}
                              </Badge>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Badge
                              className={sequencerStatusColors[network.sequencerStatus]}
                              variant="outline"
                            >
                              {" "}
                              <Activity className="h-3 w-3 mr-1" /> {network.sequencerStatus}
                            </Badge>{" "}
                            <Badge
                              className={regulatoryStatusColors[network.regulatoryStatus]}
                              variant="outline"
                            >
                              {" "}
                              {network.regulatoryStatus === "compliant" && (
                                <CheckCircle className="h-3 w-3 mr-1" />
                              )}
                              {network.regulatoryStatus === "pending" && (
                                <Clock className="h-3 w-3 mr-1" />
                              )}
                              {network.regulatoryStatus === "non-compliant" && (
                                <AlertTriangle className="h-3 w-3 mr-1" />
                              )}
                              {network.regulatoryStatus}
                            </Badge>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="grid grid-cols-4 gap-4 mt-3 text-sm">
                          {" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">TVL</p>{" "}
                            <p className="font-medium">{formatCurrencyDollars(network.tvl)}</p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Withdrawal Delay</p>{" "}
                            <p className="font-medium">
                              {formatDuration(network.withdrawalDelay)}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Data Availability</p>{" "}
                            <p className="font-medium flex items-center gap-1">
                              {" "}
                              <Database className="h-3 w-3" /> {network.dataAvailability}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Last Block</p>{" "}
                            <p className="font-medium">
                              {" "}
                              {format(new Date(network.lastBlockAt), "MMM d, HH:mm")}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="controls" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Shield className="h-5 w-5" /> L2-Specific Compliance Controls
              </CardTitle>{" "}
              <CardDescription>
                Controls for data availability, withdrawal delays
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingControls ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-28" />
                  ))}
                </div>
              ) : controls.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Shield className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No controls configured</p>{" "}
                  <p className="text-xs mt-1">
                    Controls will appear when networks are assessed
                  </p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {controls.map((control) => (
                      <div
                        key={control.id}
                        className="p-4 rounded-md border"
                        data-testid={`control-${control.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Shield className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{control.name}</p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {" "}
                                {control.networkName} - {control.controlType}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Badge
                              className={controlStatusColors[control.status]}
                              variant="outline"
                            >
                              {" "}
                              {formatStatus(control.status)}
                            </Badge>{" "}
                            <Badge className={riskLevelColors[control.riskLevel]} variant="outline">
                              {" "}
                              {control.riskLevel} risk
                            </Badge>{" "}
                          </div>{" "}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground mb-3"> {control.description}</p>{" "}
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          {" "}
                          <span>
                            Last Assessed: {format(new Date(control.lastAssessedAt), "MMM d, yyyy")}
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

export default function L2Controls() {
  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-l2-controls">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-l2-controls"
        >
          {" "}
          <Blocks className="h-8 w-8 text-primary" /> Layer 2 Controls
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-l2-controls">
          Layer 2 network compliance monitoring
        </p>{" "}
      </div>{" "}
      <L2ControlsTab />{" "}
    </div>
  );
}
