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
  FileCheck,
  Play,
  Loader2,
  XCircle,
  Terminal,
  Scale,
  Vote,
  FileText,
  Award,
  AlertTriangle,
  Users,
  Building,
  Landmark,
  Gavel,
  Clock,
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

interface DaoConfig {
  name: string;
  chain: string;
  governanceType: string;
  legalWrapper: string;
  tokenSymbol: string;
  treasuryValue: string;
  memberCount: string;
}

interface DemoState {
  sessionId: string | null;
  daoConfig: any | null;
  proposalAnalysis: any | null;
  votingCompliance: any | null;
  legalAssessment: any | null;
  governancePolicy: any | null;
  certificate: any | null;
  currentStep: number;
  steps: DemoStep[];
}

const DEMO_STEPS: DemoStep[] = [
  {
    step: 1,
    name: "Configure DAO",
    status: "pending",
    description: "Enter DAO details (name, chain, governance type, legal",
  },
  {
    step: 2,
    name: "Proposal Analysis",
    status: "pending",
    description: "Analyze sample treasury proposal for compliance risks",
  },
  {
    step: 3,
    name: "Voting Compliance",
    status: "pending",
    description: "Verify quorum requirements, voting periods, thresholds",
  },
  {
    step: 4,
    name: "Legal Assessment",
    status: "pending",
    description: "Evaluate entity structure (Foundation, LLC, etc.)",
  },
  {
    step: 5,
    name: "Governance Policy",
    status: "pending",
    description: "Generate governance framework document",
  },
  {
    step: 6,
    name: "Compliance Certificate",
    status: "pending",
    description: "Issue DAO governance compliance attestation",
  },
];

const CHAINS = ["Ethereum", "Polygon", "Arbitrum", "Optimism", "Avalanche", "Solana", "Base"];
const GOVERNANCE_TYPES = [
  { id: "token", name: "Token-Based", description: "Voting power based on token holdings" },
  {
    id: "multisig",
    name: "Multi-Signature",
    description: "Requires multiple key holders to approve",
  },
  { id: "hybrid", name: "Hybrid", description: "Combination of token voting and multi-sig" },
  {
    id: "quadratic",
    name: "Quadratic Voting",
    description: "Square root of tokens determines voting power",
  },
];
const LEGAL_WRAPPERS = [
  { id: "none", name: "No Wrapper", risk: "high" },
  { id: "foundation", name: "Foundation", risk: "low" },
  { id: "llc", name: "LLC", risk: "low" },
  { id: "association", name: "Association", risk: "medium" },
  { id: "cooperative", name: "Cooperative", risk: "medium" },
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

function RiskBadge({ level }: { level: string }) {
  const styles: Record<string, string> = {
    low: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    medium: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
    high: "bg-red-500/10 text-red-700 dark:text-red-400",
    critical: "bg-red-600/20 text-red-800 dark:text-red-300",
  };
  return (
    <Badge variant="outline" className={`${styles[level] || styles.medium} border-0`}>
      {" "}
      {level.charAt(0).toUpperCase() + level.slice(1)} Risk
    </Badge>
  );
}

export default function DaoGovernanceDemo() {
  const [demoState, setDemoState] = useState<DemoState>({
    sessionId: null,
    daoConfig: null,
    proposalAnalysis: null,
    votingCompliance: null,
    legalAssessment: null,
    governancePolicy: null,
    certificate: null,
    currentStep: 0,
    steps: DEMO_STEPS.map((s) => ({ ...s })),
  });

  const [formData, setFormData] = useState<DaoConfig>({
    name: "Decentralized Treasury DAO",
    chain: "Ethereum",
    governanceType: "token",
    legalWrapper: "foundation",
    tokenSymbol: "DTDAO",
    treasuryValue: "5000000",
    memberCount: "1250",
  });

  const { toast } = useToast();

  const updateStep = (step: number, updates: Partial<DemoStep>) => {
    setDemoState((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => (s.step === step ? { ...s, ...updates } : s)),
    }));
  };

  const configureDaoMutation = useMutation({
    mutationFn: async () => {
      updateStep(1, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/dao-governance-demo/configure", formData);
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        sessionId: data.sessionId,
        daoConfig: data.daoConfig,
        currentStep: 1,
      }));
      updateStep(1, { status: "completed", data: data.daoConfig });
      toast({ title: "DAO Configured", description: "DAO parameters validated successfully" });
    },
    onError: (error: any) => {
      updateStep(1, { status: "error", error: error.message });
      toast({
        title: "Error",
        description: error?.message || "Failed to configure DAO",
        variant: "destructive",
      });
    },
  });

  const analyzeProposalMutation = useMutation({
    mutationFn: async () => {
      updateStep(2, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/dao-governance-demo/analyze-proposal", {
        sessionId: demoState.sessionId,
        daoConfig: demoState.daoConfig,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        proposalAnalysis: data.proposalAnalysis,
        currentStep: 2,
      }));
      updateStep(2, { status: "completed", data: data.proposalAnalysis });
      toast({
        title: "Proposal Analyzed",
        description: `${data.proposalAnalysis.riskFlags.length}compliance risks identified`,
      });
    },
    onError: (error) => {
      updateStep(2, { status: "error", error: error.message });
    },
  });

  const checkVotingComplianceMutation = useMutation({
    mutationFn: async () => {
      updateStep(3, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/dao-governance-demo/voting-compliance", {
        sessionId: demoState.sessionId,
        daoConfig: demoState.daoConfig,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        votingCompliance: data.votingCompliance,
        currentStep: 3,
      }));
      updateStep(3, { status: "completed", data: data.votingCompliance });
      toast({
        title: "Voting Compliance Verified",
        description: "Quorum and threshold requirements checked",
      });
    },
    onError: (error) => {
      updateStep(3, { status: "error", error: error.message });
    },
  });

  const assessLegalWrapperMutation = useMutation({
    mutationFn: async () => {
      updateStep(4, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/dao-governance-demo/legal-assessment", {
        sessionId: demoState.sessionId,
        daoConfig: demoState.daoConfig,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        legalAssessment: data.legalAssessment,
        currentStep: 4,
      }));
      updateStep(4, { status: "completed", data: data.legalAssessment });
      toast({ title: "Legal Assessment Complete", description: "Entity structure evaluated" });
    },
    onError: (error) => {
      updateStep(4, { status: "error", error: error.message });
    },
  });

  const generatePolicyMutation = useMutation({
    mutationFn: async () => {
      updateStep(5, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/dao-governance-demo/generate-policy", {
        sessionId: demoState.sessionId,
        daoConfig: demoState.daoConfig,
        proposalAnalysis: demoState.proposalAnalysis,
        votingCompliance: demoState.votingCompliance,
        legalAssessment: demoState.legalAssessment,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        governancePolicy: data.governancePolicy,
        currentStep: 5,
      }));
      updateStep(5, { status: "completed", data: data.governancePolicy });
      toast({ title: "Policy Generated", description: "Governance framework document created" });
    },
    onError: (error) => {
      updateStep(5, { status: "error", error: error.message });
    },
  });

  const issueCertificateMutation = useMutation({
    mutationFn: async () => {
      updateStep(6, { status: "in_progress" });
      const response = await apiRequest("POST", "/api/dao-governance-demo/issue-certificate", {
        sessionId: demoState.sessionId,
        daoConfig: demoState.daoConfig,
        governancePolicy: demoState.governancePolicy,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        certificate: data.certificate,
        currentStep: 6,
      }));
      updateStep(6, { status: "completed", data: data.certificate });
      toast({
        title: "Certificate Issued",
        description: "DAO governance compliance attestation generated",
      });
    },
    onError: (error) => {
      updateStep(6, { status: "error", error: error.message });
    },
  });

  const resetDemo = () => {
    setDemoState({
      sessionId: null,
      daoConfig: null,
      proposalAnalysis: null,
      votingCompliance: null,
      legalAssessment: null,
      governancePolicy: null,
      certificate: null,
      currentStep: 0,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
    });
    setFormData({
      name: "Decentralized Treasury DAO",
      chain: "Ethereum",
      governanceType: "token",
      legalWrapper: "foundation",
      tokenSymbol: "DTDAO",
      treasuryValue: "5000000",
      memberCount: "1250",
    });
  };

  const overallProgress =
    (demoState.steps.filter((s) => s.status === "completed").length / 6) * 100;
  const isLoading =
    configureDaoMutation.isPending ||
    analyzeProposalMutation.isPending ||
    checkVotingComplianceMutation.isPending ||
    assessLegalWrapperMutation.isPending ||
    generatePolicyMutation.isPending ||
    issueCertificateMutation.isPending;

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
                  DAO Governance Compliance Demo
                </h1>{" "}
                <p className="text-muted-foreground">
                  Demonstrate Halogate's DAO compliance capabilities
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
              {step.step < 6 && (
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
                    <Building className="h-5 w-5" /> Step 1: Configure DAO
                  </CardTitle>{" "}
                  <CardDescription>Enter your DAO's governance parameters</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="name">DAO Name</Label>{" "}
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="My DAO"
                        data-testid="input-dao-name"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="tokenSymbol">Token Symbol</Label>{" "}
                      <Input
                        id="tokenSymbol"
                        value={formData.tokenSymbol}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, tokenSymbol: e.target.value }))
                        }
                        placeholder="TOKEN"
                        data-testid="input-token-symbol"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="chain">Blockchain</Label>{" "}
                      <Select
                        value={formData.chain}
                        onValueChange={(v) => setFormData((prev) => ({ ...prev, chain: v }))}
                      >
                        {" "}
                        <SelectTrigger data-testid="select-chain">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {CHAINS.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="governanceType">Governance Type</Label>{" "}
                      <Select
                        value={formData.governanceType}
                        onValueChange={(v) =>
                          setFormData((prev) => ({ ...prev, governanceType: v }))
                        }
                      >
                        {" "}
                        <SelectTrigger data-testid="select-governance-type">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {GOVERNANCE_TYPES.map((g) => (
                            <SelectItem key={g.id} value={g.id}>
                              {g.name}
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
                      <Label htmlFor="legalWrapper">Legal Wrapper</Label>{" "}
                      <Select
                        value={formData.legalWrapper}
                        onValueChange={(v) => setFormData((prev) => ({ ...prev, legalWrapper: v }))}
                      >
                        {" "}
                        <SelectTrigger data-testid="select-legal-wrapper">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {LEGAL_WRAPPERS.map((l) => (
                            <SelectItem key={l.id} value={l.id}>
                              {l.name}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="treasuryValue">Treasury Value (USD)</Label>{" "}
                      <Input
                        id="treasuryValue"
                        value={formData.treasuryValue}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, treasuryValue: e.target.value }))
                        }
                        placeholder="5000000"
                        data-testid="input-treasury-value"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="memberCount">Member Count</Label>{" "}
                      <Input
                        id="memberCount"
                        value={formData.memberCount}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, memberCount: e.target.value }))
                        }
                        placeholder="1250"
                        data-testid="input-member-count"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <Button
                    onClick={() => configureDaoMutation.mutate()}
                    disabled={isLoading}
                    className="w-full"
                    data-testid="button-configure-dao"
                  >
                    {" "}
                    {configureDaoMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4 mr-2" />
                    )}
                    Configure DAO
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
                    <FileText className="h-5 w-5" /> Step 2: Proposal Analysis
                  </CardTitle>{" "}
                  <CardDescription>Analyze a sample treasury proposal</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="p-4 bg-muted/50 rounded-md border">
                    {" "}
                    <h4 className="font-medium mb-2">Sample Treasury Proposal</h4>{" "}
                    <p className="text-sm text-muted-foreground mb-2">
                      "Allocate 500,000 USDC from treasury for
                    </p>{" "}
                    <div className="flex items-center gap-2 flex-wrap">
                      {" "}
                      <Badge variant="outline">Treasury: $500,000</Badge>{" "}
                      <Badge variant="outline">Cross-Border</Badge>{" "}
                      <Badge variant="outline">Marketing</Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Button
                    onClick={() => analyzeProposalMutation.mutate()}
                    disabled={isLoading}
                    className="w-full"
                    data-testid="button-analyze-proposal"
                  >
                    {" "}
                    {analyzeProposalMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4 mr-2" />
                    )}
                    Analyze Proposal
                  </Button>{" "}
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
                    <Vote className="h-5 w-5" /> Step 3: Voting Compliance Check
                  </CardTitle>{" "}
                  <CardDescription>Verify quorum requirements, voting periods</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="p-4 bg-muted/50 rounded-md border">
                      {" "}
                      <div className="flex items-center gap-2 mb-2">
                        {" "}
                        <Users className="h-4 w-4 text-muted-foreground" />{" "}
                        <span className="text-sm font-medium">Quorum Check</span>{" "}
                      </div>{" "}
                      <p className="text-2xl font-bold">10%</p>{" "}
                      <p className="text-xs text-muted-foreground">
                        Minimum participation required
                      </p>{" "}
                    </div>{" "}
                    <div className="p-4 bg-muted/50 rounded-md border">
                      {" "}
                      <div className="flex items-center gap-2 mb-2">
                        {" "}
                        <Clock className="h-4 w-4 text-muted-foreground" />{" "}
                        <span className="text-sm font-medium">Voting Period</span>{" "}
                      </div>{" "}
                      <p className="text-2xl font-bold">7 days</p>{" "}
                      <p className="text-xs text-muted-foreground">
                        Standard governance window
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Button
                    onClick={() => checkVotingComplianceMutation.mutate()}
                    disabled={isLoading}
                    className="w-full"
                    data-testid="button-check-voting"
                  >
                    {" "}
                    {checkVotingComplianceMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4 mr-2" />
                    )}
                    Verify Voting Compliance
                  </Button>{" "}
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
                    <Landmark className="h-5 w-5" /> Step 4: Legal Wrapper Assessment
                  </CardTitle>{" "}
                  <CardDescription>Evaluate your DAO's legal entity structure</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="p-4 bg-muted/50 rounded-md border">
                    {" "}
                    <div className="flex items-center justify-between gap-4 mb-3">
                      {" "}
                      <span className="font-medium">Current Structure</span>{" "}
                      <Badge
                        variant="outline"
                        className="bg-blue-500/10 text-blue-700 dark:text-blue-400 border-0"
                      >
                        {" "}
                        {LEGAL_WRAPPERS.find((l) => l.id === formData.legalWrapper)?.name || "None"}
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      Assessing regulatory requirements for {formData.chain} deployment with{" "}
                      {formData.treasuryValue} USD treasury.
                    </p>{" "}
                  </div>{" "}
                  <Button
                    onClick={() => assessLegalWrapperMutation.mutate()}
                    disabled={isLoading}
                    className="w-full"
                    data-testid="button-assess-legal"
                  >
                    {" "}
                    {assessLegalWrapperMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4 mr-2" />
                    )}
                    Assess Legal Structure
                  </Button>{" "}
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
                    <Gavel className="h-5 w-5" /> Step 5: Generate Governance Policy
                  </CardTitle>{" "}
                  <CardDescription>
                    Create a governance framework document based
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="p-4 bg-muted/50 rounded-md border">
                    {" "}
                    <h4 className="font-medium mb-2">Policy Document Contents</h4>{" "}
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {" "}
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-emerald-500" /> Voting Procedures
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-emerald-500" /> Treasury Management
                        Guidelines
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-emerald-500" /> Proposal Requirements
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-emerald-500" /> Conflict of Interest
                        Policy
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-emerald-500" /> Regulatory Compliance
                        Framework
                      </li>{" "}
                    </ul>{" "}
                  </div>{" "}
                  <Button
                    onClick={() => generatePolicyMutation.mutate()}
                    disabled={isLoading}
                    className="w-full"
                    data-testid="button-generate-policy"
                  >
                    {" "}
                    {generatePolicyMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4 mr-2" />
                    )}
                    Generate Policy Document
                  </Button>{" "}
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
                    <Award className="h-5 w-5" /> Step 6: Issue Compliance Certificate
                  </CardTitle>{" "}
                  <CardDescription>
                    Generate an official DAO governance compliance
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="p-4 bg-muted/50 rounded-md border">
                    {" "}
                    <div className="flex items-center justify-between gap-4 mb-3">
                      {" "}
                      <span className="font-medium">Attestation Summary</span>{" "}
                      <Badge
                        variant="outline"
                        className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-0"
                      >
                        {" "}
                        Ready to Issue
                      </Badge>{" "}
                    </div>{" "}
                    <div className="text-sm text-muted-foreground space-y-1">
                      {" "}
                      <p>DAO: {formData.name}</p> <p>Chain: {formData.chain}</p>{" "}
                      <p>
                        Governance:{" "}
                        {GOVERNANCE_TYPES.find((g) => g.id === formData.governanceType)?.name}
                      </p>{" "}
                      <p>
                        Legal Entity:{" "}
                        {LEGAL_WRAPPERS.find((l) => l.id === formData.legalWrapper)?.name}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Button
                    onClick={() => issueCertificateMutation.mutate()}
                    disabled={isLoading}
                    className="w-full"
                    data-testid="button-issue-certificate"
                  >
                    {" "}
                    {issueCertificateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Award className="h-4 w-4 mr-2" />
                    )}
                    Issue Compliance Certificate
                  </Button>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {demoState.currentStep === 6 && demoState.certificate && (
              <Card className="border-emerald-500/50">
                {" "}
                <CardHeader className="bg-emerald-500/5">
                  {" "}
                  <CardTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                    {" "}
                    <Award className="h-5 w-5" /> DAO Governance Compliance Certificate
                  </CardTitle>{" "}
                  <CardDescription>
                    Your DAO has been assessed and certified for
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4 pt-4">
                  {" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="p-3 bg-muted/50 rounded-md">
                      {" "}
                      <span className="text-xs text-muted-foreground">Certificate ID</span>{" "}
                      <p className="font-mono text-sm">
                        {demoState.certificate.certificateId}
                      </p>{" "}
                    </div>{" "}
                    <div className="p-3 bg-muted/50 rounded-md">
                      {" "}
                      <span className="text-xs text-muted-foreground">Compliance Score</span>{" "}
                      <p className="font-bold text-lg text-emerald-600">
                        {demoState.certificate.complianceScore}%
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="p-3 bg-muted/50 rounded-md">
                    {" "}
                    <span className="text-xs text-muted-foreground">Cryptographic Hash</span>{" "}
                    <p className="font-mono text-xs break-all">{demoState.certificate.hash}</p>{" "}
                  </div>{" "}
                  <Button variant="outline" className="w-full" onClick={resetDemo}>
                    {" "}
                    Run Another Assessment
                  </Button>{" "}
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
                <CardTitle className="text-sm flex items-center gap-2">
                  {" "}
                  <FileCheck className="h-4 w-4" /> Step Results
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-[400px]">
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    {demoState.steps.map((step) => (
                      <div key={step.step} className="border-b pb-3 last:border-0">
                        {" "}
                        <div className="flex items-center justify-between gap-2 mb-1">
                          {" "}
                          <span className="text-sm font-medium">{step.name}</span>{" "}
                          {step.status === "completed" && (
                            <Badge
                              variant="outline"
                              className="bg-emerald-500/10 text-emerald-600 border-0 text-xs"
                            >
                              {" "}
                              Complete
                            </Badge>
                          )}
                          {step.status === "pending" && (
                            <Badge variant="outline" className="text-xs">
                              Pending
                            </Badge>
                          )}
                          {step.status === "in_progress" && (
                            <Badge
                              variant="outline"
                              className="bg-blue-500/10 text-blue-600 border-0 text-xs"
                            >
                              {" "}
                              Processing
                            </Badge>
                          )}
                          {step.status === "error" && (
                            <Badge variant="destructive" className="text-xs">
                              Error
                            </Badge>
                          )}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground">{step.description}</p>{" "}
                        {step.data && (
                          <div className="mt-2">
                            {" "}
                            <CodeBlock data={step.data} />{" "}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-sm flex items-center gap-2">
                  {" "}
                  <AlertTriangle className="h-4 w-4" /> Compliance Insights
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-3">
                {" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Scale className="h-4 w-4 text-muted-foreground mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm font-medium">Legal Structure</p>{" "}
                    <p className="text-xs text-muted-foreground">
                      Foundation wrapper provides best liability protection
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Vote className="h-4 w-4 text-muted-foreground mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm font-medium">Governance Best Practices</p>{" "}
                    <p className="text-xs text-muted-foreground">
                      Token-based voting with quorum ensures decentralization
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Shield className="h-4 w-4 text-muted-foreground mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm font-medium">Regulatory Readiness</p>{" "}
                    <p className="text-xs text-muted-foreground">
                      MiCA and SEC frameworks considered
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
