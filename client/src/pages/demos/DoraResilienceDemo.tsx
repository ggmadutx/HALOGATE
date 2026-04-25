import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Building2,
  CheckCircle,
  Shield,
  Network,
  AlertTriangle,
  Clock,
  Play,
  ArrowRight,
  Loader2,
  XCircle,
  Terminal,
  Zap,
  Award,
  ServerCrash,
  ShieldCheck,
  Target,
  Activity,
  RefreshCw,
  ArrowLeft,
  Calendar,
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
  entityType: string | null;
  entityClassification: any | null;
  ictRiskAssessment: any | null;
  thirdPartyMap: any | null;
  incidentReadiness: any | null;
  businessContinuity: any | null;
  penetrationTest: any | null;
  certificate: any | null;
  currentStep: number;
  steps: DemoStep[];
}

const DEMO_STEPS: DemoStep[] = [
  {
    step: 1,
    name: "Entity Classification",
    status: "pending",
    description: "Select and classify entity type under DORA",
  },
  {
    step: 2,
    name: "ICT Risk Assessment",
    status: "pending",
    description: "Evaluate ICT risk management maturity",
  },
  {
    step: 3,
    name: "Third-Party Dependency Map",
    status: "pending",
    description: "Identify critical ICT service providers",
  },
  {
    step: 4,
    name: "Incident Response Readiness",
    status: "pending",
    description: "Assess incident reporting capabilities",
  },
  {
    step: 5,
    name: "Business Continuity Test",
    status: "pending",
    description: "Simulate DR drill with RTO/RPO validation",
  },
  {
    step: 6,
    name: "Penetration Test Results",
    status: "pending",
    description: "Generate TLPT summary",
  },
  {
    step: 7,
    name: "Resilience Certificate",
    status: "pending",
    description: "Issue DORA operational resilience attestation",
  },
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
      <pre className="p-3 overflow-x-auto text-xs font-mono text-zinc-300 leading-relaxed max-h-64">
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
      className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold transition-all ${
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
        <XCircle className="h-3 w-3" />
      ) : isCompleted ? (
        <CheckCircle className="h-3 w-3" />
      ) : status === "in_progress" ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : (
        step
      )}
    </div>
  );
}

function DoraResilienceDemoDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [demoState, setDemoState] = useState<DemoState>({
    sessionId: null,
    entityType: null,
    entityClassification: null,
    ictRiskAssessment: null,
    thirdPartyMap: null,
    incidentReadiness: null,
    businessContinuity: null,
    penetrationTest: null,
    certificate: null,
    currentStep: 0,
    steps: DEMO_STEPS.map((s) => ({ ...s })),
  });

  const [selectedEntityType, setSelectedEntityType] = useState<string>("");
  const { toast } = useToast();

  const updateStep = (step: number, updates: Partial<DemoStep>) => {
    setDemoState((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => (s.step === step ? { ...s, ...updates } : s)),
    }));
  };

  const classifyMutation = useMutation({
    mutationFn: async (entityType: string) => {
      const response = await apiRequest("POST", "/api/dora-resilience-demo/classify-entity", {
        entityType,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        sessionId: data.sessionId,
        entityType: data.entityType,
        entityClassification: data,
        currentStep: 1,
      }));
      updateStep(1, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(1, { status: "error", error: error.message });
      toast({
        title: "Demo Error",
        description: error?.message || "Failed to classify entity",
        variant: "destructive",
      });
    },
  });

  const ictRiskMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/dora-resilience-demo/ict-risk-assessment", {
        sessionId: demoState.sessionId,
        entityType: demoState.entityType,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, ictRiskAssessment: data, currentStep: 2 }));
      updateStep(2, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(2, { status: "error", error: error.message });
    },
  });

  const thirdPartyMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/dora-resilience-demo/third-party-map", {
        sessionId: demoState.sessionId,
        entityType: demoState.entityType,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, thirdPartyMap: data, currentStep: 3 }));
      updateStep(3, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(3, { status: "error", error: error.message });
    },
  });

  const incidentMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/dora-resilience-demo/incident-readiness", {
        sessionId: demoState.sessionId,
        entityType: demoState.entityType,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, incidentReadiness: data, currentStep: 4 }));
      updateStep(4, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(4, { status: "error", error: error.message });
    },
  });

  const bcpMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/dora-resilience-demo/business-continuity", {
        sessionId: demoState.sessionId,
        entityType: demoState.entityType,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, businessContinuity: data, currentStep: 5 }));
      updateStep(5, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(5, { status: "error", error: error.message });
    },
  });

  const pentestMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/dora-resilience-demo/penetration-test", {
        sessionId: demoState.sessionId,
        entityType: demoState.entityType,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, penetrationTest: data, currentStep: 6 }));
      updateStep(6, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(6, { status: "error", error: error.message });
    },
  });

  const certificateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/dora-resilience-demo/generate-certificate", {
        sessionId: demoState.sessionId,
        entityType: demoState.entityType,
        entityClassification: demoState.entityClassification,
        ictRiskAssessment: demoState.ictRiskAssessment,
        thirdPartyMap: demoState.thirdPartyMap,
        incidentReadiness: demoState.incidentReadiness,
        businessContinuity: demoState.businessContinuity,
        penetrationTest: demoState.penetrationTest,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, certificate: data, currentStep: 7 }));
      updateStep(7, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(7, { status: "error", error: error.message });
    },
  });

  const isAnyLoading =
    classifyMutation.isPending ||
    ictRiskMutation.isPending ||
    thirdPartyMutation.isPending ||
    incidentMutation.isPending ||
    bcpMutation.isPending ||
    pentestMutation.isPending ||
    certificateMutation.isPending;

  const startDemo = async () => {
    if (!selectedEntityType) {
      toast({
        title: "Select Entity Type",
        description: "Please select a financial entity type to begin",
        variant: "destructive",
      });
      return;
    }
    setDemoState({
      sessionId: null,
      entityType: null,
      entityClassification: null,
      ictRiskAssessment: null,
      thirdPartyMap: null,
      incidentReadiness: null,
      businessContinuity: null,
      penetrationTest: null,
      certificate: null,
      currentStep: 1,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
    });
    updateStep(1, { status: "in_progress" });
    classifyMutation.mutate(selectedEntityType);
  };

  const runNextStep = () => {
    const nextStep = demoState.currentStep + 1;
    if (nextStep > 7) return;

    updateStep(nextStep, { status: "in_progress" });

    switch (nextStep) {
      case 2:
        ictRiskMutation.mutate();
        break;
      case 3:
        thirdPartyMutation.mutate();
        break;
      case 4:
        incidentMutation.mutate();
        break;
      case 5:
        bcpMutation.mutate();
        break;
      case 6:
        pentestMutation.mutate();
        break;
      case 7:
        certificateMutation.mutate();
        break;
    }
  };

  const progressValue = (demoState.steps.filter((s) => s.status === "completed").length / 7) * 100;
  const isComplete = demoState.currentStep === 7 && demoState.steps[6]?.status === "completed";

  const getStepIcon = (step: number) => {
    switch (step) {
      case 1:
        return <Building2 className="h-4 w-4" />;
      case 2:
        return <ShieldCheck className="h-4 w-4" />;
      case 3:
        return <Network className="h-4 w-4" />;
      case 4:
        return <AlertTriangle className="h-4 w-4" />;
      case 5:
        return <ServerCrash className="h-4 w-4" />;
      case 6:
        return <Target className="h-4 w-4" />;
      case 7:
        return <Award className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getEntityTypeLabel = (type: string) => {
    switch (type) {
      case "CREDIT_INSTITUTION":
        return "Credit Institution";
      case "INVESTMENT_FIRM":
        return "Investment Firm";
      case "CASP":
        return "Crypto-Asset Service Provider";
      case "PAYMENT_INSTITUTION":
        return "Payment Institution";
      case "INSURANCE":
        return "Insurance Undertaking";
      default:
        return type;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      {" "}
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-background/95 backdrop-blur-sm border-zinc-800">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle className="flex items-center gap-2 text-xl">
            {" "}
            <Shield className="h-5 w-5 text-emerald-400" /> DORA Operational Resilience Assessment
          </DialogTitle>{" "}
          <DialogDescription>
            {" "}
            Assess your organization's ICT operational resilience under DORA (Digital Operational
            Resilience Act)
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <div className="space-y-2">
          {" "}
          <div className="flex items-center justify-between text-sm">
            {" "}
            <span className="text-muted-foreground">Progress</span>{" "}
            <span className="font-mono text-emerald-400">{Math.round(progressValue)}%</span>{" "}
          </div>{" "}
          <Progress value={progressValue} className="h-2" data-testid="progress-demo" />{" "}
        </div>{" "}
        <div className="flex items-center justify-between gap-1 py-2 overflow-x-auto">
          {" "}
          {demoState.steps.map((step, i) => (
            <div key={step.step} className="flex items-center">
              {" "}
              <div className="flex flex-col items-center gap-1 min-w-[50px]">
                {" "}
                <StepIndicator
                  step={step.step}
                  currentStep={demoState.currentStep}
                  status={step.status}
                />{" "}
                <span className="text-xs text-muted-foreground text-center whitespace-nowrap">
                  {step.name}
                </span>{" "}
              </div>{" "}
              {i < 6 && (
                <ArrowRight
                  className={`h-3 w-3 mx-0.5 ${step.status === "completed" ? "text-emerald-400" : "text-zinc-700"}`}
                />
              )}
            </div>
          ))}
        </div>{" "}
        <div className="space-y-4">
          {" "}
          {demoState.currentStep === 0 ? (
            <Card className="border-dashed border-2 border-zinc-700 bg-zinc-900/50">
              {" "}
              <CardContent className="flex flex-col items-center justify-center py-12 gap-6">
                {" "}
                <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
                  {" "}
                  <Shield className="h-8 w-8 text-emerald-400" />{" "}
                </div>{" "}
                <div className="text-center">
                  {" "}
                  <h3 className="font-semibold text-lg">DORA Resilience Assessment</h3>{" "}
                  <p className="text-muted-foreground text-sm mt-1">
                    Select your financial entity type to begin the
                  </p>{" "}
                </div>{" "}
                <div className="w-full max-w-xs space-y-4">
                  {" "}
                  <Select value={selectedEntityType} onValueChange={setSelectedEntityType}>
                    {" "}
                    <SelectTrigger data-testid="select-entity-type">
                      {" "}
                      <SelectValue placeholder="Select entity type..." />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="CREDIT_INSTITUTION">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Building2 className="h-4 w-4" /> Credit Institution (Bank)
                        </div>{" "}
                      </SelectItem>{" "}
                      <SelectItem value="INVESTMENT_FIRM">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Activity className="h-4 w-4" /> Investment Firm
                        </div>{" "}
                      </SelectItem>{" "}
                      <SelectItem value="CASP">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Shield className="h-4 w-4" /> Crypto-Asset Service Provider
                        </div>{" "}
                      </SelectItem>{" "}
                      <SelectItem value="PAYMENT_INSTITUTION">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Clock className="h-4 w-4" /> Payment Institution
                        </div>{" "}
                      </SelectItem>{" "}
                      <SelectItem value="INSURANCE">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <ShieldCheck className="h-4 w-4" /> Insurance Undertaking
                        </div>{" "}
                      </SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                  <Button
                    onClick={startDemo}
                    size="lg"
                    className="w-full gap-2"
                    disabled={!selectedEntityType}
                    data-testid="button-start-demo"
                  >
                    {" "}
                    <Zap className="h-4 w-4" /> Start Assessment
                  </Button>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          ) : (
            <div className="space-y-4">
              {" "}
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
                        ? "border-red-500/50 bg-red-950/10"
                        : step.status === "completed"
                          ? "border-emerald-500/30 bg-emerald-950/10"
                          : step.status === "in_progress"
                            ? "border-primary/50 bg-primary/5"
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
                        {step.status === "error" && (
                          <Badge
                            variant="outline"
                            className="bg-red-500/10 text-red-400 border-red-500/30"
                          >
                            {" "}
                            Failed
                          </Badge>
                        )}
                      </div>{" "}
                    </CardHeader>{" "}
                    {step.data && (
                      <CardContent className="pt-0">
                        {" "}
                        <CodeBlock
                          data={step.data}
                          title={`step_${step.step}_${step.name.toLowerCase().replace(/\s+/g, "_")}.json`}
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
                          {" "}
                          <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                        </>
                      ) : (
                        <>
                          {" "}
                          <ArrowRight className="h-4 w-4" /> Execute Step{" "}
                          {demoState.currentStep + 1}
                        </>
                      )}
                    </Button>{" "}
                  </div>
                )}
              {isComplete && demoState.certificate && (
                <Card
                  className="border-2 border-emerald-500/50 bg-gradient-to-br from-emerald-950/30 to-zinc-900"
                  data-testid="card-certificate"
                >
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="h-12 w-12 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        {" "}
                        <Award className="h-6 w-6 text-emerald-400" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <CardTitle className="text-emerald-400">
                          DORA Resilience Certificate
                        </CardTitle>{" "}
                        <CardDescription>
                          {" "}
                          Certificate #{demoState.certificate.certificateNumber}
                        </CardDescription>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="grid md:grid-cols-2 gap-4">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        <h4 className="text-sm font-medium text-muted-foreground">
                          Entity Information
                        </h4>{" "}
                        <div className="p-3 bg-zinc-900 rounded-md space-y-1">
                          {" "}
                          <p className="text-sm">
                            Type:{" "}
                            <span className="font-mono text-emerald-400">
                              {getEntityTypeLabel(demoState.entityType || "")}
                            </span>
                          </p>{" "}
                          <p className="text-sm">
                            Resilience Score:{" "}
                            <span className="font-mono text-emerald-400">
                              {demoState.certificate.resilienceScore}%
                            </span>
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <h4 className="text-sm font-medium text-muted-foreground">
                          Compliance Status
                        </h4>{" "}
                        <div className="p-3 bg-zinc-900 rounded-md space-y-1">
                          {" "}
                          <p className="text-sm">
                            Status:{" "}
                            <span
                              className={
                                demoState.certificate.status === "COMPLIANT"
                                  ? "text-emerald-400"
                                  : "text-amber-400"
                              }
                            >
                              {demoState.certificate.status}
                            </span>
                          </p>{" "}
                          <p className="text-sm">
                            Gaps:{" "}
                            <span className="text-amber-400">
                              {demoState.certificate.remediationCount}
                            </span>
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <h4 className="text-sm font-medium text-muted-foreground">
                        Assessment Summary
                      </h4>{" "}
                      <div className="grid grid-cols-2 gap-2">
                        {" "}
                        <div className="flex items-center gap-2 p-2 bg-zinc-900 rounded-md">
                          {" "}
                          <ShieldCheck className="h-4 w-4 text-emerald-400" />{" "}
                          <span className="text-sm">
                            ICT Risk: {demoState.certificate.assessmentSummary?.ictRisk}
                          </span>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2 p-2 bg-zinc-900 rounded-md">
                          {" "}
                          <Network className="h-4 w-4 text-emerald-400" />{" "}
                          <span className="text-sm">
                            Third-Party: {demoState.certificate.assessmentSummary?.thirdParty}
                          </span>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2 p-2 bg-zinc-900 rounded-md">
                          {" "}
                          <AlertTriangle className="h-4 w-4 text-emerald-400" />{" "}
                          <span className="text-sm">
                            Incident: {demoState.certificate.assessmentSummary?.incident}
                          </span>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2 p-2 bg-zinc-900 rounded-md">
                          {" "}
                          <ServerCrash className="h-4 w-4 text-emerald-400" />{" "}
                          <span className="text-sm">
                            BCP: {demoState.certificate.assessmentSummary?.bcp}
                          </span>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    {demoState.certificate.remediationPriorities &&
                      demoState.certificate.remediationPriorities.length > 0 && (
                        <div className="space-y-2">
                          {" "}
                          <h4 className="text-sm font-medium text-muted-foreground">
                            Remediation Priorities
                          </h4>{" "}
                          <ul className="space-y-1">
                            {" "}
                            {demoState.certificate.remediationPriorities.map(
                              (item: string, idx: number) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2 text-sm text-amber-400"
                                >
                                  {" "}
                                  <span className="text-amber-500">-</span> {item}
                                </li>
                              ),
                            )}
                          </ul>{" "}
                        </div>
                      )}
                    <div className="pt-4 flex flex-wrap gap-2 justify-center">
                      {" "}
                      <Button
                        variant="outline"
                        onClick={startDemo}
                        className="gap-2"
                        data-testid="button-restart-demo"
                      >
                        {" "}
                        <RefreshCw className="h-4 w-4" /> Run Demo Again
                      </Button>{" "}
                      <Button variant="ghost" onClick={onClose} data-testid="button-close-demo">
                        {" "}
                        Close Demo
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              )}
            </div>
          )}
        </div>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

export default function DoraResilienceDemo() {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <SampleDataBanner
        message="This demo uses sample data for illustration. No real data is created or stored."
        className="mx-6 mt-4"
        data-testid="banner-sample-demo"
      />{" "}
      <div className="container mx-auto py-8 px-4 space-y-8">
        {" "}
        <div className="flex items-center justify-between gap-4 mb-6">
          {" "}
          <div className="flex items-center gap-4">
            {" "}
            <Button
              variant="ghost"
              size="icon"
              aria-label="Back to demos"
              data-testid="button-back-to-demos"
              asChild
            >
              <Link href="/demos">
                {" "}
                <ArrowLeft className="h-5 w-5" />{" "}
              </Link>
            </Button>{" "}
            <div>
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <Shield className="h-8 w-8 text-emerald-400" />{" "}
                <h1 className="text-2xl font-bold">DORA Operational Resilience</h1>{" "}
              </div>{" "}
              <p className="text-muted-foreground max-w-2xl">
                The Digital Operational Resilience Act (DORA)
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="flex items-center gap-3">
            {" "}
            <Badge variant="outline" className="text-sm">
              {" "}
              <Shield className="h-3 w-3 mr-1" /> Demo Mode
            </Badge>{" "}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDemoOpen(false)}
              data-testid="button-reset"
            >
              {" "}
              <RefreshCw className="h-4 w-4 mr-2" /> Reset Demo
            </Button>{" "}
            <Button data-testid="button-schedule-demo" asChild>
              <Link href="/request-demo">
                {" "}
                <Calendar className="h-4 w-4 mr-2" /> Schedule Demo
              </Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {" "}
          <Card className="hover-elevate">
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <ShieldCheck className="h-5 w-5 text-emerald-400" />{" "}
                <CardTitle className="text-lg">ICT Risk Management</CardTitle>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Assess your ICT risk management framework maturity
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="hover-elevate">
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <Network className="h-5 w-5 text-emerald-400" />{" "}
                <CardTitle className="text-lg">Third-Party Oversight</CardTitle>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Map critical ICT service providers, assess
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="hover-elevate">
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5 text-emerald-400" />{" "}
                <CardTitle className="text-lg">Incident Reporting</CardTitle>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Validate your incident classification
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="hover-elevate">
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <ServerCrash className="h-5 w-5 text-emerald-400" />{" "}
                <CardTitle className="text-lg">Business Continuity</CardTitle>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Simulate disaster recovery drills
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="hover-elevate">
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <Target className="h-5 w-5 text-emerald-400" />{" "}
                <CardTitle className="text-lg">Threat-Led Testing</CardTitle>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Generate TLPT (Threat-Led Penetration Testing) summaries
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="hover-elevate">
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <Award className="h-5 w-5 text-emerald-400" />{" "}
                <CardTitle className="text-lg">Resilience Attestation</CardTitle>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Receive a DORA operational resilience attestation
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <div className="flex justify-center pt-8">
          {" "}
          <Button
            size="lg"
            onClick={() => setDemoOpen(true)}
            className="gap-2"
            data-testid="button-open-demo"
          >
            {" "}
            <Play className="h-5 w-5" /> Launch DORA Assessment Demo
          </Button>{" "}
        </div>{" "}
        <DoraResilienceDemoDialog isOpen={demoOpen} onClose={() => setDemoOpen(false)} />{" "}
      </div>{" "}
    </div>
  );
}
