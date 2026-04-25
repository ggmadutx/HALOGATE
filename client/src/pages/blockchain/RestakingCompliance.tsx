import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Layers,
  Activity,
  Shield,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
} from "lucide-react";
import { formatCurrencyDollars } from "@/lib/adminUtils";
import { format } from "date-fns";

interface RestakingProtocol {
  id: string;
  name: string;
  chain: string;
  tvl: number;
  slashingRisk: "low" | "medium" | "high";
  concentrationScore: number;
  validatorCount: number;
  apy: number;
  isCompliant: boolean;
}

interface Validator {
  id: string;
  name: string;
  protocolId: string;
  protocolName: string;
  stakeAmount: number;
  status: "active" | "pending" | "slashed" | "exiting";
  uptime: number;
  commission: number;
  lastAttestationAt: string;
}

interface RestakingStats {
  totalStaked: number;
  protocolsTracked: number;
  activeValidators: number;
  avgRiskScore: number;
}

const slashingRiskColors = {
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const validatorStatusColors = {
  active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  slashed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  exiting: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
};

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export function RestakingTab() {
  const [innerTab, setInnerTab] = useState("protocols");

  const {
    data: protocolsData,
    isLoading: isLoadingProtocols,
    isError: isErrorProtocols,
  } = useQuery<{
    protocols: RestakingProtocol[];
    stats: RestakingStats;
  }>({
    queryKey: ["/api/restaking/protocols"],
  });

  const {
    data: validatorsData,
    isLoading: isLoadingValidators,
    isError: isErrorValidators,
  } = useQuery<{
    validators: Validator[];
  }>({
    queryKey: ["/api/restaking/validators"],
  });

  const protocols = protocolsData?.protocols ?? [];
  const stats = protocolsData?.stats ?? {
    totalStaked: 0,
    protocolsTracked: 0,
    activeValidators: 0,
    avgRiskScore: 0,
  };
  const validators = validatorsData?.validators ?? [];

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-staked">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Total Staked</p>{" "}
                <p className="text-3xl font-bold">
                  {formatCurrencyDollars(stats.totalStaked)}
                </p>{" "}
              </div>{" "}
              <TrendingUp className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-protocols-tracked">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Protocols Tracked</p>{" "}
                <p className="text-3xl font-bold">{stats.protocolsTracked}</p>{" "}
              </div>{" "}
              <Layers className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-active-validators">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Active Validators</p>{" "}
                <p className="text-3xl font-bold">{stats.activeValidators}</p>{" "}
              </div>{" "}
              <Activity className="h-10 w-10 text-muted-foreground/30" />{" "}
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
                <p className="text-sm text-muted-foreground">Avg Risk Score</p>{" "}
                <p className="text-3xl font-bold">{stats.avgRiskScore.toFixed(1)}/10</p>{" "}
              </div>{" "}
              <Shield className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={innerTab} onValueChange={setInnerTab}>
        {" "}
        <TabsList data-testid="tabs-restaking">
          {" "}
          <TabsTrigger value="protocols" data-testid="tab-protocols">
            {" "}
            <Layers className="h-4 w-4 mr-2" /> Restaking Protocols
          </TabsTrigger>{" "}
          <TabsTrigger value="validators" data-testid="tab-validators">
            {" "}
            <Users className="h-4 w-4 mr-2" /> Validators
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
                <Layers className="h-5 w-5" /> Restaking Protocols
              </CardTitle>{" "}
              <CardDescription>Liquid staking protocols with TVL, slashing</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingProtocols ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : protocols.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Layers className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No restaking protocols configured</p>{" "}
                  <p className="text-xs mt-1">Add protocols to start tracking compliance</p>{" "}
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
                              <Layers className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{protocol.name}</p>{" "}
                              <p className="text-xs text-muted-foreground">{protocol.chain}</p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Badge
                              className={slashingRiskColors[protocol.slashingRisk]}
                              variant="outline"
                            >
                              {" "}
                              <AlertTriangle className="h-3 w-3 mr-1" /> {protocol.slashingRisk}{" "}
                              slashing risk
                            </Badge>{" "}
                            {protocol.isCompliant ? (
                              <Badge
                                variant="outline"
                                className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                              >
                                {" "}
                                <CheckCircle className="h-3 w-3 mr-1" /> Compliant
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                              >
                                {" "}
                                <AlertTriangle className="h-3 w-3 mr-1" /> Non-Compliant
                              </Badge>
                            )}
                          </div>{" "}
                        </div>{" "}
                        <div className="grid grid-cols-4 gap-4 mt-3 text-sm">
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
                            <p className="text-muted-foreground">Validators</p>{" "}
                            <p className="font-medium">
                              {protocol.validatorCount.toLocaleString()}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">APY</p>{" "}
                            <p className="font-medium">{protocol.apy.toFixed(2)}%</p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Concentration</p>{" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Progress
                                value={protocol.concentrationScore}
                                className="h-2 flex-1"
                              />{" "}
                              <span className="font-medium text-xs">
                                {protocol.concentrationScore}%
                              </span>{" "}
                            </div>{" "}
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
        <TabsContent value="validators" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Users className="h-5 w-5" /> Validator Overview
              </CardTitle>{" "}
              <CardDescription>Tracked validators with stake amounts</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingValidators ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-28" />
                  ))}
                </div>
              ) : validators.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Users className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No validators tracked</p>{" "}
                  <p className="text-xs mt-1">
                    Validators will appear when protocols are configured
                  </p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {validators.map((validator) => (
                      <div
                        key={validator.id}
                        className="p-4 rounded-md border"
                        data-testid={`validator-${validator.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Activity className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{validator.name}</p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {validator.protocolName}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <Badge
                            className={validatorStatusColors[validator.status]}
                            variant="outline"
                          >
                            {" "}
                            {formatStatus(validator.status)}
                          </Badge>{" "}
                        </div>{" "}
                        <div className="grid grid-cols-4 gap-4 mt-3 text-sm">
                          {" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Stake Amount</p>{" "}
                            <p className="font-medium">
                              {formatCurrencyDollars(validator.stakeAmount)}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Uptime</p>{" "}
                            <p className="font-medium">{validator.uptime.toFixed(2)}%</p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Commission</p>{" "}
                            <p className="font-medium">{validator.commission}%</p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Last Attestation</p>{" "}
                            <p className="font-medium">
                              {" "}
                              {format(new Date(validator.lastAttestationAt), "MMM d, HH:mm")}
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
      </Tabs>{" "}
    </div>
  );
}

export default function RestakingCompliance() {
  const [activeTab, setActiveTab] = useState("protocols");

  const {
    data: protocolsData,
    isLoading: isLoadingProtocols,
    isError: isErrorProtocols2,
  } = useQuery<{
    protocols: RestakingProtocol[];
    stats: RestakingStats;
  }>({
    queryKey: ["/api/restaking/protocols"],
  });

  const {
    data: validatorsData,
    isLoading: isLoadingValidators,
    isError: isErrorValidators2,
  } = useQuery<{
    validators: Validator[];
  }>({
    queryKey: ["/api/restaking/validators"],
  });

  const protocols = protocolsData?.protocols ?? [];
  const stats = protocolsData?.stats ?? {
    totalStaked: 0,
    protocolsTracked: 0,
    activeValidators: 0,
    avgRiskScore: 0,
  };
  const validators = validatorsData?.validators ?? [];

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-restaking">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-restaking"
        >
          {" "}
          <Layers className="h-8 w-8 text-primary" /> Restaking Compliance
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-restaking">
          Liquid staking and restaking protocol compliance
        </p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-staked">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Total Staked</p>{" "}
                <p className="text-3xl font-bold">
                  {formatCurrencyDollars(stats.totalStaked)}
                </p>{" "}
              </div>{" "}
              <TrendingUp className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-protocols-tracked">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Protocols Tracked</p>{" "}
                <p className="text-3xl font-bold">{stats.protocolsTracked}</p>{" "}
              </div>{" "}
              <Layers className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-active-validators">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Active Validators</p>{" "}
                <p className="text-3xl font-bold">{stats.activeValidators}</p>{" "}
              </div>{" "}
              <Activity className="h-10 w-10 text-muted-foreground/30" />{" "}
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
                <p className="text-sm text-muted-foreground">Avg Risk Score</p>{" "}
                <p className="text-3xl font-bold">{stats.avgRiskScore.toFixed(1)}/10</p>{" "}
              </div>{" "}
              <Shield className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-restaking">
          {" "}
          <TabsTrigger value="protocols" data-testid="tab-protocols">
            {" "}
            <Layers className="h-4 w-4 mr-2" /> Restaking Protocols
          </TabsTrigger>{" "}
          <TabsTrigger value="validators" data-testid="tab-validators">
            {" "}
            <Users className="h-4 w-4 mr-2" /> Validators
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
                <Layers className="h-5 w-5" /> Restaking Protocols
              </CardTitle>{" "}
              <CardDescription>Liquid staking protocols with TVL, slashing</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingProtocols ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : protocols.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Layers className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No restaking protocols configured</p>{" "}
                  <p className="text-xs mt-1">Add protocols to start tracking compliance</p>{" "}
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
                              <Layers className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{protocol.name}</p>{" "}
                              <p className="text-xs text-muted-foreground">{protocol.chain}</p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Badge
                              className={slashingRiskColors[protocol.slashingRisk]}
                              variant="outline"
                            >
                              {" "}
                              <AlertTriangle className="h-3 w-3 mr-1" /> {protocol.slashingRisk}{" "}
                              slashing risk
                            </Badge>{" "}
                            {protocol.isCompliant ? (
                              <Badge
                                variant="outline"
                                className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                              >
                                {" "}
                                <CheckCircle className="h-3 w-3 mr-1" /> Compliant
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                              >
                                {" "}
                                <AlertTriangle className="h-3 w-3 mr-1" /> Non-Compliant
                              </Badge>
                            )}
                          </div>{" "}
                        </div>{" "}
                        <div className="grid grid-cols-4 gap-4 mt-3 text-sm">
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
                            <p className="text-muted-foreground">Validators</p>{" "}
                            <p className="font-medium">
                              {protocol.validatorCount.toLocaleString()}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">APY</p>{" "}
                            <p className="font-medium">{protocol.apy.toFixed(2)}%</p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Concentration</p>{" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Progress
                                value={protocol.concentrationScore}
                                className="h-2 flex-1"
                              />{" "}
                              <span className="font-medium text-xs">
                                {protocol.concentrationScore}%
                              </span>{" "}
                            </div>{" "}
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
        <TabsContent value="validators" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Users className="h-5 w-5" /> Validator Overview
              </CardTitle>{" "}
              <CardDescription>Tracked validators with stake amounts</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingValidators ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-28" />
                  ))}
                </div>
              ) : validators.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Users className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No validators tracked</p>{" "}
                  <p className="text-xs mt-1">
                    Validators will appear when protocols are configured
                  </p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {validators.map((validator) => (
                      <div
                        key={validator.id}
                        className="p-4 rounded-md border"
                        data-testid={`validator-${validator.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Activity className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{validator.name}</p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {validator.protocolName}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <Badge
                            className={validatorStatusColors[validator.status]}
                            variant="outline"
                          >
                            {" "}
                            {formatStatus(validator.status)}
                          </Badge>{" "}
                        </div>{" "}
                        <div className="grid grid-cols-4 gap-4 mt-3 text-sm">
                          {" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Stake Amount</p>{" "}
                            <p className="font-medium">
                              {formatCurrencyDollars(validator.stakeAmount)}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Uptime</p>{" "}
                            <p className="font-medium">{validator.uptime.toFixed(2)}%</p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Commission</p>{" "}
                            <p className="font-medium">{validator.commission}%</p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-muted-foreground">Last Attestation</p>{" "}
                            <p className="font-medium">
                              {" "}
                              {format(new Date(validator.lastAttestationAt), "MMM d, HH:mm")}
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
      </Tabs>{" "}
    </div>
  );
}
