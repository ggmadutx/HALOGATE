import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "wouter";
import { useTabUrl } from "@/hooks/use-tab-url";
import { GovernanceAttacksTab } from "./GovernanceAttacks";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Users,
  Plus,
  CheckCircle,
  AlertTriangle,
  Clock,
  Shield,
  Vote,
  Loader2,
  AlertCircle,
  Wallet,
  FileText,
  Scale,
  Ban,
  DollarSign,
  ArrowRight,
} from "lucide-react";
import { format } from "date-fns";

interface DAOOrganization {
  id: string;
  name: string;
  chain: string;
  treasuryValue: number;
  legalWrapperType: "none" | "foundation" | "llc" | "association" | "cooperative";
  tokenSymbol: string;
  holderCount: number;
  multiSigThreshold: string;
  governanceType: "token" | "multisig" | "hybrid";
  orgId: string;
}

interface DAOProposal {
  id: string;
  daoId: string;
  daoName: string;
  title: string;
  type: "treasury" | "governance" | "upgrade" | "parameter" | "other";
  status: "active" | "passed" | "rejected" | "executed" | "cancelled";
  complianceReviewStatus: "pending" | "approved" | "flagged" | "rejected";
  treasuryImpact: number | null;
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
  quorum: number;
  endDate: string;
  riskFlags: string[];
}

const daoSchema = z.object({
  name: z.string().min(1, "DAO name is required"),
  chain: z.string().min(1, "Chain is required"),
  tokenSymbol: z.string().min(1, "Token symbol is required"),
  legalWrapperType: z.enum(["none", "foundation", "llc", "association", "cooperative"]),
  multiSigThreshold: z.string().min(1, "Multi-sig threshold is required"),
});

type DAOFormData = z.infer<typeof daoSchema>;

function getLegalWrapperBadge(type: DAOOrganization["legalWrapperType"]) {
  const styles: Record<string, string> = {
    none: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    foundation: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    llc: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    association: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    cooperative: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  };
  const labels: Record<string, string> = {
    none: "No Wrapper",
    foundation: "Foundation",
    llc: "LLC",
    association: "Association",
    cooperative: "Cooperative",
  };
  return (
    <Badge variant="outline" className={`${styles[type]} border-0`}>
      {" "}
      <Scale className="h-3 w-3 mr-1" /> {labels[type]}
    </Badge>
  );
}

function getProposalStatusBadge(status: DAOProposal["status"]) {
  switch (status) {
    case "active":
      return (
        <Badge
          variant="outline"
          className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0"
        >
          {" "}
          <Clock className="h-3 w-3 mr-1" /> Active
        </Badge>
      );
    case "passed":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Passed
        </Badge>
      );
    case "rejected":
      return (
        <Badge
          variant="outline"
          className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0"
        >
          {" "}
          <Ban className="h-3 w-3 mr-1" /> Rejected
        </Badge>
      );
    case "executed":
      return (
        <Badge
          variant="outline"
          className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border-0"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Executed
        </Badge>
      );
    case "cancelled":
      return (
        <Badge
          variant="outline"
          className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
        >
          {" "}
          Cancelled
        </Badge>
      );
  }
}

function getComplianceReviewBadge(status: DAOProposal["complianceReviewStatus"]) {
  switch (status) {
    case "pending":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
        >
          {" "}
          <Clock className="h-3 w-3 mr-1" /> Pending
        </Badge>
      );
    case "approved":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Approved
        </Badge>
      );
    case "flagged":
      return (
        <Badge
          variant="outline"
          className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0"
        >
          {" "}
          <AlertTriangle className="h-3 w-3 mr-1" /> Flagged
        </Badge>
      );
    case "rejected":
      return (
        <Badge variant="destructive">
          {" "}
          <Ban className="h-3 w-3 mr-1" /> Rejected
        </Badge>
      );
  }
}

function getProposalTypeBadge(type: DAOProposal["type"]) {
  const styles: Record<string, string> = {
    treasury: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    governance: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    upgrade: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    parameter: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    other: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  };
  return (
    <Badge variant="outline" className={`${styles[type]} border-0`}>
      {" "}
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </Badge>
  );
}

function formatTreasury(value: number): string {
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
  return `$${value.toFixed(2)}`;
}

const DAO_VALID_TABS = ["governance", "proposals", "treasury", "legal"] as const;

export default function DAOGovernance() {
  const [activeTab, handleTabChange] = useTabUrl("/dao-governance", "governance", DAO_VALID_TABS);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();

  const {
    data: organizationsData,
    isLoading: orgsLoading,
    isError: orgsError,
  } = useQuery<{ organizations: DAOOrganization[]; total: number }>({
    queryKey: ["/api/dao/organizations"],
  });

  const {
    data: proposalsData,
    isLoading: proposalsLoading,
    isError: proposalsError,
  } = useQuery<{ proposals: DAOProposal[]; total: number }>({
    queryKey: ["/api/dao/proposals"],
  });

  const form = useForm<DAOFormData>({
    resolver: zodResolver(daoSchema),
    defaultValues: {
      name: "",
      chain: "",
      tokenSymbol: "",
      legalWrapperType: "none",
      multiSigThreshold: "",
    },
  });

  const addDAOMutation = useMutation({
    mutationFn: async (data: DAOFormData) => {
      const response = await apiRequest("POST", "/api/dao/organizations", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dao/organizations"] });
      toast({
        title: "DAO Added",
        description: "DAO has been added for governance monitoring.",
      });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Failed to Add DAO",
        description: "Could not add the DAO. Please try again.",
        variant: "destructive",
      });
    },
  });

  const organizations = organizationsData?.organizations || [];
  const proposals = proposalsData?.proposals || [];

  const daosMonitored = organizations.length;
  const activeProposals = proposals.filter((p) => p.status === "active").length;
  const flaggedProposals = proposals.filter(
    (p) => p.complianceReviewStatus === "flagged" || p.riskFlags.length > 0,
  ).length;
  const totalTreasury = organizations.reduce((sum, d) => sum + d.treasuryValue, 0);

  const onSubmit = (data: DAOFormData) => {
    addDAOMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      {" "}
      <div
        className="flex flex-wrap items-start justify-between gap-4"
        data-testid="header-dao-governance"
      >
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="title-dao-governance">
            {" "}
            DAO Governance Compliance
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="description-dao-governance">
            Monitor decentralized autonomous organization governance
          </p>{" "}
        </div>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={handleTabChange} data-testid="tabs-dao-governance">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="governance" data-testid="tab-governance">
            Governance
          </TabsTrigger>{" "}
          <TabsTrigger value="attacks" data-testid="tab-attacks">
            Attack Prevention
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="governance">
          {" "}
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            {" "}
            <DialogTrigger asChild>
              <Button data-testid="button-add-dao" className="mb-4">
                {" "}
                <Plus className="h-4 w-4 mr-2" /> Add DAO
              </Button>
            </DialogTrigger>{" "}
            <DialogContent>
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Add DAO for Monitoring</DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Add a DAO to monitor governance and compliance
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
                        <FormLabel>DAO Name</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="Uniswap DAO"
                            {...field}
                            data-testid="input-dao-name"
                          />{" "}
                        </FormControl>{" "}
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
                            data-testid="input-dao-chain"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="tokenSymbol"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Token Symbol</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="UNI"
                            {...field}
                            data-testid="input-token-symbol"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="legalWrapperType"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Legal Wrapper</FormLabel>{" "}
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          {" "}
                          <FormControl>
                            {" "}
                            <SelectTrigger data-testid="select-legal-wrapper">
                              {" "}
                              <SelectValue placeholder="Select wrapper type" />{" "}
                            </SelectTrigger>{" "}
                          </FormControl>{" "}
                          <SelectContent>
                            {" "}
                            <SelectItem value="none">No Wrapper</SelectItem>{" "}
                            <SelectItem value="foundation">Foundation</SelectItem>{" "}
                            <SelectItem value="llc">LLC</SelectItem>{" "}
                            <SelectItem value="association">Association</SelectItem>{" "}
                            <SelectItem value="cooperative">Cooperative</SelectItem>{" "}
                          </SelectContent>{" "}
                        </Select>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="multiSigThreshold"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Multi-Sig Threshold</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="3/5"
                            {...field}
                            data-testid="input-multisig-threshold"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={addDAOMutation.isPending}
                    data-testid="button-submit-dao"
                  >
                    {" "}
                    {addDAOMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    Add DAO
                  </Button>{" "}
                </form>{" "}
              </Form>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
          <div className="grid gap-4 md:grid-cols-4">
            {" "}
            <Card data-testid="stat-daos-monitored">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">DAOs Monitored</CardTitle>{" "}
                <Users className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="value-daos-monitored">
                  {" "}
                  {daosMonitored}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Active monitoring</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="stat-active-proposals">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Active Proposals</CardTitle>{" "}
                <Vote className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div
                  className="text-2xl font-bold text-blue-600 dark:text-blue-400"
                  data-testid="value-active-proposals"
                >
                  {" "}
                  {activeProposals}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Currently voting</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="stat-flagged-proposals">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Flagged Proposals</CardTitle>{" "}
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div
                  className="text-2xl font-bold text-orange-600 dark:text-orange-400"
                  data-testid="value-flagged-proposals"
                >
                  {" "}
                  {flaggedProposals}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Require review</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="stat-total-treasury">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Total Treasury</CardTitle>{" "}
                <Wallet className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="value-total-treasury">
                  {" "}
                  {formatTreasury(totalTreasury)}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Under monitoring</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Users className="h-5 w-5" /> Monitored DAOs
              </CardTitle>{" "}
              <CardDescription>
                Decentralized autonomous organizations under governance compliance
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {orgsLoading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-48" />
                  ))}
                </div>
              ) : organizations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Users className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No DAOs monitored</p>{" "}
                  <p className="text-xs mt-1">
                    Add a DAO to begin governance compliance monitoring
                  </p>{" "}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {" "}
                  {organizations.map((dao) => (
                    <div
                      key={dao.id}
                      className="p-4 rounded-md border bg-card/50"
                      data-testid={`card-dao-${dao.id}`}
                    >
                      {" "}
                      <div className="flex items-center justify-between mb-3">
                        {" "}
                        <span className="font-medium">{dao.name}</span>{" "}
                        {getLegalWrapperBadge(dao.legalWrapperType)}
                      </div>{" "}
                      <div className="flex flex-wrap gap-2 mb-3">
                        {" "}
                        <Badge variant="secondary">{dao.chain}</Badge>{" "}
                        <Badge variant="outline">{dao.tokenSymbol}</Badge>{" "}
                      </div>{" "}
                      <div className="text-lg font-bold mb-3">
                        {formatTreasury(dao.treasuryValue)}
                      </div>{" "}
                      <div className="space-y-2 text-sm">
                        {" "}
                        <div className="flex justify-between">
                          {" "}
                          <span className="text-muted-foreground">Holders</span>{" "}
                          <span className="font-medium">
                            {dao.holderCount.toLocaleString()}
                          </span>{" "}
                        </div>{" "}
                        <div className="flex justify-between">
                          {" "}
                          <span className="text-muted-foreground">Multi-Sig</span>{" "}
                          <span className="font-medium">{dao.multiSigThreshold}</span>{" "}
                        </div>{" "}
                        <div className="flex justify-between">
                          {" "}
                          <span className="text-muted-foreground">Governance</span>{" "}
                          <Badge variant="outline" className="text-xs">
                            {" "}
                            {(dao.governanceType || "unknown").charAt(0).toUpperCase() +
                              (dao.governanceType || "unknown").slice(1)}
                          </Badge>{" "}
                        </div>{" "}
                      </div>{" "}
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
                <Vote className="h-5 w-5" /> Proposal Monitoring
              </CardTitle>{" "}
              <CardDescription>Track governance proposals</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {proposalsLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : proposals.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Vote className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No proposals tracked</p>{" "}
                  <p className="text-xs mt-1">
                    Proposals will appear here once DAOs are monitored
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
                        <TableHead>Proposal</TableHead> <TableHead>DAO</TableHead>{" "}
                        <TableHead>Type</TableHead> <TableHead>Status</TableHead>{" "}
                        <TableHead>Compliance</TableHead> <TableHead>Treasury Impact</TableHead>{" "}
                        <TableHead>Votes</TableHead> <TableHead>End Date</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {proposals.map((proposal) => (
                        <TableRow key={proposal.id} data-testid={`row-proposal-${proposal.id}`}>
                          {" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <span className="font-medium max-w-[200px] truncate">
                                {proposal.title}
                              </span>{" "}
                              {proposal.riskFlags.length > 0 && (
                                <AlertTriangle className="h-4 w-4 text-orange-500" />
                              )}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>{proposal.daoName}</TableCell>{" "}
                          <TableCell>{getProposalTypeBadge(proposal.type)}</TableCell>{" "}
                          <TableCell>{getProposalStatusBadge(proposal.status)}</TableCell>{" "}
                          <TableCell>
                            {getComplianceReviewBadge(proposal.complianceReviewStatus)}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {proposal.treasuryImpact !== null ? (
                              <span
                                className={
                                  proposal.treasuryImpact < 0
                                    ? "text-red-600 dark:text-red-400"
                                    : "text-green-600 dark:text-green-400"
                                }
                              >
                                {" "}
                                {proposal.treasuryImpact < 0 ? "-" : "+"}
                                {formatTreasury(Math.abs(proposal.treasuryImpact))}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">N/A</span>
                            )}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="text-xs">
                              {" "}
                              <span className="text-green-600 dark:text-green-400">
                                {proposal.votesFor.toLocaleString()}
                              </span>{" "}
                              <span className="text-muted-foreground"> / </span>{" "}
                              <span className="text-red-600 dark:text-red-400">
                                {proposal.votesAgainst.toLocaleString()}
                              </span>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-muted-foreground text-sm">
                            {" "}
                            {format(new Date(proposal.endDate), "MMM d, yyyy")}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          {/* Related Tools */}
          <Card className="mt-6">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
              <CardDescription>Navigate to related DAO and governance tools</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {" "}
                <Link href="/token-launch">
                  {" "}
                  <div
                    className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                    data-testid="link-related-token-launch"
                  >
                    {" "}
                    <div>
                      <p className="font-medium">Token Launch</p>
                      <p className="text-sm text-muted-foreground">Token issuance compliance</p>
                    </div>{" "}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
                  </div>{" "}
                </Link>{" "}
                <Link href="/smart-contract-audit">
                  {" "}
                  <div
                    className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                    data-testid="link-related-smart-contract-audit"
                  >
                    {" "}
                    <div>
                      <p className="font-medium">Smart Contract Audit</p>
                      <p className="text-sm text-muted-foreground">Contract security analysis</p>
                    </div>{" "}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
                  </div>{" "}
                </Link>{" "}
                <Link href="/airdrop-compliance">
                  {" "}
                  <div
                    className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                    data-testid="link-related-airdrop-compliance"
                  >
                    {" "}
                    <div>
                      <p className="font-medium">Airdrop Compliance</p>
                      <p className="text-sm text-muted-foreground">Distribution tracking</p>
                    </div>{" "}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
                  </div>{" "}
                </Link>{" "}
                <Link href="/readiness-paths">
                  {" "}
                  <div
                    className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                    data-testid="link-related-readiness-paths"
                  >
                    {" "}
                    <div>
                      <p className="font-medium">Compliance Journeys</p>
                      <p className="text-sm text-muted-foreground">Guided compliance paths</p>
                    </div>{" "}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
                  </div>{" "}
                </Link>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="attacks">
          {" "}
          <GovernanceAttacksTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
