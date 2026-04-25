import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTabUrl } from "@/hooks/use-tab-url";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Dialog,
  DialogContent,
  DialogDescription,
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
import { WalletAddress } from "@/components/integrations/WalletAddress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Layers,
  Plus,
  AlertTriangle,
  CheckCircle,
  Shield,
  Activity,
  Zap,
  RefreshCw,
  Eye,
  AlertCircle,
  Ban,
  DollarSign,
  Loader2,
  Droplet,
} from "lucide-react";
import { format } from "date-fns";
import { LiquidityPoolTab } from "./LiquidityPoolCompliance";
import { FlashLoanTab } from "./FlashLoanRisk";
import { MEVProtectionTab } from "./MEVProtection";
import { RestakingTab } from "./RestakingCompliance";

interface DeFiProtocol {
  id: string;
  name: string;
  type: "dex" | "lending" | "staking" | "bridge";
  chain: string;
  tvl: number;
  complianceStatus: "compliant" | "review" | "non_compliant";
  flashLoanRisk: boolean;
  reentrancyRisk: boolean;
  oracleManipulationRisk: boolean;
  contractAddresses: string[];
  lastAudit: string;
  orgId: string;
}

interface DeFiTransaction {
  id: string;
  txHash: string;
  protocolId: string;
  protocolName: string;
  type: "swap" | "deposit" | "withdraw" | "borrow" | "repay" | "liquidate" | "bridge";
  amount: number;
  asset: string;
  riskFlags: string[];
  status: "pending" | "confirmed" | "flagged";
  timestamp: string;
}

const protocolSchema = z.object({
  name: z.string().min(1, "Protocol name is required"),
  type: z.enum(["dex", "lending", "staking", "bridge"]),
  chain: z.string().min(1, "Chain is required"),
  contractAddresses: z.string().min(1, "At least one contract address is required"),
});

type ProtocolFormData = z.infer<typeof protocolSchema>;

function getComplianceBadge(status: DeFiProtocol["complianceStatus"]) {
  switch (status) {
    case "compliant":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Compliant
        </Badge>
      );
    case "review":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
        >
          {" "}
          <Eye className="h-3 w-3 mr-1" /> Under Review
        </Badge>
      );
    case "non_compliant":
      return (
        <Badge variant="destructive">
          {" "}
          <Ban className="h-3 w-3 mr-1" /> Non-Compliant
        </Badge>
      );
  }
}

function getTypeBadge(type: DeFiProtocol["type"]) {
  const styles: Record<string, string> = {
    dex: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    lending: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    staking: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    bridge: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  };
  return (
    <Badge variant="outline" className={`${styles[type]} border-0`}>
      {" "}
      {type.toUpperCase()}
    </Badge>
  );
}

function formatTVL(tvl: number): string {
  if (tvl >= 1e9) return `$${(tvl / 1e9).toFixed(2)}B`;
  if (tvl >= 1e6) return `$${(tvl / 1e6).toFixed(2)}M`;
  if (tvl >= 1e3) return `$${(tvl / 1e3).toFixed(2)}K`;
  return `$${tvl.toFixed(2)}`;
}

const DEFI_VALID_TABS = ["protocols", "liquidity", "flash-loans", "mev", "restaking"] as const;

export default function DeFiCompliance() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [activeTab, handleTabChange] = useTabUrl("/defi-compliance", "protocols", DEFI_VALID_TABS);
  const { toast } = useToast();

  const {
    data: protocolsData,
    isLoading: protocolsLoading,
    isError: protocolsError,
  } = useQuery<{ protocols: DeFiProtocol[]; total: number }>({
    queryKey: ["/api/defi/protocols"],
  });

  const {
    data: transactionsData,
    isLoading: transactionsLoading,
    isError: transactionsError,
  } = useQuery<{ transactions: DeFiTransaction[]; total: number }>({
    queryKey: ["/api/defi/transactions"],
  });

  const form = useForm<ProtocolFormData>({
    resolver: zodResolver(protocolSchema),
    defaultValues: {
      name: "",
      type: "dex",
      chain: "",
      contractAddresses: "",
    },
  });

  const addProtocolMutation = useMutation({
    mutationFn: async (data: ProtocolFormData) => {
      const response = await apiRequest("POST", "/api/defi/protocols", {
        ...data,
        contractAddresses: data.contractAddresses.split(",").map((a) => a.trim()),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/defi/protocols"] });
      toast({
        title: "Protocol Added",
        description: "DeFi protocol has been added for monitoring.",
      });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add Protocol",
        description: error?.message || "Could not add the protocol. Please try again.",
        variant: "destructive",
      });
    },
  });

  const protocols = protocolsData?.protocols || [];
  const transactions = transactionsData?.transactions || [];

  const monitoredProtocols = protocols.length;
  const flaggedProtocols = protocols.filter(
    (p) => p.complianceStatus === "non_compliant" || p.complianceStatus === "review",
  ).length;
  const totalTVL = protocols.reduce((sum, p) => sum + p.tvl, 0);

  const onSubmit = (data: ProtocolFormData) => {
    addProtocolMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      {" "}
      <div
        className="flex flex-wrap items-start justify-between gap-4"
        data-testid="header-defi-compliance"
      >
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="title-defi-compliance">
            {" "}
            DeFi Protocol Compliance
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="description-defi-compliance">
            Monitor decentralized finance protocols
          </p>{" "}
        </div>{" "}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-add-protocol">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> Add Protocol
            </Button>
          </DialogTrigger>{" "}
          <DialogContent>
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Add DeFi Protocol</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Add a new protocol to monitor for compliance and security risks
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
                      <FormLabel>Protocol Name</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="Uniswap V3"
                          {...field}
                          data-testid="input-protocol-name"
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
                      <FormLabel>Protocol Type</FormLabel>{" "}
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-protocol-type">
                            {" "}
                            <SelectValue placeholder="Select type" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="dex">DEX</SelectItem>{" "}
                          <SelectItem value="lending">Lending</SelectItem>{" "}
                          <SelectItem value="staking">Staking</SelectItem>{" "}
                          <SelectItem value="bridge">Bridge</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="chain"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Chain</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="Ethereum"
                          {...field}
                          data-testid="input-protocol-chain"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="contractAddresses"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Contract Addresses</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="0x..., 0x... (comma separated)"
                          {...field}
                          data-testid="input-contract-addresses"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={addProtocolMutation.isPending}
                  data-testid="button-submit-protocol"
                >
                  {" "}
                  {addProtocolMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Add Protocol
                </Button>{" "}
              </form>{" "}
            </Form>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={handleTabChange} data-testid="tabs-defi-compliance">
        {" "}
        <TabsList data-testid="tabs-list-defi">
          {" "}
          <TabsTrigger value="protocols" data-testid="tab-trigger-protocols">
            Protocols
          </TabsTrigger>{" "}
          <TabsTrigger value="liquidity" data-testid="tab-trigger-liquidity">
            {" "}
            <Droplet className="h-4 w-4 mr-2" /> Liquidity Pools
          </TabsTrigger>{" "}
          <TabsTrigger value="flash-loans" data-testid="tab-trigger-flash-loans">
            {" "}
            <Zap className="h-4 w-4 mr-2" /> Flash Loans
          </TabsTrigger>{" "}
          <TabsTrigger value="mev" data-testid="tab-trigger-mev">
            {" "}
            <Shield className="h-4 w-4 mr-2" /> MEV Protection
          </TabsTrigger>{" "}
          <TabsTrigger value="restaking" data-testid="tab-trigger-restaking">
            {" "}
            <Layers className="h-4 w-4 mr-2" /> Restaking
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="protocols" className="mt-6">
          {" "}
          <div className="grid gap-4 md:grid-cols-3">
            {" "}
            <Card data-testid="stat-monitored-protocols">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Monitored Protocols</CardTitle>{" "}
                <Layers className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="value-monitored-protocols">
                  {" "}
                  {monitoredProtocols}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Active monitoring</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="stat-flagged-protocols">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Flagged Protocols</CardTitle>{" "}
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div
                  className="text-2xl font-bold text-orange-600 dark:text-orange-400"
                  data-testid="value-flagged-protocols"
                >
                  {" "}
                  {flaggedProtocols}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Require attention</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="stat-total-tvl">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Total TVL Monitored</CardTitle>{" "}
                <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="value-total-tvl">
                  {" "}
                  {formatTVL(totalTVL)}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Across all protocols</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Layers className="h-5 w-5" /> Protocol Overview
              </CardTitle>{" "}
              <CardDescription>DeFi protocols monitored for compliance</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {protocolsLoading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-48" />
                  ))}
                </div>
              ) : protocols.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Layers className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No protocols monitored</p>{" "}
                  <p className="text-xs mt-1">Add a DeFi protocol to begin monitoring</p>{" "}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {" "}
                  {protocols.map((protocol) => (
                    <div
                      key={protocol.id}
                      className="p-4 rounded-md border bg-card/50"
                      data-testid={`card-protocol-${protocol.id}`}
                    >
                      {" "}
                      <div className="flex items-center justify-between mb-3">
                        {" "}
                        <span className="font-medium">{protocol.name}</span>{" "}
                        {getComplianceBadge(protocol.complianceStatus)}
                      </div>{" "}
                      <div className="flex flex-wrap gap-2 mb-3">
                        {" "}
                        {getTypeBadge(protocol.type)}
                        <Badge variant="secondary">{protocol.chain}</Badge>{" "}
                      </div>{" "}
                      <div className="text-lg font-bold mb-3">{formatTVL(protocol.tvl)}</div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <p className="text-xs text-muted-foreground font-medium">
                          Risk Indicators
                        </p>{" "}
                        <div className="flex flex-wrap gap-1">
                          {" "}
                          {protocol.flashLoanRisk && (
                            <Badge
                              variant="outline"
                              className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0 text-xs"
                              data-testid={`risk-flashloan-${protocol.id}`}
                            >
                              {" "}
                              <Zap className="h-3 w-3 mr-1" /> Flash Loan
                            </Badge>
                          )}
                          {protocol.reentrancyRisk && (
                            <Badge
                              variant="outline"
                              className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0 text-xs"
                              data-testid={`risk-reentrancy-${protocol.id}`}
                            >
                              {" "}
                              <RefreshCw className="h-3 w-3 mr-1" /> Reentrancy
                            </Badge>
                          )}
                          {protocol.oracleManipulationRisk && (
                            <Badge
                              variant="outline"
                              className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border-0 text-xs"
                              data-testid={`risk-oracle-${protocol.id}`}
                            >
                              {" "}
                              <Eye className="h-3 w-3 mr-1" /> Oracle
                            </Badge>
                          )}
                          {!protocol.flashLoanRisk &&
                            !protocol.reentrancyRisk &&
                            !protocol.oracleManipulationRisk && (
                              <Badge
                                variant="outline"
                                className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0 text-xs"
                              >
                                {" "}
                                <CheckCircle className="h-3 w-3 mr-1" /> No Known Risks
                              </Badge>
                            )}
                        </div>{" "}
                      </div>{" "}
                      <p className="text-xs text-muted-foreground mt-3">
                        {" "}
                        Last audit: {format(new Date(protocol.lastAudit), "MMM d, yyyy")}
                      </p>{" "}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Activity className="h-5 w-5" /> Transaction Monitoring
              </CardTitle>{" "}
              <CardDescription>Real-time monitoring of DeFi transactions with</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {transactionsLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : transactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Activity className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No transactions recorded</p>{" "}
                  <p className="text-xs mt-1">
                    Transactions will appear here once protocols are monitored
                  </p>{" "}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  {" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Transaction</TableHead> <TableHead>Protocol</TableHead>{" "}
                        <TableHead>Type</TableHead> <TableHead>Amount</TableHead>{" "}
                        <TableHead>Risk Flags</TableHead> <TableHead>Status</TableHead>{" "}
                        <TableHead>Time</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {transactions.map((tx) => (
                        <TableRow key={tx.id} data-testid={`row-transaction-${tx.id}`}>
                          {" "}
                          <TableCell>
                            {" "}
                            <WalletAddress address={tx.txHash} />{" "}
                          </TableCell>{" "}
                          <TableCell>{tx.protocolName}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="secondary">{tx.type}</Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {tx.amount.toLocaleString()} {tx.asset}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex gap-1 flex-wrap">
                              {" "}
                              {tx.riskFlags.length === 0 ? (
                                <Badge
                                  variant="outline"
                                  className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0 text-xs"
                                >
                                  {" "}
                                  <CheckCircle className="h-3 w-3 mr-1" /> Clean
                                </Badge>
                              ) : (
                                tx.riskFlags.map((flag, i) => (
                                  <Badge
                                    key={i}
                                    variant="outline"
                                    className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0 text-xs"
                                  >
                                    {" "}
                                    <AlertCircle className="h-3 w-3 mr-1" /> {flag}
                                  </Badge>
                                ))
                              )}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {tx.status === "confirmed" && (
                              <Badge
                                variant="outline"
                                className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
                              >
                                {" "}
                                Confirmed
                              </Badge>
                            )}
                            {tx.status === "pending" && (
                              <Badge
                                variant="outline"
                                className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
                              >
                                {" "}
                                Pending
                              </Badge>
                            )}
                            {tx.status === "flagged" && (
                              <Badge variant="destructive">Flagged</Badge>
                            )}
                          </TableCell>{" "}
                          <TableCell className="text-muted-foreground text-sm">
                            {" "}
                            {format(new Date(tx.timestamp), "MMM d, HH:mm")}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="liquidity" className="mt-6">
          {" "}
          <LiquidityPoolTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="flash-loans" className="mt-6">
          {" "}
          <FlashLoanTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="mev" className="mt-6">
          {" "}
          <MEVProtectionTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="restaking" className="mt-6">
          {" "}
          <RestakingTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
