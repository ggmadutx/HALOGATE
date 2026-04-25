import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  ArrowRight,
  CheckCircle,
  Shield,
  Send,
  FileCheck,
  Play,
  Loader2,
  XCircle,
  Terminal,
  Globe,
  Lock,
  ArrowLeftRight,
  FileText,
  Search,
  Award,
  Zap,
  Download,
  Key,
  ArrowLeft,
  Calendar,
  RefreshCw,
} from "lucide-react";

interface DemoStep {
  step: number;
  name: string;
  status: "pending" | "in_progress" | "completed" | "error";
  description: string;
  data?: any;
  error?: string;
}

interface TransferConfig {
  amount: string;
  assetType: string;
  originatorName: string;
  originatorWallet: string;
  originatorCountry: string;
  beneficiaryName: string;
  beneficiaryWallet: string;
  beneficiaryCountry: string;
  counterpartyVasp: string;
}

interface DemoState {
  sessionId: string | null;
  transferConfig: any | null;
  selectedProtocol: string | null;
  protocolDetails: any | null;
  directoryLookup: any | null;
  ivms101Message: any | null;
  secureTransmission: any | null;
  confirmation: any | null;
  complianceProof: any | null;
  currentStep: number;
  steps: DemoStep[];
}

const DEMO_STEPS: DemoStep[] = [
  {
    step: 1,
    name: "Configure Transfer",
    status: "pending",
    description: "Enter originator/beneficiary details, amount, asset type",
  },
  {
    step: 2,
    name: "Select Protocol",
    status: "pending",
    description: "Choose Travel Rule protocol (TRISA, Notabene, Sygna, OpenVASP)",
  },
  {
    step: 3,
    name: "Counterparty Lookup",
    status: "pending",
    description: "Simulate VASP directory lookup and verification",
  },
  {
    step: 4,
    name: "Generate Message",
    status: "pending",
    description: "Create IVMS101-compliant message payload",
  },
  {
    step: 5,
    name: "Secure Transmission",
    status: "pending",
    description: "Simulate encrypted message exchange with partner VASP",
  },
  {
    step: 6,
    name: "Receive Confirmation",
    status: "pending",
    description: "Show counterparty acknowledgment and data validation",
  },
  {
    step: 7,
    name: "Compliance Proof",
    status: "pending",
    description: "Generate audit trail with message hashes, timestamps, confirmations",
  },
];

const PROTOCOLS = [
  {
    id: "TRISA",
    name: "TRISA",
    description: "Travel Rule Information Sharing Architecture",
    color: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  },
  {
    id: "Notabene",
    name: "Notabene",
    description: "Network-based compliance solution",
    color: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  },
  {
    id: "Sygna",
    name: "Sygna Bridge",
    description: "CoolBitX Travel Rule Solution",
    color: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  },
  {
    id: "OpenVASP",
    name: "OpenVASP",
    description: "Open protocol for VASPs",
    color: "bg-teal-500/10 text-teal-700 dark:text-teal-400",
  },
];

const ASSET_TYPES = ["BTC", "ETH", "USDT", "USDC", "EUR", "USD"];
const COUNTRIES = ["US", "UK", "DE", "SG", "JP", "CH", "LU"];

const SAMPLE_VASPS = [
  { id: "vasp-1", name: "Coinbase Custody", lei: "549300TXWQZ6Y4MKSP55" },
  { id: "vasp-2", name: "Kraken Financial", lei: "549300QQWH6YGPHFWM81" },
  { id: "vasp-3", name: "Gemini Trust", lei: "549300YQDE3WVTLXGM22" },
  { id: "vasp-4", name: "BitGo Trust", lei: "549300ZPFR8KTQEEGW44" },
  { id: "vasp-5", name: "Bitstamp EU", lei: "549300EUSTAMP12345" },
];

function CodeBlock({ data, title }: { data: any; title?: string }) {
  return (
    <div className="rounded-md bg-zinc-950 dark:bg-zinc-900 border border-zinc-800 overflow-hidden">
      {" "}
      {title && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-zinc-800 bg-zinc-900/50">
          {" "}
          <Terminal className="h-3 w-3 text-emerald-400" />{" "}
          <span className="text-xs font-mono text-zinc-400">{title}</span>{" "}
        </div>
      )}
      <pre className="p-3 overflow-x-auto text-xs font-mono text-zinc-300 leading-relaxed">
        {" "}
        {typeof data === "string" ? data : JSON.stringify(data, null, 2)}
      </pre>{" "}
    </div>
  );
}

function StepIndicator({
  step,
  currentStep,
  status,
}: {
  step: number;
  currentStep: number;
  status: DemoStep["status"];
}) {
  const isActive = step === currentStep;
  const isCompleted = status === "completed";
  const isError = status === "error";

  return (
    <div
      className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold transition-all ${
        isError
          ? "bg-red-500/20 text-red-400 ring-2 ring-red-500/50"
          : isCompleted
            ? "bg-emerald-500/20 text-emerald-400 ring-2 ring-emerald-500/50"
            : isActive
              ? "bg-primary/20 text-primary ring-2 ring-primary/50 animate-pulse"
              : "bg-zinc-800 text-zinc-500"
      }`}
    >
      {" "}
      {isError ? (
        <XCircle className="h-4 w-4" />
      ) : isCompleted ? (
        <CheckCircle className="h-4 w-4" />
      ) : status === "in_progress" ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        step
      )}
    </div>
  );
}

export default function TravelRuleDemo() {
  const [demoState, setDemoState] = useState<DemoState>({
    sessionId: null,
    transferConfig: null,
    selectedProtocol: null,
    protocolDetails: null,
    directoryLookup: null,
    ivms101Message: null,
    secureTransmission: null,
    confirmation: null,
    complianceProof: null,
    currentStep: 0,
    steps: DEMO_STEPS.map((s) => ({ ...s })),
  });

  const [formData, setFormData] = useState<TransferConfig>({
    amount: "15000",
    assetType: "USDT",
    originatorName: "Alice Johnson",
    originatorWallet: "0x742d35Cc6634C0532925a3b844Bc9e7595f3a8Bc",
    originatorCountry: "US",
    beneficiaryName: "Bob Smith",
    beneficiaryWallet: "0x8ba1f109551bD432803012645Ac136ddd64DBA72",
    beneficiaryCountry: "US",
    counterpartyVasp: "vasp-1",
  });

  const { toast } = useToast();

  const updateStep = (step: number, updates: Partial<DemoStep>) => {
    setDemoState((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => (s.step === step ? { ...s, ...updates } : s)),
    }));
  };

  const configureTransferMutation = useMutation({
    mutationFn: async () => {
      updateStep(1, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/demos/travel-rule/session", formData);
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        sessionId: data.sessionId,
        transferConfig: data.transferConfig,
        currentStep: 1,
      }));
      updateStep(1, { status: "completed", data: data.transferConfig });
      toast({
        title: "Transfer Configured",
        description: "Transfer details validated successfully",
      });
    },
    onError: (error) => {
      updateStep(1, { status: "error", error: error.message });
      toast({
        title: "Error",
        description: "Failed to configure transfer",
        variant: "destructive",
      });
    },
  });

  const selectProtocolMutation = useMutation({
    mutationFn: async (protocol: string) => {
      updateStep(2, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/demos/travel-rule/select-protocol", {
        sessionId: demoState.sessionId,
        protocol,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        selectedProtocol: data.protocol,
        protocolDetails: data.protocolDetails,
        currentStep: 2,
      }));
      updateStep(2, { status: "completed", data: data.protocolDetails });
      toast({
        title: "Protocol Selected",
        description: `Using${data.protocol}for Travel Rule messaging`,
      });
    },
    onError: (error) => {
      updateStep(2, { status: "error", error: error.message });
    },
  });

  const counterpartyLookupMutation = useMutation({
    mutationFn: async () => {
      updateStep(3, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/demos/travel-rule/discover-vasp", {
        sessionId: demoState.sessionId,
        vaspId: demoState.transferConfig?.counterpartyVasp?.id || formData.counterpartyVasp,
        protocol: demoState.selectedProtocol,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        directoryLookup: data.directoryLookup,
        currentStep: 3,
      }));
      updateStep(3, { status: "completed", data: data.directoryLookup });
      toast({ title: "Counterparty Verified", description: "VASP directory lookup complete" });
    },
    onError: (error) => {
      updateStep(3, { status: "error", error: error.message });
    },
  });

  const generateMessageMutation = useMutation({
    mutationFn: async () => {
      updateStep(4, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/demos/travel-rule/generate-message", {
        sessionId: demoState.sessionId,
        transferConfig: demoState.transferConfig,
        protocol: demoState.selectedProtocol,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        ivms101Message: data.ivms101Message,
        currentStep: 4,
      }));
      updateStep(4, { status: "completed", data: data.ivms101Message });
      toast({ title: "Message Generated", description: "IVMS101-compliant payload created" });
    },
    onError: (error) => {
      updateStep(4, { status: "error", error: error.message });
    },
  });

  const secureTransmissionMutation = useMutation({
    mutationFn: async () => {
      updateStep(5, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/demos/travel-rule/send", {
        sessionId: demoState.sessionId,
        protocol: demoState.selectedProtocol,
        ivms101Message: demoState.ivms101Message,
        counterpartyPublicKey: demoState.directoryLookup?.vaspRecord?.publicKey,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        secureTransmission: data.secureTransmission,
        currentStep: 5,
      }));
      updateStep(5, { status: "completed", data: data.secureTransmission });
      toast({
        title: "Message Transmitted",
        description: "Encrypted message sent to counterparty VASP",
      });
    },
    onError: (error) => {
      updateStep(5, { status: "error", error: error.message });
    },
  });

  const receiveConfirmationMutation = useMutation({
    mutationFn: async () => {
      updateStep(6, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/demos/travel-rule/confirm", {
        sessionId: demoState.sessionId,
        transmissionId: demoState.secureTransmission?.transmissionId,
        protocol: demoState.selectedProtocol,
        counterpartyVasp: demoState.transferConfig?.counterpartyVasp,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        confirmation: data.confirmation,
        currentStep: 6,
      }));
      updateStep(6, { status: "completed", data: data.confirmation });
      toast({
        title: "Confirmation Received",
        description: "Counterparty acknowledged and validated data",
      });
    },
    onError: (error) => {
      updateStep(6, { status: "error", error: error.message });
    },
  });

  const complianceProofMutation = useMutation({
    mutationFn: async () => {
      updateStep(7, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/demos/travel-rule/compliance-proof", {
        sessionId: demoState.sessionId,
        transferConfig: demoState.transferConfig,
        protocol: demoState.selectedProtocol,
        ivms101Message: demoState.ivms101Message,
        secureTransmission: demoState.secureTransmission,
        confirmation: demoState.confirmation,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        complianceProof: data.complianceProof,
        currentStep: 7,
      }));
      updateStep(7, { status: "completed", data: data.complianceProof });
      toast({
        title: "Compliance Proof Generated",
        description: "Audit trail created with cryptographic proofs",
      });
    },
    onError: (error) => {
      updateStep(7, { status: "error", error: error.message });
    },
  });

  const resetDemo = () => {
    setDemoState({
      sessionId: null,
      transferConfig: null,
      selectedProtocol: null,
      protocolDetails: null,
      directoryLookup: null,
      ivms101Message: null,
      secureTransmission: null,
      confirmation: null,
      complianceProof: null,
      currentStep: 0,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
    });
    setFormData({
      amount: "15000",
      assetType: "USDT",
      originatorName: "Alice Johnson",
      originatorWallet: "0x742d35Cc6634C0532925a3b844Bc9e7595f3a8Bc",
      originatorCountry: "US",
      beneficiaryName: "Bob Smith",
      beneficiaryWallet: "0x8ba1f109551bD432803012645Ac136ddd64DBA72",
      beneficiaryCountry: "US",
      counterpartyVasp: "vasp-1",
    });
  };

  const overallProgress =
    (demoState.steps.filter((s) => s.status === "completed").length / 7) * 100;
  const isLoading =
    configureTransferMutation.isPending ||
    selectProtocolMutation.isPending ||
    counterpartyLookupMutation.isPending ||
    generateMessageMutation.isPending ||
    secureTransmissionMutation.isPending ||
    receiveConfirmationMutation.isPending ||
    complianceProofMutation.isPending;

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <SampleDataBanner
        message="This demo uses sample data for illustration. No real data is created or stored."
        className="mx-6 mt-4"
        data-testid="banner-sample-demo"
      />{" "}
      <div className="border-b bg-card">
        {" "}
        <div className="container mx-auto px-6 py-4">
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div className="flex items-center gap-4">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back-to-demos"
                asChild
                aria-label="Go back"
              >
                <Link href="/demos">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <div>
                {" "}
                <h1 className="text-2xl font-bold" data-testid="text-demo-title">
                  Travel Rule Compliance Demo
                </h1>{" "}
                <p className="text-muted-foreground">
                  FATF Travel Rule demonstration with IVMS101
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-3 flex-wrap">
              {" "}
              <Badge variant="outline" className="text-sm">
                {" "}
                <Shield className="h-3 w-3 mr-1" /> Demo Mode
              </Badge>{" "}
              <Button variant="outline" size="sm" onClick={resetDemo} data-testid="button-reset">
                {" "}
                <RefreshCw className="h-4 w-4 mr-2" /> Reset Demo
              </Button>{" "}
              <Button size="sm" data-testid="button-schedule-demo" asChild>
                <Link href="/request-demo">
                  {" "}
                  <Calendar className="h-4 w-4 mr-2" /> Schedule Demo
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      <div className="container mx-auto px-6 py-6">
        {" "}
        <div className="mb-6">
          {" "}
          <div className="flex items-center justify-between gap-4 mb-3">
            {" "}
            <span className="text-sm font-medium">Overall Progress</span>{" "}
            <span className="text-sm text-muted-foreground">
              {Math.round(overallProgress)}%
            </span>{" "}
          </div>{" "}
          <Progress value={overallProgress} className="h-2" data-testid="progress-overall" />{" "}
        </div>{" "}
        <div className="flex gap-2 mb-6 flex-wrap">
          {" "}
          {demoState.steps.map((step) => (
            <div key={step.step} className="flex items-center gap-2">
              {" "}
              <StepIndicator
                step={step.step}
                currentStep={demoState.currentStep}
                status={step.status}
              />{" "}
              <span
                className={`text-sm hidden md:inline ${step.status === "completed" ? "text-emerald-600" : step.step === demoState.currentStep ? "text-primary font-medium" : "text-muted-foreground"}`}
              >
                {" "}
                {step.name}
              </span>{" "}
              {step.step < 7 && (
                <ArrowRight className="h-4 w-4 text-muted-foreground hidden md:inline" />
              )}
            </div>
          ))}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {" "}
          <div className="lg:col-span-2 space-y-6">
            {" "}
            {demoState.currentStep === 0 && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <ArrowLeftRight className="h-5 w-5" /> Step 1: Configure Transfer
                  </CardTitle>{" "}
                  <CardDescription>
                    Enter originator/beneficiary details, amount
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="amount">Amount</Label>{" "}
                      <Input
                        id="amount"
                        value={formData.amount}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, amount: e.target.value }))
                        }
                        placeholder="15000"
                        data-testid="input-amount"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="assetType">Asset Type</Label>{" "}
                      <Select
                        value={formData.assetType}
                        onValueChange={(v) => setFormData((prev) => ({ ...prev, assetType: v }))}
                      >
                        {" "}
                        <SelectTrigger data-testid="select-asset">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {ASSET_TYPES.map((a) => (
                            <SelectItem key={a} value={a}>
                              {a}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="originatorName">Originator Name</Label>{" "}
                      <Input
                        id="originatorName"
                        value={formData.originatorName}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, originatorName: e.target.value }))
                        }
                        data-testid="input-originator-name"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="originatorCountry">Originator Country</Label>{" "}
                      <Select
                        value={formData.originatorCountry}
                        onValueChange={(v) =>
                          setFormData((prev) => ({ ...prev, originatorCountry: v }))
                        }
                      >
                        {" "}
                        <SelectTrigger data-testid="select-originator-country">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {COUNTRIES.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="originatorWallet">Originator Wallet</Label>{" "}
                    <Input
                      id="originatorWallet"
                      value={formData.originatorWallet}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, originatorWallet: e.target.value }))
                      }
                      className="font-mono text-xs"
                      data-testid="input-originator-wallet"
                    />{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="beneficiaryName">Beneficiary Name</Label>{" "}
                      <Input
                        id="beneficiaryName"
                        value={formData.beneficiaryName}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, beneficiaryName: e.target.value }))
                        }
                        data-testid="input-beneficiary-name"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="beneficiaryCountry">Beneficiary Country</Label>{" "}
                      <Select
                        value={formData.beneficiaryCountry}
                        onValueChange={(v) =>
                          setFormData((prev) => ({ ...prev, beneficiaryCountry: v }))
                        }
                      >
                        {" "}
                        <SelectTrigger data-testid="select-beneficiary-country">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {COUNTRIES.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="beneficiaryWallet">Beneficiary Wallet</Label>{" "}
                    <Input
                      id="beneficiaryWallet"
                      value={formData.beneficiaryWallet}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, beneficiaryWallet: e.target.value }))
                      }
                      className="font-mono text-xs"
                      data-testid="input-beneficiary-wallet"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="counterpartyVasp">Counterparty VASP</Label>{" "}
                    <Select
                      value={formData.counterpartyVasp}
                      onValueChange={(v) =>
                        setFormData((prev) => ({ ...prev, counterpartyVasp: v }))
                      }
                    >
                      {" "}
                      <SelectTrigger data-testid="select-vasp">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        {SAMPLE_VASPS.map((vasp) => (
                          <SelectItem key={vasp.id} value={vasp.id}>
                            {" "}
                            {vasp.name} (LEI: {vasp.lei.slice(0, 8)}...)
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                  <Button
                    onClick={() => configureTransferMutation.mutate()}
                    disabled={isLoading}
                    className="w-full"
                    data-testid="button-configure"
                  >
                    {" "}
                    {configureTransferMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Configuring...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" /> Start Demo
                      </>
                    )}
                  </Button>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {demoState.currentStep === 1 && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Globe className="h-5 w-5" /> Step 2: Select Protocol
                  </CardTitle>{" "}
                  <CardDescription>Choose the Travel Rule protocol</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    {PROTOCOLS.map((protocol) => (
                      <button
                        key={protocol.id}
                        onClick={() => selectProtocolMutation.mutate(protocol.id)}
                        disabled={isLoading}
                        className={`p-4 rounded-md border text-left transition-all hover-elevate ${
                          demoState.selectedProtocol === protocol.id ? "ring-2 ring-primary" : ""
                        }`}
                        data-testid={`button-protocol-${protocol.id}`}
                      >
                        {" "}
                        <Badge className={protocol.color}>{protocol.name}</Badge>{" "}
                        <p className="text-xs text-muted-foreground mt-2">
                          {protocol.description}
                        </p>{" "}
                      </button>
                    ))}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {demoState.currentStep === 2 && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Search className="h-5 w-5" /> Step 3: Counterparty Lookup
                  </CardTitle>{" "}
                  <CardDescription>Querying VASP directory service to verify</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    <div className="p-3 bg-muted rounded-md">
                      {" "}
                      <p className="text-sm">
                        {" "}
                        Counterparty:{" "}
                        <strong>
                          {SAMPLE_VASPS.find((v) => v.id === formData.counterpartyVasp)?.name}
                        </strong>{" "}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground mt-1">
                        {" "}
                        Using {demoState.selectedProtocol} directory service
                      </p>{" "}
                    </div>{" "}
                    <Button
                      onClick={() => counterpartyLookupMutation.mutate()}
                      disabled={isLoading}
                      className="w-full"
                      data-testid="button-counterparty-lookup"
                    >
                      {" "}
                      {counterpartyLookupMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Querying Directory...
                        </>
                      ) : (
                        <>
                          <Search className="h-4 w-4 mr-2" /> Lookup Counterparty VASP
                        </>
                      )}
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {demoState.currentStep === 3 && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <FileText className="h-5 w-5" /> Step 4: Generate Message
                  </CardTitle>{" "}
                  <CardDescription>
                    Creating IVMS101-compliant message with originator
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    <div className="p-4 bg-muted rounded-md space-y-2">
                      {" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <span className="text-sm text-muted-foreground">Message Format</span>{" "}
                        <Badge>IVMS101</Badge>{" "}
                      </div>{" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <span className="text-sm text-muted-foreground">Protocol</span>{" "}
                        <Badge variant="outline">{demoState.selectedProtocol}</Badge>{" "}
                      </div>{" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <span className="text-sm text-muted-foreground">
                          Counterparty Verified
                        </span>{" "}
                        <CheckCircle className="h-4 w-4 text-emerald-500" />{" "}
                      </div>{" "}
                    </div>{" "}
                    <Button
                      onClick={() => generateMessageMutation.mutate()}
                      disabled={isLoading}
                      className="w-full"
                      data-testid="button-generate-message"
                    >
                      {" "}
                      {generateMessageMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating IVMS101...
                        </>
                      ) : (
                        <>
                          <FileText className="h-4 w-4 mr-2" /> Generate IVMS101 Message
                        </>
                      )}
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {demoState.currentStep === 4 && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Lock className="h-5 w-5" /> Step 5: Secure Transmission
                  </CardTitle>{" "}
                  <CardDescription>Establishing encrypted channel</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    <div className="p-4 bg-muted rounded-md space-y-2">
                      {" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <span className="text-sm text-muted-foreground">Encryption</span>{" "}
                        <Badge variant="outline">
                          {demoState.protocolDetails?.encryption || "AES-256-GCM"}
                        </Badge>{" "}
                      </div>{" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <span className="text-sm text-muted-foreground">Key Exchange</span>{" "}
                        <Badge variant="outline">
                          {demoState.protocolDetails?.keyExchange || "ECDH-P256"}
                        </Badge>{" "}
                      </div>{" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <span className="text-sm text-muted-foreground">Signature</span>{" "}
                        <Badge variant="outline">
                          {demoState.protocolDetails?.signatureAlgorithm || "ECDSA"}
                        </Badge>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Button
                      onClick={() => secureTransmissionMutation.mutate()}
                      disabled={isLoading}
                      className="w-full"
                      data-testid="button-secure-transmission"
                    >
                      {" "}
                      {secureTransmissionMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Transmitting...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" /> Send Encrypted Message
                        </>
                      )}
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {demoState.currentStep === 5 && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Zap className="h-5 w-5" /> Step 6: Receive Confirmation
                  </CardTitle>{" "}
                  <CardDescription>Awaiting counterparty acknowledgment</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
                      {" "}
                      <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                        {" "}
                        <CheckCircle className="h-4 w-4" />{" "}
                        <span className="text-sm font-medium">
                          Message delivered to counterparty
                        </span>{" "}
                      </div>{" "}
                      <p className="text-xs text-muted-foreground mt-1">
                        {" "}
                        Response time:{" "}
                        {demoState.secureTransmission?.transmission?.responseTime || "245ms"}
                      </p>{" "}
                    </div>{" "}
                    <Button
                      onClick={() => receiveConfirmationMutation.mutate()}
                      disabled={isLoading}
                      className="w-full"
                      data-testid="button-receive-confirmation"
                    >
                      {" "}
                      {receiveConfirmationMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Awaiting Response...
                        </>
                      ) : (
                        <>
                          <Zap className="h-4 w-4 mr-2" /> Receive Confirmation
                        </>
                      )}
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {demoState.currentStep === 6 && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Award className="h-5 w-5" /> Step 7: Compliance Proof
                  </CardTitle>{" "}
                  <CardDescription>
                    Generating audit trail with message hashes,
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    <div className="p-4 bg-muted rounded-md space-y-2">
                      {" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <span className="text-sm text-muted-foreground">
                          Confirmation Status
                        </span>{" "}
                        <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                          ACCEPTED
                        </Badge>{" "}
                      </div>{" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <span className="text-sm text-muted-foreground">Data Validated</span>{" "}
                        <CheckCircle className="h-4 w-4 text-emerald-500" />{" "}
                      </div>{" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <span className="text-sm text-muted-foreground">
                          Beneficiary Confirmed
                        </span>{" "}
                        <CheckCircle className="h-4 w-4 text-emerald-500" />{" "}
                      </div>{" "}
                    </div>{" "}
                    <Button
                      onClick={() => complianceProofMutation.mutate()}
                      disabled={isLoading}
                      className="w-full"
                      data-testid="button-compliance-proof"
                    >
                      {" "}
                      {complianceProofMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating Proof...
                        </>
                      ) : (
                        <>
                          <FileCheck className="h-4 w-4 mr-2" /> Generate Compliance Proof
                        </>
                      )}
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {demoState.currentStep === 7 && demoState.complianceProof && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <CheckCircle className="h-5 w-5 text-emerald-500" /> Demo Complete
                  </CardTitle>{" "}
                  <CardDescription>
                    Travel Rule compliance demonstration completed successfully
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
                      {" "}
                      <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 mb-2">
                        {" "}
                        <Shield className="h-5 w-5" />{" "}
                        <span className="font-semibold">FATF Travel Rule Compliant</span>{" "}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground">
                        All Travel Rule requirements satisfied
                      </p>{" "}
                    </div>{" "}
                    <div className="grid grid-cols-2 gap-4">
                      {" "}
                      <div className="p-3 bg-muted rounded-md">
                        {" "}
                        <p className="text-xs text-muted-foreground">Proof ID</p>{" "}
                        <p className="text-sm font-mono">
                          {demoState.complianceProof.proofId}
                        </p>{" "}
                      </div>{" "}
                      <div className="p-3 bg-muted rounded-md">
                        {" "}
                        <p className="text-xs text-muted-foreground">Retention</p>{" "}
                        <p className="text-sm">
                          {demoState.complianceProof.retention?.requiredYears} Years
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <CodeBlock
                      data={demoState.complianceProof}
                      title="Compliance Proof Certificate"
                    />{" "}
                    <div className="flex gap-2 flex-wrap">
                      {" "}
                      <Button
                        variant="default"
                        className="flex-1"
                        onClick={async () => {
                          try {
                            const response = await fetch(
                              `/api/demos/travel-rule/compliance-proof/${demoState.sessionId}/download`,
                            );
                            const data = await response.json();
                            const dataStr = JSON.stringify(data, null, 2);
                            const blob = new Blob([dataStr], { type: "application/json" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `travel-rule-compliance-package-${demoState.sessionId}.json`;
                            a.click();
                            URL.revokeObjectURL(url);
                            toast({
                              title: "Package Downloaded",
                              description: "Full compliance package exported",
                            });
                          } catch {
                            toast({
                              title: "Download Failed",
                              description: "Could not download compliance package",
                              variant: "destructive",
                            });
                          }
                        }}
                        data-testid="button-download-package"
                      >
                        {" "}
                        <Download className="h-4 w-4 mr-2" /> Download Compliance Package
                      </Button>{" "}
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          const dataStr = JSON.stringify(demoState.complianceProof, null, 2);
                          const blob = new Blob([dataStr], { type: "application/json" });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `travel-rule-proof-${demoState.sessionId}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        data-testid="button-export-proof"
                      >
                        {" "}
                        <FileCheck className="h-4 w-4 mr-2" /> Export Proof Only
                      </Button>{" "}
                    </div>{" "}
                    <Button
                      onClick={resetDemo}
                      variant="outline"
                      className="w-full"
                      data-testid="button-restart"
                    >
                      {" "}
                      <Play className="h-4 w-4 mr-2" /> Run Demo Again
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
          </div>{" "}
          <div className="space-y-6">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base">Step Progress</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-[300px]">
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    {demoState.steps.map((step) => (
                      <div key={step.step} className="flex gap-3">
                        {" "}
                        <StepIndicator
                          step={step.step}
                          currentStep={demoState.currentStep}
                          status={step.status}
                        />{" "}
                        <div className="flex-1">
                          {" "}
                          <p
                            className={`text-sm font-medium ${step.status === "completed" ? "text-emerald-600" : ""}`}
                          >
                            {" "}
                            {step.name}
                          </p>{" "}
                          <p className="text-xs text-muted-foreground">{step.description}</p>{" "}
                          {step.status === "completed" && step.data && (
                            <Badge variant="secondary" className="mt-1 text-xs">
                              {" "}
                              <CheckCircle className="h-3 w-3 mr-1" /> Complete
                            </Badge>
                          )}
                          {step.status === "error" && (
                            <Badge variant="destructive" className="mt-1 text-xs">
                              {" "}
                              <XCircle className="h-3 w-3 mr-1" /> Error
                            </Badge>
                          )}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
            {demoState.steps.some((s) => s.status === "completed" && s.data) && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base">Latest Data</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <ScrollArea className="h-[400px]">
                    {" "}
                    {demoState.steps
                      .filter((s) => s.status === "completed" && s.data)
                      .slice(-1)
                      .map((step) => (
                        <CodeBlock key={step.step} data={step.data} title={step.name} />
                      ))}
                  </ScrollArea>{" "}
                </CardContent>{" "}
              </Card>
            )}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
