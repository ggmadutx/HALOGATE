import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  Code,
  CheckCircle,
  Shield,
  FileText,
  AlertTriangle,
  Lock,
  Package,
  Play,
  ArrowRight,
  Loader2,
  XCircle,
  Terminal,
  Zap,
  Search,
  Bug,
  Eye,
  ClipboardList,
  Wrench,
  Download,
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

interface DemoState {
  sessionId: string | null;
  contractName: string;
  language: string;
  contractCode: string;
  staticAnalysis: any | null;
  privacyImpact: any | null;
  vulnerabilityClassification: any | null;
  remediationRoadmap: any | null;
  auditPack: any | null;
  currentStep: number;
  steps: DemoStep[];
}

const DEMO_STEPS: DemoStep[] = [
  {
    step: 1,
    name: "Submit Contract",
    status: "pending",
    description: "Enter contract name, language (Solidity/Vyper/Rust), paste sample code",
  },
  {
    step: 2,
    name: "Static Analysis",
    status: "pending",
    description: "Run automated security checks (reentrancy, overflow, access control)",
  },
  {
    step: 3,
    name: "Privacy Impact Scan",
    status: "pending",
    description: "Identify on-chain PII exposure risks, event logging, storage",
  },
  {
    step: 4,
    name: "Vulnerability Classification",
    status: "pending",
    description: "Categorize findings by severity (Critical/High/Medium/Low)",
  },
  {
    step: 5,
    name: "Remediation Roadmap",
    status: "pending",
    description: "Generate prioritized fix recommendations with code snippets",
  },
  {
    step: 6,
    name: "Audit Pack Generation",
    status: "pending",
    description: "Create downloadable audit readiness package with all findings",
  },
];

const SAMPLE_CONTRACT = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract UserRegistry {
 struct User {
 string name;
 string email;
 uint256 balance;
 bool isActive;
 }
 
 mapping(address => User) public users;
 mapping(address => bool) public admins;
 address public owner;
 
 event UserRegistered(address indexed user, string name, string email);
 event FundsWithdrawn(address indexed user, uint256 amount);
 event UserDataAccessed(address indexed accessor, address indexed user);
 
 constructor() {
 owner = msg.sender;
 admins[msg.sender] = true;
 }
 
 modifier onlyOwner() {
 require(msg.sender == owner, "Not owner");
 _;
 }
 
 modifier onlyAdmin() {
 require(admins[msg.sender], "Not admin");
 _;
 }
 
 function registerUser(string memory _name, string memory _email) external {
 users[msg.sender] = User(_name, _email, 0, true);
 emit UserRegistered(msg.sender, _name, _email);
 }
 
 function deposit() external payable {
 users[msg.sender].balance += msg.value;
 }
 
 function withdraw(uint256 _amount) external {
 require(users[msg.sender].balance >= _amount, "Insufficient balance");
 users[msg.sender].balance -= _amount;
 (bool success, ) = msg.sender.call{value: _amount}("");
 require(success, "Transfer failed");
 emit FundsWithdrawn(msg.sender, _amount);
 }
 
 function getUserData(address _user) external view returns (User memory) {
 emit UserDataAccessed(msg.sender, _user);
 return users[_user];
 }
 
 function setAdmin(address _admin, bool _status) external onlyOwner {
 admins[_admin] = _status;
 }
}`;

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
      <ScrollArea className="max-h-64">
        {" "}
        <pre className="p-3 overflow-x-auto text-xs font-mono text-zinc-300 leading-relaxed">
          {" "}
          {typeof data === "string" ? data : JSON.stringify(data, null, 2)}
        </pre>{" "}
      </ScrollArea>{" "}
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

function SeverityBadge({ severity }: { severity: string }) {
  if (!severity) return <Badge variant="secondary">Unknown</Badge>;
  switch (severity.toLowerCase()) {
    case "critical":
      return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">Critical</Badge>;
    case "high":
      return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">High</Badge>;
    case "medium":
      return <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">Medium</Badge>;
    case "low":
      return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">Low</Badge>;
    case "info":
      return <Badge className="bg-zinc-500/20 text-zinc-400 border-zinc-500/30">Info</Badge>;
    default:
      return <Badge variant="secondary">{severity}</Badge>;
  }
}

export default function SmartContractAuditDemo() {
  const [demoState, setDemoState] = useState<DemoState>({
    sessionId: null,
    contractName: "",
    language: "solidity",
    contractCode: "",
    staticAnalysis: null,
    privacyImpact: null,
    vulnerabilityClassification: null,
    remediationRoadmap: null,
    auditPack: null,
    currentStep: 0,
    steps: DEMO_STEPS.map((s) => ({ ...s })),
  });

  const [formData, setFormData] = useState({
    contractName: "UserRegistry",
    language: "solidity",
    contractCode: SAMPLE_CONTRACT,
  });

  const { toast } = useToast();

  const updateStep = (step: number, updates: Partial<DemoStep>) => {
    setDemoState((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => (s.step === step ? { ...s, ...updates } : s)),
    }));
  };

  const submitMutation = useMutation({
    mutationFn: async (data: { contractName: string; language: string; contractCode: string }) => {
      const response = await apiRequest("POST", "/api/smart-contract-audit-demo/submit", data);
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        sessionId: data.sessionId,
        contractName: data.contractName,
        language: data.language,
        contractCode: data.contractCode,
        currentStep: 1,
      }));
      updateStep(1, { status: "completed", data: data });
      toast({
        title: "Contract Submitted",
        description: "Contract accepted for security analysis",
      });
    },
    onError: (error: any) => {
      updateStep(1, { status: "error", error: error.message });
      toast({ title: "Error", description: "Failed to submit contract", variant: "destructive" });
    },
  });

  const staticAnalysisMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/smart-contract-audit-demo/static-analysis", {
        sessionId: demoState.sessionId,
        contractCode: demoState.contractCode,
        language: demoState.language,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, staticAnalysis: data, currentStep: 2 }));
      updateStep(2, { status: "completed", data: data });
      toast({
        title: "Static Analysis Complete",
        description: `Found${data.findings?.length || 0}security issues`,
      });
    },
    onError: (error: any) => {
      updateStep(2, { status: "error", error: error.message });
    },
  });

  const privacyImpactMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/smart-contract-audit-demo/privacy-impact", {
        sessionId: demoState.sessionId,
        contractCode: demoState.contractCode,
        language: demoState.language,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, privacyImpact: data, currentStep: 3 }));
      updateStep(3, { status: "completed", data: data });
      toast({
        title: "Privacy Impact Scan Complete",
        description: `Identified${data.findings?.length || 0}privacy risks`,
      });
    },
    onError: (error: any) => {
      updateStep(3, { status: "error", error: error.message });
    },
  });

  const vulnerabilityClassificationMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(
        "POST",
        "/api/smart-contract-audit-demo/vulnerability-classification",
        {
          sessionId: demoState.sessionId,
          staticAnalysis: demoState.staticAnalysis,
          privacyImpact: demoState.privacyImpact,
        },
      );
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, vulnerabilityClassification: data, currentStep: 4 }));
      updateStep(4, { status: "completed", data: data });
      toast({
        title: "Classification Complete",
        description: "Vulnerabilities categorized by severity",
      });
    },
    onError: (error: any) => {
      updateStep(4, { status: "error", error: error.message });
    },
  });

  const remediationRoadmapMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(
        "POST",
        "/api/smart-contract-audit-demo/remediation-roadmap",
        {
          sessionId: demoState.sessionId,
          vulnerabilityClassification: demoState.vulnerabilityClassification,
          contractName: demoState.contractName,
        },
      );
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, remediationRoadmap: data, currentStep: 5 }));
      updateStep(5, { status: "completed", data: data });
      toast({ title: "Roadmap Generated", description: "Prioritized fix recommendations ready" });
    },
    onError: (error: any) => {
      updateStep(5, { status: "error", error: error.message });
    },
  });

  const auditPackMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/smart-contract-audit-demo/audit-pack", {
        sessionId: demoState.sessionId,
        contractName: demoState.contractName,
        language: demoState.language,
        staticAnalysis: demoState.staticAnalysis,
        privacyImpact: demoState.privacyImpact,
        vulnerabilityClassification: demoState.vulnerabilityClassification,
        remediationRoadmap: demoState.remediationRoadmap,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, auditPack: data, currentStep: 6 }));
      updateStep(6, { status: "completed", data: data });
      toast({
        title: "Audit Pack Generated",
        description: "Complete audit readiness package created",
      });
    },
    onError: (error: any) => {
      updateStep(6, { status: "error", error: error.message });
    },
  });

  const isAnyLoading =
    submitMutation.isPending ||
    staticAnalysisMutation.isPending ||
    privacyImpactMutation.isPending ||
    vulnerabilityClassificationMutation.isPending ||
    remediationRoadmapMutation.isPending ||
    auditPackMutation.isPending;

  const startDemo = async () => {
    setDemoState({
      sessionId: null,
      contractName: "",
      language: "solidity",
      contractCode: "",
      staticAnalysis: null,
      privacyImpact: null,
      vulnerabilityClassification: null,
      remediationRoadmap: null,
      auditPack: null,
      currentStep: 1,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
    });
    updateStep(1, { status: "in_progress" });
    submitMutation.mutate(formData);
  };

  const runNextStep = () => {
    const nextStep = demoState.currentStep + 1;
    if (nextStep > 6) return;

    updateStep(nextStep, { status: "in_progress" });

    switch (nextStep) {
      case 2:
        staticAnalysisMutation.mutate();
        break;
      case 3:
        privacyImpactMutation.mutate();
        break;
      case 4:
        vulnerabilityClassificationMutation.mutate();
        break;
      case 5:
        remediationRoadmapMutation.mutate();
        break;
      case 6:
        auditPackMutation.mutate();
        break;
    }
  };

  const resetDemo = () => {
    setDemoState({
      sessionId: null,
      contractName: "",
      language: "solidity",
      contractCode: "",
      staticAnalysis: null,
      privacyImpact: null,
      vulnerabilityClassification: null,
      remediationRoadmap: null,
      auditPack: null,
      currentStep: 0,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
    });
    setFormData({
      contractName: "UserRegistry",
      language: "solidity",
      contractCode: SAMPLE_CONTRACT,
    });
  };

  const progressValue = (demoState.steps.filter((s) => s.status === "completed").length / 6) * 100;
  const isComplete = demoState.currentStep === 6 && demoState.steps[5]?.status === "completed";

  const getStepIcon = (step: number) => {
    switch (step) {
      case 1:
        return <Code className="h-4 w-4" />;
      case 2:
        return <Bug className="h-4 w-4" />;
      case 3:
        return <Eye className="h-4 w-4" />;
      case 4:
        return <ClipboardList className="h-4 w-4" />;
      case 5:
        return <Wrench className="h-4 w-4" />;
      case 6:
        return <Download className="h-4 w-4" />;
      default:
        return null;
    }
  };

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
                  Smart Contract Audit Proof Demo
                </h1>{" "}
                <p className="text-muted-foreground">
                  Assess smart contract audit readiness with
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
            <span className="text-sm text-muted-foreground">{Math.round(progressValue)}%</span>{" "}
          </div>{" "}
          <Progress value={progressValue} className="h-2" data-testid="progress-overall" />{" "}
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
                    <Code className="h-5 w-5" /> Step 1: Submit Contract
                  </CardTitle>{" "}
                  <CardDescription>Enter your smart contract details to</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="grid gap-4 md:grid-cols-2">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="contractName">Contract Name</Label>{" "}
                      <Input
                        id="contractName"
                        placeholder="e.g., UserRegistry"
                        value={formData.contractName}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, contractName: e.target.value }))
                        }
                        data-testid="input-contract-name"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="language">Language</Label>{" "}
                      <Select
                        value={formData.language}
                        onValueChange={(value) =>
                          setFormData((prev) => ({ ...prev, language: value }))
                        }
                      >
                        {" "}
                        <SelectTrigger id="language" data-testid="select-language">
                          {" "}
                          <SelectValue placeholder="Select language" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="solidity">Solidity</SelectItem>{" "}
                          <SelectItem value="vyper">Vyper</SelectItem>{" "}
                          <SelectItem value="rust">Rust (Solana)</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="contractCode">Contract Code</Label>{" "}
                    <Textarea
                      id="contractCode"
                      placeholder="// Paste your smart contract code here..."
                      className="font-mono text-xs min-h-[300px]"
                      value={formData.contractCode}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, contractCode: e.target.value }))
                      }
                      data-testid="input-contract-code"
                    />{" "}
                  </div>{" "}
                  <Button
                    onClick={startDemo}
                    disabled={!formData.contractName || !formData.contractCode || isAnyLoading}
                    className="w-full"
                    data-testid="button-start"
                  >
                    {" "}
                    {submitMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" /> Start Audit Demo
                      </>
                    )}
                  </Button>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {demoState.steps
              .filter(
                (s) =>
                  s.status === "completed" || s.status === "in_progress" || s.status === "error",
              )
              .map((step) => (
                <Card
                  key={step.step}
                  className={`border transition-all ${
                    step.status === "error"
                      ? "border-red-500/50"
                      : step.status === "completed"
                        ? "border-emerald-500/30"
                        : step.status === "in_progress"
                          ? "border-primary/50"
                          : "border-zinc-800"
                  }`}
                  data-testid={`card-step-${step.step}`}
                >
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <div
                          className={`p-2 rounded-md ${
                            step.status === "error"
                              ? "bg-red-500/20"
                              : step.status === "completed"
                                ? "bg-emerald-500/20"
                                : "bg-primary/20"
                          }`}
                        >
                          {" "}
                          {getStepIcon(step.step)}
                        </div>{" "}
                        <div>
                          {" "}
                          <CardTitle className="text-base flex items-center gap-2">
                            {" "}
                            Step {step.step}: {step.name}
                            {step.status === "in_progress" && (
                              <Loader2 className="h-4 w-4 animate-spin text-primary" />
                            )}
                            {step.status === "completed" && (
                              <CheckCircle className="h-4 w-4 text-emerald-400" />
                            )}
                            {step.status === "error" && (
                              <XCircle className="h-4 w-4 text-red-400" />
                            )}
                          </CardTitle>{" "}
                          <CardDescription>{step.description}</CardDescription>{" "}
                        </div>{" "}
                      </div>{" "}
                      {step.status === "completed" && (
                        <Badge
                          variant="outline"
                          className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                        >
                          {" "}
                          Complete
                        </Badge>
                      )}
                    </div>{" "}
                  </CardHeader>{" "}
                  {step.data && (
                    <CardContent className="pt-0 space-y-4">
                      {" "}
                      {step.step === 2 && step.data.findings && (
                        <div className="space-y-3">
                          {" "}
                          <h4 className="text-sm font-medium">Security Findings</h4>{" "}
                          <div className="space-y-2">
                            {" "}
                            {step.data.findings.slice(0, 5).map((finding: any, idx: number) => (
                              <div
                                key={idx}
                                className="flex items-start gap-3 p-3 bg-muted/50 rounded-md"
                              >
                                {" "}
                                <SeverityBadge severity={finding.severity} />{" "}
                                <div className="flex-1">
                                  {" "}
                                  <p className="text-sm font-medium">{finding.title}</p>{" "}
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {finding.description}
                                  </p>{" "}
                                  {finding.line && (
                                    <p className="text-xs font-mono text-zinc-500 mt-1">
                                      Line {finding.line}
                                    </p>
                                  )}
                                </div>{" "}
                              </div>
                            ))}
                          </div>{" "}
                        </div>
                      )}
                      {step.step === 3 && step.data.findings && (
                        <div className="space-y-3">
                          {" "}
                          <h4 className="text-sm font-medium">Privacy Risk Findings</h4>{" "}
                          <div className="space-y-2">
                            {" "}
                            {step.data.findings.map((finding: any, idx: number) => (
                              <div
                                key={idx}
                                className="flex items-start gap-3 p-3 bg-muted/50 rounded-md"
                              >
                                {" "}
                                <SeverityBadge severity={finding.severity} />{" "}
                                <div className="flex-1">
                                  {" "}
                                  <p className="text-sm font-medium">
                                    {finding.category}: {finding.title}
                                  </p>{" "}
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {finding.description}
                                  </p>{" "}
                                  {finding.lines && (
                                    <p className="text-xs font-mono text-zinc-500 mt-1">
                                      Lines {finding.lines.join(", ")}
                                    </p>
                                  )}
                                </div>{" "}
                              </div>
                            ))}
                          </div>{" "}
                        </div>
                      )}
                      {step.step === 4 && step.data.classification && (
                        <div className="space-y-3">
                          {" "}
                          <h4 className="text-sm font-medium">Severity Distribution</h4>{" "}
                          <div className="grid grid-cols-4 gap-3">
                            {" "}
                            {Object.entries(step.data.classification).map(([severity, count]) => (
                              <div
                                key={severity}
                                className="text-center p-3 bg-muted/50 rounded-md"
                              >
                                {" "}
                                <SeverityBadge severity={severity} />{" "}
                                <p className="text-2xl font-bold mt-2">{count as number}</p>{" "}
                              </div>
                            ))}
                          </div>{" "}
                        </div>
                      )}
                      {step.step === 5 && step.data.recommendations && (
                        <div className="space-y-3">
                          {" "}
                          <h4 className="text-sm font-medium">Prioritized Recommendations</h4>{" "}
                          <div className="space-y-2">
                            {" "}
                            {step.data.recommendations.slice(0, 4).map((rec: any, idx: number) => (
                              <div key={idx} className="p-3 bg-muted/50 rounded-md">
                                {" "}
                                <div className="flex items-center gap-2 mb-2">
                                  {" "}
                                  <Badge variant="outline">{rec.priority}</Badge>{" "}
                                  <SeverityBadge severity={rec.severity} />{" "}
                                  <span className="text-sm font-medium">{rec.title}</span>{" "}
                                </div>{" "}
                                <p className="text-xs text-muted-foreground mb-2">
                                  {rec.description}
                                </p>{" "}
                                {rec.codeSnippet && (
                                  <pre className="text-xs font-mono bg-zinc-900 p-2 rounded overflow-x-auto">
                                    {" "}
                                    {rec.codeSnippet}
                                  </pre>
                                )}
                              </div>
                            ))}
                          </div>{" "}
                        </div>
                      )}
                      {step.step === 6 && step.data.package && (
                        <div className="space-y-3">
                          {" "}
                          <h4 className="text-sm font-medium">Audit Pack Contents</h4>{" "}
                          <div className="grid grid-cols-2 gap-3">
                            {" "}
                            {step.data.package.documents.map((doc: any, idx: number) => (
                              <div
                                key={idx}
                                className="flex items-center gap-2 p-3 bg-muted/50 rounded-md"
                              >
                                {" "}
                                <FileText className="h-4 w-4 text-muted-foreground" />{" "}
                                <div>
                                  {" "}
                                  <p className="text-sm font-medium">{doc.name}</p>{" "}
                                  <p className="text-xs text-muted-foreground">{doc.type}</p>{" "}
                                </div>{" "}
                              </div>
                            ))}
                          </div>{" "}
                          <div className="flex items-center justify-between p-3 bg-emerald-500/10 rounded-md border border-emerald-500/30">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Shield className="h-5 w-5 text-emerald-400" />{" "}
                              <div>
                                {" "}
                                <p className="text-sm font-medium text-emerald-400">
                                  Audit Readiness Score
                                </p>{" "}
                                <p className="text-xs text-muted-foreground">
                                  Based on automated analysis
                                </p>{" "}
                              </div>{" "}
                            </div>{" "}
                            <span className="text-2xl font-bold text-emerald-400">
                              {step.data.package.readinessScore}%
                            </span>{" "}
                          </div>{" "}
                        </div>
                      )}
                      <CodeBlock
                        data={step.data}
                        title={`${step.name.toLowerCase().replace(/\s+/g, "_")}_response.json`}
                      />{" "}
                    </CardContent>
                  )}
                  {step.error && (
                    <CardContent className="pt-0">
                      {" "}
                      <div className="p-3 bg-red-950/30 rounded-md border border-red-500/30 text-red-400 text-sm font-mono">
                        {" "}
                        Error: {step.error}
                      </div>{" "}
                    </CardContent>
                  )}
                </Card>
              ))}
            {!isComplete &&
              demoState.currentStep > 0 &&
              demoState.steps[demoState.currentStep - 1]?.status === "completed" && (
                <div className="flex justify-center pt-4">
                  {" "}
                  <Button
                    onClick={runNextStep}
                    disabled={isAnyLoading}
                    className="gap-2"
                    data-testid="button-next-step"
                  >
                    {" "}
                    {isAnyLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                      </>
                    ) : (
                      <>
                        <ArrowRight className="h-4 w-4" /> Run Step {demoState.currentStep + 1}:{" "}
                        {demoState.steps[demoState.currentStep]?.name}
                      </>
                    )}
                  </Button>{" "}
                </div>
              )}
            {isComplete && (
              <Card className="border-emerald-500/30 bg-emerald-950/10">
                {" "}
                <CardContent className="py-8 text-center">
                  {" "}
                  <div className="h-16 w-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                    {" "}
                    <CheckCircle className="h-8 w-8 text-emerald-400" />{" "}
                  </div>{" "}
                  <h3 className="text-xl font-semibold text-emerald-400 mb-2">
                    Audit Assessment Complete
                  </h3>{" "}
                  <p className="text-muted-foreground max-w-md mx-auto mb-6">
                    Your smart contract has been analyzed and an
                  </p>{" "}
                  <Button onClick={resetDemo} variant="outline" data-testid="button-restart">
                    {" "}
                    Run Another Audit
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
                <CardTitle className="text-base flex items-center gap-2">
                  {" "}
                  <Shield className="h-4 w-4" /> Demo Overview
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  {demoState.steps.map((step) => (
                    <div key={step.step} className="flex items-center gap-3">
                      {" "}
                      <StepIndicator
                        step={step.step}
                        currentStep={demoState.currentStep}
                        status={step.status}
                      />{" "}
                      <div className="flex-1 min-w-0">
                        {" "}
                        <p
                          className={`text-sm truncate ${step.status === "completed" ? "text-emerald-600" : step.step === demoState.currentStep ? "text-primary font-medium" : "text-muted-foreground"}`}
                        >
                          {" "}
                          {step.name}
                        </p>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base flex items-center gap-2">
                  {" "}
                  <AlertTriangle className="h-4 w-4" /> Key Checks
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {" "}
                  <li className="flex items-center gap-2">
                    {" "}
                    <Bug className="h-3 w-3" /> Reentrancy vulnerabilities
                  </li>{" "}
                  <li className="flex items-center gap-2">
                    {" "}
                    <Lock className="h-3 w-3" /> Access control issues
                  </li>{" "}
                  <li className="flex items-center gap-2">
                    {" "}
                    <Eye className="h-3 w-3" /> On-chain PII exposure
                  </li>{" "}
                  <li className="flex items-center gap-2">
                    {" "}
                    <FileText className="h-3 w-3" /> Event logging privacy
                  </li>{" "}
                  <li className="flex items-center gap-2">
                    {" "}
                    <Package className="h-3 w-3" /> Storage pattern risks
                  </li>{" "}
                </ul>{" "}
              </CardContent>{" "}
            </Card>{" "}
            {demoState.staticAnalysis?.summary && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base">Findings Summary</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    {Object.entries(demoState.staticAnalysis.summary).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between">
                        {" "}
                        <SeverityBadge severity={key} />{" "}
                        <span className="font-mono text-sm">{value as number}</span>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
