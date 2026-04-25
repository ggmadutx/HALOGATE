import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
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
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import {
  Link,
  Plug,
  Activity,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Building2,
  Loader2,
  RefreshCw,
  Pencil,
  Trash2,
  Play,
  Zap,
  Webhook,
  Globe,
  Server,
  FileUp,
  Shield,
  Clock,
  AlertTriangle,
  XCircle,
  Plus,
  Settings,
  Network,
} from "lucide-react";

interface BlockchainConnection {
  id: string;
  name: string;
  customerType: string;
  connectionType: string;
  endpointUrl: string | null;
  supportedChains: string[] | null;
  enableTravelRule: boolean | null;
  enableMicaReporting: boolean | null;
  enableDoraMonitoring: boolean | null;
  enableTransactionMonitoring: boolean | null;
  enableWalletScreening: boolean | null;
  status:
    | "pending_setup"
    | "credentials_required"
    | "testing"
    | "active"
    | "paused"
    | "error"
    | "disconnected"
    | null;
  healthScore: number | null;
  lastSyncAt: string | null;
  createdAt: string | null;
}

function getComplianceFeatures(connection: BlockchainConnection): string[] {
  const features: string[] = [];
  if (connection.enableTransactionMonitoring) features.push("transaction_monitoring");
  if (connection.enableTravelRule) features.push("travel_rule");
  if (connection.enableWalletScreening) features.push("sanctions_screening");
  if (connection.enableMicaReporting) features.push("regulatory_reporting");
  if (connection.enableDoraMonitoring) features.push("risk_scoring");
  return features;
}

const BUSINESS_TYPES = [
  { id: "centralized_exchange", label: "Centralized Exchange", icon: Building2 },
  { id: "decentralized_exchange", label: "Decentralized Exchange", icon: Network },
  { id: "defi_protocol", label: "DeFi Protocol", icon: Zap },
  { id: "stablecoin_issuer", label: "Stablecoin Issuer", icon: Shield },
  { id: "nft_marketplace", label: "NFT Marketplace", icon: Globe },
  { id: "dao", label: "DAO", icon: Settings },
  { id: "custodian", label: "Custodian", icon: Shield },
  { id: "payment_processor", label: "Payment Processor", icon: Activity },
  { id: "wallet_provider", label: "Wallet Provider", icon: Plug },
  { id: "bridge_operator", label: "Bridge Operator", icon: Link },
  { id: "other", label: "Other", icon: Building2 },
];

const CONNECTION_TYPES = [
  {
    id: "api_direct",
    label: "Direct API Integration",
    description: "Direct API integration for real-time data sync",
    icon: Zap,
  },
  {
    id: "webhook_inbound",
    label: "Webhook Integration",
    description: "Receive events from your system via webhooks",
    icon: Webhook,
  },
  {
    id: "travel_rule_network",
    label: "Travel Rule Network",
    description: "Connect via TRISA, Notabene, or other Travel Rule",
    icon: Globe,
  },
  {
    id: "rpc_node",
    label: "RPC Node Connection",
    description: "Direct blockchain node connection for on-chain data",
    icon: Server,
  },
  {
    id: "batch_upload",
    label: "Batch Upload",
    description: "Upload transaction files in batch (CSV, JSON)",
    icon: FileUp,
  },
  {
    id: "custody_api",
    label: "Custody Provider API",
    description: "Connect via custody provider APIs (Fireblocks, BitGo)",
    icon: Shield,
  },
];

const SUPPORTED_CHAINS = [
  { id: "ethereum", label: "Ethereum" },
  { id: "polygon", label: "Polygon" },
  { id: "arbitrum", label: "Arbitrum" },
  { id: "optimism", label: "Optimism" },
  { id: "base", label: "Base" },
  { id: "avalanche", label: "Avalanche" },
  { id: "bnb_chain", label: "BNB Chain" },
  { id: "solana", label: "Solana" },
  { id: "bitcoin", label: "Bitcoin" },
];

const COMPLIANCE_FEATURES = [
  { id: "transaction_monitoring", label: "Transaction Monitoring" },
  { id: "travel_rule", label: "Travel Rule Compliance" },
  { id: "sanctions_screening", label: "Sanctions Screening" },
  { id: "kyc_verification", label: "KYC Verification" },
  { id: "aml_checks", label: "AML Checks" },
  { id: "risk_scoring", label: "Risk Scoring" },
  { id: "regulatory_reporting", label: "Regulatory Reporting" },
];

const connectionFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  customerType: z.string().min(1, "Please select a business type"),
  connectionType: z.string().min(1, "Please select a connection type"),
  endpointUrl: z.string().url("Please enter a valid URL").or(z.string().length(0)),
  chains: z.array(z.string()).min(1, "Select at least one chain"),
  complianceFeatures: z.array(z.string()).min(1, "Select at least one compliance feature"),
});

type ConnectionFormData = z.infer<typeof connectionFormSchema>;

function getStatusBadge(status: BlockchainConnection["status"]) {
  switch (status) {
    case "active":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Active
        </Badge>
      );
    case "pending_setup":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
        >
          {" "}
          <Clock className="h-3 w-3 mr-1" /> Pending Setup
        </Badge>
      );
    case "credentials_required":
      return (
        <Badge
          variant="outline"
          className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0"
        >
          {" "}
          <AlertTriangle className="h-3 w-3 mr-1" /> Credentials Required
        </Badge>
      );
    case "testing":
      return (
        <Badge
          variant="outline"
          className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0"
        >
          {" "}
          <Loader2 className="h-3 w-3 mr-1 animate-spin" /> Testing
        </Badge>
      );
    case "paused":
      return (
        <Badge
          variant="outline"
          className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
        >
          {" "}
          <Clock className="h-3 w-3 mr-1" /> Paused
        </Badge>
      );
    case "error":
      return (
        <Badge
          variant="outline"
          className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0"
        >
          {" "}
          <XCircle className="h-3 w-3 mr-1" /> Error
        </Badge>
      );
    case "disconnected":
      return (
        <Badge
          variant="outline"
          className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
        >
          {" "}
          <AlertCircle className="h-3 w-3 mr-1" /> Disconnected
        </Badge>
      );
    default:
      return (
        <Badge
          variant="outline"
          className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
        >
          {" "}
          <AlertCircle className="h-3 w-3 mr-1" /> Unknown
        </Badge>
      );
  }
}

function getHealthScoreBadge(score: number) {
  if (score >= 90) {
    return (
      <Badge
        variant="outline"
        className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
      >
        {" "}
        {score}%
      </Badge>
    );
  } else if (score >= 70) {
    return (
      <Badge
        variant="outline"
        className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
      >
        {" "}
        {score}%
      </Badge>
    );
  } else if (score >= 50) {
    return (
      <Badge
        variant="outline"
        className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0"
      >
        {" "}
        {score}%
      </Badge>
    );
  } else {
    return (
      <Badge
        variant="outline"
        className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0"
      >
        {" "}
        {score}%
      </Badge>
    );
  }
}

function ConnectionWizard({
  onComplete,
  onCancel,
}: {
  onComplete: () => void;
  onCancel: () => void;
}) {
  const [step, setStep] = useState(1);
  const { toast } = useToast();

  const form = useForm<ConnectionFormData>({
    resolver: zodResolver(connectionFormSchema),
    defaultValues: {
      name: "",
      customerType: "",
      connectionType: "",
      endpointUrl: "",
      chains: [],
      complianceFeatures: [],
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: ConnectionFormData) => {
      // Mock implementation for demo
      await new Promise((resolve) => setTimeout(resolve, 800));
      return { id: `conn-${Date.now()}`, ...data, status: "pending_setup", healthScore: null };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-connections"] });
      toast({
        title: "Connection Created",
        description: "Your blockchain connection has been configured",
      });
      onComplete();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create connection. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleNext = async () => {
    if (step === 1) {
      const isValid = await form.trigger("customerType");
      if (isValid) setStep(2);
    } else if (step === 2) {
      const isValid = await form.trigger("connectionType");
      if (isValid) setStep(3);
    } else if (step === 3) {
      const isValid = await form.trigger(["name", "endpointUrl", "chains", "complianceFeatures"]);
      if (isValid) setStep(4);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = form.handleSubmit((data) => {
    createMutation.mutate(data);
  });

  const customerType = form.watch("customerType");
  const connectionType = form.watch("connectionType");

  return (
    <Card className="border-primary/20">
      {" "}
      <CardHeader>
        {" "}
        <div className="flex items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Plug className="h-5 w-5" /> Connect Your System
            </CardTitle>{" "}
            <CardDescription>
              {" "}
              Step {step} of 4 -{" "}
              {step === 1
                ? "Business Type"
                : step === 2
                  ? "Connection Type"
                  : step === 3
                    ? "Configuration"
                    : "Review"}
            </CardDescription>{" "}
          </div>{" "}
          <div className="flex gap-1">
            {" "}
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-2 w-8 rounded-full ${
                  s < step ? "bg-primary" : s === step ? "bg-primary/70" : "bg-muted"
                }`}
                data-testid={`step-indicator-${s}`}
              />
            ))}
          </div>{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <Form {...form}>
          {" "}
          <form onSubmit={handleSubmit} className="space-y-6">
            {" "}
            {step === 1 && (
              <div className="space-y-4">
                {" "}
                <h3 className="text-lg font-medium">What type of business are you?</h3>{" "}
                <p className="text-sm text-muted-foreground">
                  Select the category that best describes your
                </p>{" "}
                <FormField
                  control={form.control}
                  name="customerType"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormControl>
                        {" "}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {" "}
                          {BUSINESS_TYPES.map((type) => {
                            const Icon = type.icon;
                            const isSelected = field.value === type.id;
                            return (
                              <button
                                key={type.id}
                                type="button"
                                onClick={() => field.onChange(type.id)}
                                className={`p-4 rounded-lg border text-left transition-colors ${
                                  isSelected
                                    ? "border-primary bg-primary/5"
                                    : "border-border hover-elevate"
                                }`}
                                data-testid={`button-business-type-${type.id}`}
                              >
                                {" "}
                                <Icon
                                  className={`h-5 w-5 mb-2 ${isSelected ? "text-primary" : "text-muted-foreground"}`}
                                />{" "}
                                <p className="font-medium text-sm">{type.label}</p>{" "}
                              </button>
                            );
                          })}
                        </div>{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>
            )}
            {step === 2 && (
              <div className="space-y-4">
                {" "}
                <h3 className="text-lg font-medium">How would you like to connect?</h3>{" "}
                <p className="text-sm text-muted-foreground">
                  Choose the integration method that works best
                </p>{" "}
                <FormField
                  control={form.control}
                  name="connectionType"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormControl>
                        {" "}
                        <div className="grid gap-3">
                          {" "}
                          {CONNECTION_TYPES.map((type) => {
                            const Icon = type.icon;
                            const isSelected = field.value === type.id;
                            return (
                              <button
                                key={type.id}
                                type="button"
                                onClick={() => field.onChange(type.id)}
                                className={`p-4 rounded-lg border text-left transition-colors flex items-start gap-4 ${
                                  isSelected
                                    ? "border-primary bg-primary/5"
                                    : "border-border hover-elevate"
                                }`}
                                data-testid={`button-connection-type-${type.id}`}
                              >
                                {" "}
                                <div
                                  className={`h-10 w-10 rounded-md flex items-center justify-center flex-shrink-0 ${
                                    isSelected ? "bg-primary/10" : "bg-muted"
                                  }`}
                                >
                                  {" "}
                                  <Icon
                                    className={`h-5 w-5 ${isSelected ? "text-primary" : "text-muted-foreground"}`}
                                  />{" "}
                                </div>{" "}
                                <div className="flex-1 min-w-0">
                                  {" "}
                                  <p className="font-medium">{type.label}</p>{" "}
                                  <p className="text-sm text-muted-foreground">
                                    {type.description}
                                  </p>{" "}
                                </div>{" "}
                                {isSelected && (
                                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>
            )}
            {step === 3 && (
              <div className="space-y-6">
                {" "}
                <h3 className="text-lg font-medium">Configure your connection</h3>{" "}
                <p className="text-sm text-muted-foreground">
                  {" "}
                  Provide the details for your integration
                </p>{" "}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Connection Name</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="e.g., Production API Connection"
                          {...field}
                          data-testid="input-connection-name"
                        />{" "}
                      </FormControl>{" "}
                      <FormDescription>
                        {" "}
                        A friendly name to identify this connection
                      </FormDescription>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="endpointUrl"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Endpoint URL</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="https://api.yourplatform.com/v1"
                          {...field}
                          data-testid="input-endpoint-url"
                        />{" "}
                      </FormControl>{" "}
                      <FormDescription> The base URL for your API endpoint</FormDescription>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="chains"
                  render={() => (
                    <FormItem>
                      {" "}
                      <FormLabel>Supported Chains</FormLabel>{" "}
                      <FormDescription>
                        {" "}
                        Select the blockchain networks you operate on
                      </FormDescription>{" "}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                        {" "}
                        {SUPPORTED_CHAINS.map((chain) => (
                          <FormField
                            key={chain.id}
                            control={form.control}
                            name="chains"
                            render={({ field }) => (
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                {" "}
                                <FormControl>
                                  {" "}
                                  <Checkbox
                                    checked={field.value?.includes(chain.id)}
                                    onCheckedChange={(checked) => {
                                      if (checked) {
                                        field.onChange([...field.value, chain.id]);
                                      } else {
                                        field.onChange(field.value.filter((v) => v !== chain.id));
                                      }
                                    }}
                                    data-testid={`checkbox-chain-${chain.id}`}
                                  />{" "}
                                </FormControl>{" "}
                                <FormLabel className="text-sm font-normal cursor-pointer">
                                  {" "}
                                  {chain.label}
                                </FormLabel>{" "}
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="complianceFeatures"
                  render={() => (
                    <FormItem>
                      {" "}
                      <FormLabel>Compliance Features</FormLabel>{" "}
                      <FormDescription>
                        {" "}
                        Select the compliance capabilities you want to enable
                      </FormDescription>{" "}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                        {" "}
                        {COMPLIANCE_FEATURES.map((feature) => (
                          <FormField
                            key={feature.id}
                            control={form.control}
                            name="complianceFeatures"
                            render={({ field }) => (
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                {" "}
                                <FormControl>
                                  {" "}
                                  <Checkbox
                                    checked={field.value?.includes(feature.id)}
                                    onCheckedChange={(checked) => {
                                      if (checked) {
                                        field.onChange([...field.value, feature.id]);
                                      } else {
                                        field.onChange(field.value.filter((v) => v !== feature.id));
                                      }
                                    }}
                                    data-testid={`checkbox-feature-${feature.id}`}
                                  />{" "}
                                </FormControl>{" "}
                                <FormLabel className="text-sm font-normal cursor-pointer">
                                  {" "}
                                  {feature.label}
                                </FormLabel>{" "}
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>
            )}
            {step === 4 && (
              <div className="space-y-6">
                {" "}
                <h3 className="text-lg font-medium">Review your configuration</h3>{" "}
                <p className="text-sm text-muted-foreground">
                  Please verify the details before creating your
                </p>{" "}
                <div className="grid gap-4 p-4 border rounded-lg">
                  {" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-sm text-muted-foreground">Connection Name</p>{" "}
                      <p className="font-medium" data-testid="review-name">
                        {form.getValues("name")}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-sm text-muted-foreground">Business Type</p>{" "}
                      <p className="font-medium capitalize" data-testid="review-business-type">
                        {" "}
                        {BUSINESS_TYPES.find((t) => t.id === customerType)?.label || customerType}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-sm text-muted-foreground">Connection Type</p>{" "}
                      <p className="font-medium" data-testid="review-connection-type">
                        {" "}
                        {CONNECTION_TYPES.find((t) => t.id === connectionType)?.label ||
                          connectionType}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-sm text-muted-foreground">Endpoint URL</p>{" "}
                      <p
                        className="font-medium text-sm font-mono truncate"
                        data-testid="review-endpoint"
                      >
                        {" "}
                        {form.getValues("endpointUrl") || "Not configured"}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground mb-2">Selected Chains</p>{" "}
                    <div className="flex flex-wrap gap-1" data-testid="review-chains">
                      {" "}
                      {form.getValues("chains").map((chainId) => (
                        <Badge key={chainId} variant="secondary" className="text-xs">
                          {" "}
                          {SUPPORTED_CHAINS.find((c) => c.id === chainId)?.label || chainId}
                        </Badge>
                      ))}
                    </div>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground mb-2">Compliance Features</p>{" "}
                    <div className="flex flex-wrap gap-1" data-testid="review-features">
                      {" "}
                      {form.getValues("complianceFeatures").map((featureId) => (
                        <Badge key={featureId} variant="outline" className="text-xs">
                          {" "}
                          {COMPLIANCE_FEATURES.find((f) => f.id === featureId)?.label || featureId}
                        </Badge>
                      ))}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>
            )}
            <div className="flex justify-between gap-4 pt-4 border-t">
              {" "}
              <div>
                {" "}
                {step > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    data-testid="button-back"
                  >
                    {" "}
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back
                  </Button>
                )}
              </div>{" "}
              <div className="flex gap-2">
                {" "}
                <Button
                  type="button"
                  variant="ghost"
                  onClick={onCancel}
                  data-testid="button-cancel"
                >
                  {" "}
                  Cancel
                </Button>{" "}
                {step < 4 ? (
                  <Button type="button" onClick={handleNext} data-testid="button-next">
                    {" "}
                    Next
                    <ArrowRight className="h-4 w-4 ml-2" />{" "}
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={createMutation.isPending}
                    data-testid="button-submit"
                  >
                    {" "}
                    {createMutation.isPending ? (
                      <>
                        {" "}
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Creating...
                      </>
                    ) : (
                      <>
                        {" "}
                        <CheckCircle className="h-4 w-4 mr-2" /> Create Connection
                      </>
                    )}
                  </Button>
                )}
              </div>{" "}
            </div>{" "}
          </form>{" "}
        </Form>{" "}
      </CardContent>{" "}
    </Card>
  );
}

export function BlockchainConnectionsContent() {
  return <BlockchainConnections showHeader={false} />;
}

export default function BlockchainConnections({
  showHeader = true,
}: { showHeader?: boolean } = {}) {
  const [showWizard, setShowWizard] = useState(false);
  const [editingConnection, setEditingConnection] = useState<BlockchainConnection | null>(null);
  const [deletingConnection, setDeletingConnection] = useState<BlockchainConnection | null>(null);
  const { toast } = useToast();

  const {
    data: connectionsData,
    isLoading,
    isError,
  } = useQuery<{ connections: BlockchainConnection[]; total: number }>({
    queryKey: ["/api/blockchain-connections"],
  });

  const testConnectionMutation = useMutation({
    mutationFn: async (connectionId: string) => {
      // Mock implementation for demo
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return { connectionId, status: "active", testedAt: new Date().toISOString() };
    },
    onSuccess: (_, connectionId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-connections"] });
      toast({
        title: "Connection Test Successful",
        description: "The connection is working properly.",
      });
    },
    onError: () => {
      toast({
        title: "Connection Test Failed",
        description: "Could not establish connection",
        variant: "destructive",
      });
    },
  });

  const syncConnectionMutation = useMutation({
    mutationFn: async (connectionId: string) => {
      const res = await fetch(`/api/blockchain-connections/${connectionId}/sync`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Sync failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-connections"] });
      toast({
        title: "Sync Started",
        description: "Data synchronization has been initiated.",
      });
    },
    onError: () => {
      toast({
        title: "Sync Failed",
        description: "Could not start synchronization. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteConnectionMutation = useMutation({
    mutationFn: async (connectionId: string) => {
      // Mock implementation for demo
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { connectionId, deleted: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-connections"] });
      toast({
        title: "Connection Deleted",
        description: "The connection removed.",
      });
      setDeletingConnection(null);
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Could not delete connection. Please try again.",
        variant: "destructive",
      });
    },
  });

  const connections = connectionsData?.connections || [];
  const activeConnections = connections.filter((c) => c.status === "active").length;
  const pendingConnections = connections.filter(
    (c) =>
      c.status === "pending_setup" || c.status === "credentials_required" || c.status === "testing",
  ).length;
  const errorConnections = connections.filter(
    (c) => c.status === "error" || c.status === "disconnected",
  ).length;

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold" data-testid="text-page-title">
              {" "}
              Connect Your System
            </h1>{" "}
            <p className="text-muted-foreground mt-1">
              Integrate your blockchain infrastructure with Halogate
            </p>{" "}
          </div>{" "}
          {!showWizard && (
            <Button onClick={() => setShowWizard(true)} data-testid="button-new-connection">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> New Connection
            </Button>
          )}
        </div>
      )}
      {!showWizard && (
        <div className="grid gap-4 md:grid-cols-4">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
              {" "}
              <CardTitle className="text-sm font-medium">Total Connections</CardTitle>{" "}
              <Link className="h-4 w-4 text-muted-foreground" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-2xl font-bold" data-testid="text-total-connections">
                {" "}
                {connections.length}
              </div>{" "}
              <p className="text-xs text-muted-foreground">Configured integrations</p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
              {" "}
              <CardTitle className="text-sm font-medium">Active</CardTitle>{" "}
              <CheckCircle className="h-4 w-4 text-green-500" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div
                className="text-2xl font-bold text-green-600"
                data-testid="text-active-connections"
              >
                {" "}
                {activeConnections}
              </div>{" "}
              <p className="text-xs text-muted-foreground">Healthy connections</p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
              {" "}
              <CardTitle className="text-sm font-medium">Pending</CardTitle>{" "}
              <Clock className="h-4 w-4 text-yellow-500" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div
                className="text-2xl font-bold text-yellow-600"
                data-testid="text-pending-connections"
              >
                {" "}
                {pendingConnections}
              </div>{" "}
              <p className="text-xs text-muted-foreground">Awaiting setup</p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
              {" "}
              <CardTitle className="text-sm font-medium">Errors</CardTitle>{" "}
              <AlertTriangle className="h-4 w-4 text-red-500" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-2xl font-bold text-red-600" data-testid="text-error-connections">
                {" "}
                {errorConnections}
              </div>{" "}
              <p className="text-xs text-muted-foreground">Need attention</p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>
      )}
      {showWizard ? (
        <ConnectionWizard
          onComplete={() => setShowWizard(false)}
          onCancel={() => setShowWizard(false)}
        />
      ) : (
        <Tabs defaultValue="all" className="space-y-4">
          {" "}
          <TabsList>
            {" "}
            <TabsTrigger value="all" data-testid="tab-all">
              {" "}
              All Connections
            </TabsTrigger>{" "}
            <TabsTrigger value="active" data-testid="tab-active">
              {" "}
              Active
            </TabsTrigger>{" "}
            <TabsTrigger value="issues" data-testid="tab-issues">
              {" "}
              Issues
            </TabsTrigger>{" "}
          </TabsList>{" "}
          <TabsContent value="all">
            {" "}
            <ConnectionsTable
              connections={connections}
              isLoading={isLoading}
              onTest={(id) => testConnectionMutation.mutate(id)}
              onSync={(id) => syncConnectionMutation.mutate(id)}
              onEdit={setEditingConnection}
              onDelete={setDeletingConnection}
              testingId={
                testConnectionMutation.isPending
                  ? (testConnectionMutation.variables as string)
                  : null
              }
              syncingId={
                syncConnectionMutation.isPending
                  ? (syncConnectionMutation.variables as string)
                  : null
              }
            />{" "}
          </TabsContent>{" "}
          <TabsContent value="active">
            {" "}
            <ConnectionsTable
              connections={connections.filter((c) => c.status === "active")}
              isLoading={isLoading}
              onTest={(id) => testConnectionMutation.mutate(id)}
              onSync={(id) => syncConnectionMutation.mutate(id)}
              onEdit={setEditingConnection}
              onDelete={setDeletingConnection}
              testingId={
                testConnectionMutation.isPending
                  ? (testConnectionMutation.variables as string)
                  : null
              }
              syncingId={
                syncConnectionMutation.isPending
                  ? (syncConnectionMutation.variables as string)
                  : null
              }
            />{" "}
          </TabsContent>{" "}
          <TabsContent value="issues">
            {" "}
            <ConnectionsTable
              connections={connections.filter(
                (c) =>
                  c.status === "error" ||
                  c.status === "disconnected" ||
                  c.status === "credentials_required",
              )}
              isLoading={isLoading}
              onTest={(id) => testConnectionMutation.mutate(id)}
              onSync={(id) => syncConnectionMutation.mutate(id)}
              onEdit={setEditingConnection}
              onDelete={setDeletingConnection}
              testingId={
                testConnectionMutation.isPending
                  ? (testConnectionMutation.variables as string)
                  : null
              }
              syncingId={
                syncConnectionMutation.isPending
                  ? (syncConnectionMutation.variables as string)
                  : null
              }
            />{" "}
          </TabsContent>{" "}
        </Tabs>
      )}
      <AlertDialog
        open={!!deletingConnection}
        onOpenChange={(open) => !open && setDeletingConnection(null)}
      >
        {" "}
        <AlertDialogContent>
          {" "}
          <AlertDialogHeader>
            {" "}
            <AlertDialogTitle>Delete Connection</AlertDialogTitle>{" "}
            <AlertDialogDescription>
              {" "}
              Are you sure you want to delete the connection "{deletingConnection?.name}"? This
              action cannot be undone and will stop all associated compliance monitoring.
            </AlertDialogDescription>{" "}
          </AlertDialogHeader>{" "}
          <AlertDialogFooter>
            {" "}
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>{" "}
            <AlertDialogAction
              onClick={() =>
                deletingConnection && deleteConnectionMutation.mutate(deletingConnection.id)
              }
              className="bg-destructive text-destructive-foreground"
              data-testid="button-confirm-delete"
            >
              {" "}
              {deleteConnectionMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>{" "}
          </AlertDialogFooter>{" "}
        </AlertDialogContent>{" "}
      </AlertDialog>{" "}
    </div>
  );
}

function ConnectionsTable({
  connections,
  isLoading,
  onTest,
  onSync,
  onEdit,
  onDelete,
  testingId,
  syncingId,
}: {
  connections: BlockchainConnection[];
  isLoading: boolean;
  onTest: (id: string) => void;
  onSync: (id: string) => void;
  onEdit: (connection: BlockchainConnection) => void;
  onDelete: (connection: BlockchainConnection) => void;
  testingId: string | null;
  syncingId: string | null;
}) {
  if (isLoading) {
    return (
      <Card>
        {" "}
        <CardContent className="pt-6">
          {" "}
          <div className="space-y-4">
            {" "}
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  if (connections.length === 0) {
    return (
      <Card>
        {" "}
        <CardContent className="py-12 text-center">
          {" "}
          <Plug className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
          <p className="text-muted-foreground" data-testid="text-no-connections">
            No connections found
          </p>{" "}
          <p className="text-sm text-muted-foreground mt-1">
            Create a new connection to get started
          </p>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  return (
    <Card>
      {" "}
      <CardContent className="pt-6">
        {" "}
        <div className="overflow-x-auto">
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Name</TableHead> <TableHead>Type</TableHead>{" "}
                <TableHead>Status</TableHead> <TableHead>Health</TableHead>{" "}
                <TableHead>Last Sync</TableHead>{" "}
                <TableHead className="text-right">Actions</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {connections.map((connection) => (
                <TableRow key={connection.id} data-testid={`row-connection-${connection.id}`}>
                  {" "}
                  <TableCell>
                    {" "}
                    <div>
                      {" "}
                      <p
                        className="font-medium"
                        data-testid={`text-connection-name-${connection.id}`}
                      >
                        {" "}
                        {connection.name}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground capitalize">
                        {" "}
                        {(connection.customerType || "unknown").replace(/_/g, " ")}
                      </p>{" "}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell data-testid={`text-connection-type-${connection.id}`}>
                    {" "}
                    <Badge variant="secondary" className="text-xs">
                      {" "}
                      {CONNECTION_TYPES.find((t) => t.id === connection.connectionType)?.label ||
                        (connection.connectionType || "unknown").replace(/_/g, " ")}
                    </Badge>{" "}
                  </TableCell>{" "}
                  <TableCell data-testid={`status-connection-${connection.id}`}>
                    {" "}
                    {getStatusBadge(connection.status)}
                  </TableCell>{" "}
                  <TableCell data-testid={`health-connection-${connection.id}`}>
                    {" "}
                    {connection.healthScore != null ? (
                      getHealthScoreBadge(connection.healthScore)
                    ) : (
                      <Badge
                        variant="outline"
                        className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
                      >
                        {" "}
                        N/A
                      </Badge>
                    )}
                  </TableCell>{" "}
                  <TableCell data-testid={`text-last-sync-${connection.id}`}>
                    {" "}
                    {connection.lastSyncAt
                      ? format(new Date(connection.lastSyncAt), "MMM d, h:mm a")
                      : "Never"}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex justify-end gap-1">
                      {" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onTest(connection.id)}
                        disabled={testingId === connection.id}
                        data-testid={`button-test-${connection.id}`}
                      >
                        {" "}
                        {testingId === connection.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onSync(connection.id)}
                        disabled={syncingId === connection.id}
                        data-testid={`button-sync-${connection.id}`}
                      >
                        {" "}
                        {syncingId === connection.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <RefreshCw className="h-4 w-4" />
                        )}
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onEdit(connection)}
                        data-testid={`button-edit-${connection.id}`}
                      >
                        {" "}
                        <Pencil className="h-4 w-4" />{" "}
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onDelete(connection)}
                        data-testid={`button-delete-${connection.id}`}
                      >
                        {" "}
                        <Trash2 className="h-4 w-4" />{" "}
                      </Button>{" "}
                    </div>{" "}
                  </TableCell>{" "}
                </TableRow>
              ))}
            </TableBody>{" "}
          </Table>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}
