import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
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
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle,
  Shield,
  Search,
  AlertTriangle,
  Play,
  Loader2,
  XCircle,
  Terminal,
  Globe,
  Lock,
  FileText,
  Eye,
  Zap,
  Download,
  Ban,
  ShieldCheck,
  Activity,
  Database,
  Hash,
  Clock,
  RefreshCw,
} from "lucide-react";

interface ScreeningStep {
  step: number;
  name: string;
  status: "pending" | "in_progress" | "completed" | "error";
  description: string;
  data?: any;
  error?: string;
}

interface WalletScreeningConfig {
  walletAddress: string;
  blockchain: string;
  screeningType: string;
  riskThreshold: string;
}

interface ScreeningResult {
  walletAddress: string;
  blockchain: string;
  riskScore: number;
  riskLevel: "low" | "medium" | "high" | "critical";
  sanctionsHit: boolean;
  sanctionsLists: string[];
  transactionCount: number;
  totalVolume: string;
  exposureCategories: {
    category: string;
    percentage: number;
    risk: string;
  }[];
  flaggedAddresses: {
    address: string;
    type: string;
    interactionCount: number;
  }[];
  complianceRecommendation: string;
  timestamp: string;
}

const DEMO_STEPS: ScreeningStep[] = [
  {
    step: 1,
    name: "Configure Screening",
    status: "pending",
    description: "Enter wallet address and screening parameters",
  },
  {
    step: 2,
    name: "Blockchain Analysis",
    status: "pending",
    description: "Analyze on-chain transaction history and patterns",
  },
  {
    step: 3,
    name: "Sanctions Screening",
    status: "pending",
    description: "Check against OFAC, EU, UN, and private sanctions",
  },
  {
    step: 4,
    name: "Risk Scoring",
    status: "pending",
    description: "Calculate risk score using ML models",
  },
  {
    step: 5,
    name: "Exposure Analysis",
    status: "pending",
    description: "Identify counterparty exposure categories",
  },
  {
    step: 6,
    name: "Generate Report",
    status: "pending",
    description: "Create compliance report with recommendations",
  },
];

const BLOCKCHAINS = [
  { id: "ethereum", name: "Ethereum", icon: "ETH" },
  { id: "polygon", name: "Polygon", icon: "MATIC" },
  { id: "arbitrum", name: "Arbitrum", icon: "ARB" },
  { id: "base", name: "Base", icon: "BASE" },
  { id: "optimism", name: "Optimism", icon: "OP" },
  { id: "avalanche", name: "Avalanche", icon: "AVAX" },
  { id: "bnb", name: "BNB Chain", icon: "BNB" },
];

const SCREENING_TYPES = [
  { id: "standard", name: "Standard Screening", description: "Basic sanctions and risk check" },
  {
    id: "enhanced",
    name: "Enhanced Due Diligence",
    description: "Deep analysis with behavioral patterns",
  },
  {
    id: "continuous",
    name: "Continuous Monitoring",
    description: "Real-time ongoing surveillance",
  },
];

const SAMPLE_WALLETS = [
  {
    address: "0x742d35Cc6634C0532925a3b844Bc9e7595f3a8Bc",
    label: "Sample Address A (Demo — Low Risk)",
  },
  {
    address: "0x8ba1f109551bD432803012645Ac136ddd64DBA72",
    label: "Sample Address B (Demo — Medium Risk)",
  },
  {
    address: "0x1234567890abcdef1234567890abcdef12345678",
    label: "Sample Address C (Demo — High Risk)",
  },
];

const SANCTIONS_LISTS = [
  "OFAC SDN List",
  "OFAC Consolidated Sanctions",
  "EU Consolidated List",
  "UN Security Council",
  "UK HMT Sanctions",
  "Chainalysis Sanctions Oracle",
  "Elliptic Risk Database",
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
  status: ScreeningStep["status"];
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

function RiskBadge({ level }: { level: string }) {
  const colors = {
    low: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    medium: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/30",
    high: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/30",
    critical: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30",
  };
  return (
    <Badge variant="outline" className={colors[level as keyof typeof colors] || colors.medium}>
      {" "}
      {level.toUpperCase()} RISK
    </Badge>
  );
}

export default function WalletScreeningDemo() {
  const [currentStep, setCurrentStep] = useState(0);
  const [steps, setSteps] = useState<ScreeningStep[]>(DEMO_STEPS.map((s) => ({ ...s })));
  const [isProcessing, setIsProcessing] = useState(false);
  const [screeningResult, setScreeningResult] = useState<ScreeningResult | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const [formData, setFormData] = useState<WalletScreeningConfig>({
    walletAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f3a8Bc",
    blockchain: "ethereum",
    screeningType: "enhanced",
    riskThreshold: "medium",
  });

  const { toast } = useToast();

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  };

  const updateStep = (stepNum: number, updates: Partial<ScreeningStep>) => {
    setSteps((prev) => prev.map((s) => (s.step === stepNum ? { ...s, ...updates } : s)));
  };

  const simulateDelay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const runScreening = async () => {
    setIsProcessing(true);
    setLogs([]);
    setScreeningResult(null);

    try {
      updateStep(1, { status: "in_progress" });
      setCurrentStep(1);
      addLog("Initializing wallet screening session...");
      addLog(`Target wallet: ${formData.walletAddress}`);
      addLog(`Blockchain: ${formData.blockchain.toUpperCase()}`);
      addLog(`Screening type: ${formData.screeningType}`);
      await simulateDelay(800);
      updateStep(1, { status: "completed" });

      updateStep(2, { status: "in_progress" });
      setCurrentStep(2);
      addLog("Connecting to blockchain node...");
      await simulateDelay(400);
      addLog("Fetching transaction history...");
      await simulateDelay(600);
      addLog("Found 1,247 transactions across 18 months");
      addLog("Analyzing transaction patterns...");
      await simulateDelay(500);
      addLog("Identified 89 unique counterparties");
      addLog("Total volume: $4.2M across all transactions");
      updateStep(2, { status: "completed" });

      updateStep(3, { status: "in_progress" });
      setCurrentStep(3);
      addLog("Initiating sanctions screening...");
      await simulateDelay(300);
      for (const list of SANCTIONS_LISTS.slice(0, 5)) {
        addLog(`Checking ${list}...`);
        await simulateDelay(200);
      }
      addLog("Sanctions screening complete - NO MATCHES FOUND");
      updateStep(3, { status: "completed" });

      updateStep(4, { status: "in_progress" });
      setCurrentStep(4);
      addLog("Running ML-based risk scoring model...");
      await simulateDelay(400);
      addLog("Analyzing behavioral patterns...");
      await simulateDelay(300);
      addLog("Evaluating counterparty risk exposure...");
      await simulateDelay(400);
      addLog("Applying regulatory risk weights...");
      await simulateDelay(300);
      addLog("Risk score calculated: 23/100 (LOW RISK)");
      updateStep(4, { status: "completed" });

      updateStep(5, { status: "in_progress" });
      setCurrentStep(5);
      addLog("Categorizing counterparty exposures...");
      await simulateDelay(500);
      addLog("Mapping transaction flows to entity types...");
      await simulateDelay(400);
      addLog("Exposure analysis complete");
      updateStep(5, { status: "completed" });

      updateStep(6, { status: "in_progress" });
      setCurrentStep(6);
      addLog("Generating compliance report...");
      await simulateDelay(600);
      addLog("Creating cryptographic proof of screening...");
      await simulateDelay(400);

      const result: ScreeningResult = {
        walletAddress: formData.walletAddress,
        blockchain: formData.blockchain,
        riskScore: 23,
        riskLevel: "low",
        sanctionsHit: false,
        sanctionsLists: SANCTIONS_LISTS,
        transactionCount: 1247,
        totalVolume: "$4,247,892.45",
        exposureCategories: [
          { category: "Centralized Exchanges", percentage: 62, risk: "low" },
          { category: "DeFi Protocols", percentage: 24, risk: "low" },
          { category: "NFT Marketplaces", percentage: 8, risk: "low" },
          { category: "Bridge Protocols", percentage: 4, risk: "medium" },
          { category: "Unknown/New Wallets", percentage: 2, risk: "medium" },
        ],
        flaggedAddresses: [
          { address: "0xdef...789", type: "Mixer Adjacent (2 hops)", interactionCount: 1 },
        ],
        complianceRecommendation:
          "PROCEED - Wallet passes all compliance checks. Low risk profile with primarily CEX and DeFi exposure. Single indirect mixer exposure (2 hops) does not trigger enhanced due diligence requirements.",
        timestamp: new Date().toISOString(),
      };

      setScreeningResult(result);
      addLog("Screening complete - Report generated successfully");
      updateStep(6, { status: "completed" });

      toast({
        title: "Screening Complete",
        description: "Wallet analysis finished with LOW RISK result",
      });
    } catch (error) {
      addLog(`Error: ${error}`);
      toast({
        title: "Screening Failed",
        description: "An error occurred during wallet screening",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const resetDemo = () => {
    setCurrentStep(0);
    setSteps(DEMO_STEPS.map((s) => ({ ...s })));
    setScreeningResult(null);
    setLogs([]);
  };

  return (
    <div className="min-h-screen bg-background" data-testid="wallet-screening-demo">
      {" "}
      <SampleDataBanner
        message="This demo simulates wallet screening. No real blockchain queries are made."
        className="mx-6 mt-4"
        data-testid="banner-sample-demo"
      />{" "}
      <div className="p-6 max-w-7xl mx-auto">
        {" "}
        <div className="flex items-center justify-between mb-6">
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
              <h1 className="text-2xl font-bold flex items-center gap-3" data-testid="page-title">
                {" "}
                <Shield className="h-8 w-8 text-primary" /> Wallet Screening & Sanctions Check
              </h1>{" "}
              <p className="text-muted-foreground mt-1">
                Screen blockchain wallets against sanctions lists
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            <Button variant="outline" onClick={resetDemo} data-testid="button-reset">
              {" "}
              <RefreshCw className="mr-2 h-4 w-4" /> Reset Demo
            </Button>{" "}
            <Button data-testid="button-schedule-demo" asChild>
              <Link href="/request-demo">
                {" "}
                <Calendar className="mr-2 h-4 w-4" /> Schedule Demo
              </Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        <div className="mb-8 overflow-x-auto">
          {" "}
          <div className="flex items-center gap-2 min-w-max">
            {" "}
            {steps.map((step, idx) => (
              <div key={step.step} className="flex items-center">
                {" "}
                <div className="flex flex-col items-center">
                  {" "}
                  <StepIndicator
                    step={step.step}
                    currentStep={currentStep}
                    status={step.status}
                  />{" "}
                  <span className="text-xs mt-1 text-muted-foreground whitespace-nowrap max-w-[80px] truncate">
                    {" "}
                    {step.name}
                  </span>{" "}
                </div>{" "}
                {idx < steps.length - 1 && (
                  <ArrowRight
                    className={`h-4 w-4 mx-2 ${step.status === "completed" ? "text-emerald-500" : "text-zinc-600"}`}
                  />
                )}
              </div>
            ))}
          </div>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {" "}
          <div className="lg:col-span-2 space-y-6">
            {" "}
            {currentStep === 0 && (
              <Card data-testid="card-configuration">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Search className="h-5 w-5" /> Configure Wallet Screening
                  </CardTitle>{" "}
                  <CardDescription>
                    Enter wallet details and screening parameters
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Wallet Address</Label>{" "}
                    <Input
                      value={formData.walletAddress}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, walletAddress: e.target.value }))
                      }
                      placeholder="0x..."
                      className="font-mono"
                      data-testid="input-wallet-address"
                    />{" "}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {" "}
                      {SAMPLE_WALLETS.map((wallet) => (
                        <Button
                          key={wallet.address}
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setFormData((prev) => ({ ...prev, walletAddress: wallet.address }))
                          }
                          data-testid={`button-sample-wallet-${wallet.label.toLowerCase().replace(/\s/g, "-")}`}
                        >
                          {" "}
                          {wallet.label}
                        </Button>
                      ))}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Blockchain</Label>{" "}
                      <Select
                        value={formData.blockchain}
                        onValueChange={(v) => setFormData((prev) => ({ ...prev, blockchain: v }))}
                      >
                        {" "}
                        <SelectTrigger data-testid="select-blockchain">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {BLOCKCHAINS.map((chain) => (
                            <SelectItem key={chain.id} value={chain.id}>
                              {" "}
                              <span className="flex items-center gap-2">
                                {" "}
                                <Badge variant="outline" className="text-xs">
                                  {chain.icon}
                                </Badge>{" "}
                                {chain.name}
                              </span>{" "}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Screening Type</Label>{" "}
                      <Select
                        value={formData.screeningType}
                        onValueChange={(v) =>
                          setFormData((prev) => ({ ...prev, screeningType: v }))
                        }
                      >
                        {" "}
                        <SelectTrigger data-testid="select-screening-type">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {SCREENING_TYPES.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                              {" "}
                              {type.name}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Card className="bg-muted/30">
                    {" "}
                    <CardContent className="pt-4">
                      {" "}
                      <div className="flex items-start gap-3">
                        {" "}
                        <Shield className="h-5 w-5 text-primary mt-0.5" />{" "}
                        <div>
                          {" "}
                          <p className="font-medium text-sm">Sanctions Lists Checked</p>{" "}
                          <div className="flex flex-wrap gap-1 mt-2">
                            {" "}
                            {SANCTIONS_LISTS.map((list) => (
                              <Badge key={list} variant="secondary" className="text-xs">
                                {" "}
                                {list}
                              </Badge>
                            ))}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Button
                    onClick={runScreening}
                    disabled={isProcessing || !formData.walletAddress}
                    className="w-full"
                    data-testid="button-start-screening"
                  >
                    {" "}
                    {isProcessing ? (
                      <>
                        {" "}
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Screening in progress...
                      </>
                    ) : (
                      <>
                        {" "}
                        <Play className="mr-2 h-4 w-4" /> Start Wallet Screening
                      </>
                    )}
                  </Button>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {currentStep > 0 && currentStep < 6 && (
              <Card data-testid="card-processing">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Activity className="h-5 w-5 animate-pulse text-primary" />{" "}
                    {steps[currentStep - 1]?.name}
                  </CardTitle>{" "}
                  <CardDescription> {steps[currentStep - 1]?.description}</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Progress value={(currentStep / 6) * 100} className="h-2" />{" "}
                  <p className="text-sm text-muted-foreground mt-2 text-center">
                    {" "}
                    Step {currentStep} of 6
                  </p>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {screeningResult && (
              <div className="space-y-6">
                {" "}
                <Card data-testid="card-screening-result">
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <CardTitle className="flex items-center gap-2">
                        {" "}
                        <ShieldCheck className="h-5 w-5 text-emerald-500" /> Screening Result
                      </CardTitle>{" "}
                      <RiskBadge level={screeningResult.riskLevel} />{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-6">
                    {" "}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {" "}
                      <div className="text-center p-4 rounded-lg bg-muted/30">
                        {" "}
                        <div className="text-3xl font-bold text-primary">
                          {screeningResult.riskScore}
                        </div>{" "}
                        <div className="text-xs text-muted-foreground">Risk Score</div>{" "}
                      </div>{" "}
                      <div className="text-center p-4 rounded-lg bg-muted/30">
                        {" "}
                        <div className="text-3xl font-bold">
                          {screeningResult.transactionCount.toLocaleString()}
                        </div>{" "}
                        <div className="text-xs text-muted-foreground">Transactions</div>{" "}
                      </div>{" "}
                      <div className="text-center p-4 rounded-lg bg-muted/30">
                        {" "}
                        <div className="text-xl font-bold">{screeningResult.totalVolume}</div>{" "}
                        <div className="text-xs text-muted-foreground">Total Volume</div>{" "}
                      </div>{" "}
                      <div className="text-center p-4 rounded-lg bg-muted/30">
                        {" "}
                        <div className="flex items-center justify-center">
                          {" "}
                          {screeningResult.sanctionsHit ? (
                            <Ban className="h-8 w-8 text-red-500" />
                          ) : (
                            <CheckCircle className="h-8 w-8 text-emerald-500" />
                          )}
                        </div>{" "}
                        <div className="text-xs text-muted-foreground">Sanctions Status</div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        {" "}
                        <Database className="h-4 w-4" /> Counterparty Exposure
                      </h4>{" "}
                      <div className="space-y-2">
                        {" "}
                        {screeningResult.exposureCategories.map((cat) => (
                          <div key={cat.category} className="flex items-center gap-3">
                            {" "}
                            <div className="w-36 text-sm truncate">{cat.category}</div>{" "}
                            <Progress value={cat.percentage} className="flex-1 h-2" />{" "}
                            <div className="w-12 text-sm text-right">{cat.percentage}%</div>{" "}
                            <Badge
                              variant="outline"
                              className={
                                cat.risk === "low" ? "text-emerald-600" : "text-yellow-600"
                              }
                            >
                              {" "}
                              {cat.risk}
                            </Badge>{" "}
                          </div>
                        ))}
                      </div>{" "}
                    </div>{" "}
                    {screeningResult.flaggedAddresses.length > 0 && (
                      <div>
                        {" "}
                        <h4 className="font-medium mb-3 flex items-center gap-2">
                          {" "}
                          <AlertTriangle className="h-4 w-4 text-yellow-500" /> Flagged Associations
                        </h4>{" "}
                        <div className="space-y-2">
                          {" "}
                          {screeningResult.flaggedAddresses.map((addr, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20"
                            >
                              {" "}
                              <div>
                                {" "}
                                <code className="text-sm">{addr.address}</code>{" "}
                                <p className="text-xs text-muted-foreground">{addr.type}</p>{" "}
                              </div>{" "}
                              <Badge variant="outline">
                                {addr.interactionCount} interaction
                              </Badge>{" "}
                            </div>
                          ))}
                        </div>{" "}
                      </div>
                    )}
                    <Card className="bg-emerald-500/5 border-emerald-500/20">
                      {" "}
                      <CardContent className="pt-4">
                        {" "}
                        <div className="flex items-start gap-3">
                          {" "}
                          <CheckCircle className="h-5 w-5 text-emerald-500 mt-0.5" />{" "}
                          <div>
                            {" "}
                            <p className="font-medium text-sm">Compliance Recommendation</p>{" "}
                            <p className="text-sm text-muted-foreground mt-1">
                              {" "}
                              {screeningResult.complianceRecommendation}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card data-testid="card-proof">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <Hash className="h-5 w-5" /> Cryptographic Proof
                    </CardTitle>{" "}
                    <CardDescription>Immutable record of this screening</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <CodeBlock
                      title="screening_proof.json"
                      data={{
                        proofId: `WSP-${Date.now()}`,
                        walletAddress: screeningResult.walletAddress,
                        blockchain: screeningResult.blockchain,
                        screeningTimestamp: screeningResult.timestamp,
                        resultHash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
                        sanctionsListsChecked: screeningResult.sanctionsLists.length,
                        riskScore: screeningResult.riskScore,
                        riskLevel: screeningResult.riskLevel,
                        sanctionsHit: screeningResult.sanctionsHit,
                        signedBy: "Halogate Compliance Engine v2.1",
                        merkleRoot: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
                      }}
                    />{" "}
                    <div className="flex gap-2 mt-4">
                      {" "}
                      <Button
                        variant="outline"
                        className="flex-1"
                        data-testid="button-download-report"
                      >
                        {" "}
                        <Download className="mr-2 h-4 w-4" /> Download Report
                      </Button>{" "}
                      <Button
                        variant="outline"
                        className="flex-1"
                        data-testid="button-anchor-chain"
                      >
                        {" "}
                        <Lock className="mr-2 h-4 w-4" /> Anchor to Chain
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>
            )}
          </div>{" "}
          <div className="space-y-6">
            {" "}
            <Card>
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <Terminal className="h-4 w-4" /> Screening Log
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-[500px] border rounded-md bg-zinc-950 p-3">
                  {" "}
                  {logs.length === 0 ? (
                    <p className="text-sm text-zinc-500 text-center py-8">
                      {" "}
                      Logs will appear here when screening starts...
                    </p>
                  ) : (
                    <div className="space-y-1 font-mono text-xs">
                      {" "}
                      {logs.map((log, idx) => (
                        <div key={idx} className="text-zinc-400">
                          {log}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="bg-primary/5 border-primary/20">
              {" "}
              <CardContent className="pt-4">
                {" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Zap className="h-5 w-5 text-primary" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium text-sm">Real-Time Screening</p>{" "}
                    <p className="text-xs text-muted-foreground mt-1">
                      In production, Halogate screens wallets in
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
