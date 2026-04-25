import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Plus,
  ShieldCheck,
  Globe,
  Activity,
  CheckCircle2,
  AlertCircle,
  Network,
  Layers,
  Search,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const networkSchema = z.object({
  name: z.string().min(1, "Name is required"),
  token: z.string().min(1, "Native token is required"),
  chainId: z.string().min(1, "Chain ID is required"),
  type: z.enum(["layer1", "layer2", "sidechain", "rollup"]),
  compliancePriority: z.enum(["high", "medium", "low"]),
});

type NetworkType = "all" | "layer1" | "layer2" | "sidechain" | "rollup";

interface NetworkData {
  id: string;
  name: string;
  nativeToken: string;
  chainId: string;
  type: "layer1" | "layer2" | "sidechain" | "rollup";
  compliancePriority: "high" | "medium" | "low";
  monitoringStatus: "active" | "inactive" | "warning";
  travelRuleSupport: boolean;
  analyticsCoverage: number;
  regulatoryStatus: string;
  restrictedJurisdictions: string[];
}

export function MultiChainComplianceContent() {
  return <MultiChainCompliance showHeader={false} />;
}

export default function MultiChainCompliance({ showHeader = true }: { showHeader?: boolean } = {}) {
  const [filterType, setFilterType] = useState<NetworkType>("all");
  const {
    data: networks,
    isLoading,
    isError,
  } = useQuery<NetworkData[]>({
    queryKey: ["/api/multichain/networks"],
  });

  const form = useForm<z.infer<typeof networkSchema>>({
    resolver: zodResolver(networkSchema),
    defaultValues: {
      name: "",
      token: "",
      chainId: "",
      type: "layer1",
      compliancePriority: "medium",
    },
  });

  const onSubmit = (values: z.infer<typeof networkSchema>) => {};

  const filteredNetworks =
    networks?.filter((n) => filterType === "all" || n.type === filterType) || [];

  const stats = [
    {
      label: "Total Networks",
      value: networks?.length || 0,
      icon: Network,
      testId: "stat-total-networks",
    },
    {
      label: "Live Integrations",
      value: networks?.filter((n) => n.monitoringStatus === "active").length || 0,
      icon: Activity,
      testId: "stat-live-integrations",
    },
    {
      label: "Travel Rule Enabled",
      value: networks?.filter((n) => n.travelRuleSupport).length || 0,
      icon: ShieldCheck,
      testId: "stat-travel-rule",
    },
    {
      label: "Analytics Coverage",
      value: networks?.length
        ? `${Math.round(networks.reduce((acc, n) => acc + (n.analyticsCoverage || 0), 0) / networks.length)}%`
        : "0%",
      icon: Globe,
      testId: "stat-analytics-coverage",
    },
  ];

  const groupedNetworks = filteredNetworks.reduce(
    (acc, network) => {
      const type = network.type;
      if (!acc[type]) acc[type] = [];
      acc[type].push(network);
      return acc;
    },
    {} as Record<string, NetworkData[]>,
  );

  return (
    <div
      className={showHeader ? "flex-1 space-y-8 p-8 pt-6" : "space-y-6"}
      data-testid="page-multichain-compliance"
    >
      {" "}
      {showHeader && (
        <div className="flex items-center justify-between space-y-2 flex-wrap gap-4">
          {" "}
          <div>
            {" "}
            <h2 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">
              Multi-Chain Compliance Orchestration
            </h2>{" "}
            <p className="text-muted-foreground" data-testid="text-page-subtitle">
              Unified monitoring and policy enforcement
            </p>{" "}
          </div>{" "}
          <div className="flex items-center space-x-2">
            {" "}
            <Dialog>
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-add-network">
                  {" "}
                  <Plus className="mr-2 h-4 w-4" /> Add Network
                </Button>
              </DialogTrigger>{" "}
              <DialogContent className="sm:max-w-[425px]">
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>Add New Network</DialogTitle>{" "}
                  <DialogDescription>
                    {" "}
                    Configure compliance monitoring for a new blockchain network.
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <Form {...form}>
                  {" "}
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    {" "}
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Network Name</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="Ethereum Mainnet"
                              {...field}
                              data-testid="input-network-name"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="token"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Native Token</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="ETH"
                              {...field}
                              data-testid="input-network-token"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="chainId"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Chain ID</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="1"
                              {...field}
                              data-testid="input-network-chainid"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Network Type</FormLabel>{" "}
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger data-testid="select-network-type">
                                {" "}
                                <SelectValue placeholder="Select type" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              <SelectItem value="layer1">Layer 1</SelectItem>{" "}
                              <SelectItem value="layer2">Layer 2</SelectItem>{" "}
                              <SelectItem value="sidechain">Sidechain</SelectItem>{" "}
                              <SelectItem value="rollup">Rollup</SelectItem>{" "}
                            </SelectContent>{" "}
                          </Select>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <DialogFooter>
                      {" "}
                      <Button type="submit" data-testid="button-submit-network">
                        Configure Network
                      </Button>{" "}
                    </DialogFooter>{" "}
                  </form>{" "}
                </Form>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {" "}
        {stats.map((stat, i) => (
          <Card key={i} className="hover-elevate" data-testid={stat.testId}>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
              {" "}
              <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>{" "}
              <stat.icon className="h-4 w-4 text-muted-foreground" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-2xl font-bold" data-testid={`text-stat-value-${i}`}>
                {stat.value}
              </div>{" "}
            </CardContent>{" "}
          </Card>
        ))}
      </div>{" "}
      <div className="flex items-center space-x-2">
        {" "}
        <div className="flex-1">
          {" "}
          <div className="flex items-center space-x-2">
            {" "}
            <Select value={filterType} onValueChange={(v) => setFilterType(v as NetworkType)}>
              {" "}
              <SelectTrigger className="w-[180px]" data-testid="filter-network-type">
                {" "}
                <SelectValue placeholder="Filter by type" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Networks</SelectItem>{" "}
                <SelectItem value="layer1">Layer 1</SelectItem>{" "}
                <SelectItem value="layer2">Layer 2</SelectItem>{" "}
                <SelectItem value="sidechain">Sidechain</SelectItem>{" "}
                <SelectItem value="rollup">Rollup</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[300px] w-full" data-testid={`skeleton-network-${i}`} />
          ))}
        </div>
      ) : Object.keys(groupedNetworks).length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-12 text-center"
          data-testid="empty-networks-state"
        >
          {" "}
          <Network className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />{" "}
          <h3 className="text-lg font-medium text-foreground">No blockchain networks found</h3>{" "}
          <p className="text-sm text-muted-foreground mt-1 max-w-md">
            Map your multi-chain exposure across Layer 1, Layer 2, and sidechains. Track regulatory
            status, Travel Rule support, and jurisdiction-specific restrictions for each network.
          </p>{" "}
          <p className="text-xs text-muted-foreground/70 italic mt-2">
            MiCA Art. 68 and FATF Recommendation 16 require CASPs to monitor cross-chain compliance.
          </p>{" "}
        </div>
      ) : (
        <div className="space-y-8">
          {" "}
          {Object.entries(groupedNetworks).map(([type, typeNetworks]) => (
            <div key={type} className="space-y-4">
              {" "}
              <h3
                className="text-lg font-semibold capitalize flex items-center gap-2"
                data-testid={`text-network-group-${type}`}
              >
                {" "}
                <Layers className="h-5 w-5" /> {type.replace("layer", "Layer ")}
              </h3>{" "}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {" "}
                {typeNetworks.map((network) => (
                  <Card
                    key={network.id}
                    className="hover-elevate"
                    data-testid={`card-network-${network.id}`}
                  >
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
                      {" "}
                      <div className="space-y-1">
                        {" "}
                        <CardTitle
                          className="text-xl font-bold"
                          data-testid={`text-network-name-${network.id}`}
                        >
                          {network.name}
                        </CardTitle>{" "}
                        <CardDescription className="flex items-center gap-2">
                          {" "}
                          <Badge
                            variant="outline"
                            className="font-mono"
                            data-testid={`text-network-token-${network.id}`}
                          >
                            {network.nativeToken}
                          </Badge>{" "}
                          <span
                            className="text-xs"
                            data-testid={`text-network-chainid-${network.id}`}
                          >
                            ID: {network.chainId}
                          </span>{" "}
                        </CardDescription>{" "}
                      </div>{" "}
                      <Badge
                        variant={
                          network.compliancePriority === "high" ? "destructive" : "secondary"
                        }
                        className="text-xs"
                        data-testid={`badge-priority-${network.id}`}
                      >
                        {" "}
                        {network.compliancePriority.toUpperCase()} PRIORITY
                      </Badge>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-4">
                      {" "}
                      <div className="flex flex-wrap gap-2">
                        {" "}
                        <Badge
                          variant="outline"
                          className="flex items-center gap-1"
                          data-testid={`badge-monitoring-${network.id}`}
                        >
                          {" "}
                          {network.monitoringStatus === "active" ? (
                            <CheckCircle2 className="h-3 w-3 text-green-500" />
                          ) : (
                            <AlertCircle className="h-3 w-3 text-yellow-500" />
                          )}
                          {network.monitoringStatus.toUpperCase()}
                        </Badge>{" "}
                        {network.travelRuleSupport && (
                          <Badge
                            variant="outline"
                            className="flex items-center gap-1"
                            data-testid={`badge-travel-rule-${network.id}`}
                          >
                            {" "}
                            <ShieldCheck className="h-3 w-3 text-primary" /> TRAVEL RULE
                          </Badge>
                        )}
                        <Badge
                          variant="outline"
                          className="flex items-center gap-1"
                          data-testid={`badge-analytics-${network.id}`}
                        >
                          {" "}
                          <Activity className="h-3 w-3 text-primary" /> {network.analyticsCoverage}%
                          COVERAGE
                        </Badge>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <p className="text-xs font-semibold text-muted-foreground uppercase">
                          Regulatory Status
                        </p>{" "}
                        <p className="text-sm" data-testid={`text-regulatory-status-${network.id}`}>
                          {network.regulatoryStatus}
                        </p>{" "}
                      </div>{" "}
                      {network.restrictedJurisdictions &&
                        network.restrictedJurisdictions.length > 0 && (
                          <div className="space-y-2">
                            {" "}
                            <p className="text-xs font-semibold text-muted-foreground uppercase">
                              Restricted Jurisdictions
                            </p>{" "}
                            <div className="flex flex-wrap gap-1">
                              {" "}
                              {network.restrictedJurisdictions.map((j) => (
                                <Badge
                                  key={j}
                                  variant="destructive"
                                  className="text-xs px-1.5 py-0"
                                  data-testid={`badge-restricted-${network.id}-${j}`}
                                >
                                  {" "}
                                  {j}
                                </Badge>
                              ))}
                            </div>{" "}
                          </div>
                        )}
                    </CardContent>{" "}
                  </Card>
                ))}
              </div>{" "}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
