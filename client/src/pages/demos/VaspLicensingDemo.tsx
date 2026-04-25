import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Globe,
  CheckCircle,
  Shield,
  FileText,
  Calculator,
  ClipboardCheck,
  Award,
  Play,
  ArrowRight,
  Loader2,
  XCircle,
  Terminal,
  Zap,
  MapPin,
  Briefcase,
  Scale,
  Building2,
  AlertTriangle,
  DollarSign,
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
  selectedJurisdictions: string[];
  jurisdictionAnalysis: any | null;
  serviceMapping: any | null;
  amlAssessment: any | null;
  capitalRequirements: any | null;
  documentChecklist: any | null;
  readinessReport: any | null;
  currentStep: number;
  steps: DemoStep[];
}

const DEMO_STEPS: DemoStep[] = [
  {
    step: 1,
    name: "Select Jurisdictions",
    status: "pending",
    description: "Choose target jurisdictions for VASP licensing",
  },
  {
    step: 2,
    name: "Service Mapping",
    status: "pending",
    description: "Identify crypto services requiring licensing",
  },
  {
    step: 3,
    name: "AML/KYC Assessment",
    status: "pending",
    description: "Evaluate AML program against FATF standards",
  },
  {
    step: 4,
    name: "Capital & Insurance",
    status: "pending",
    description: "Calculate capital requirements per jurisdiction",
  },
  {
    step: 5,
    name: "Documentation Checklist",
    status: "pending",
    description: "Generate required documents per jurisdiction",
  },
  {
    step: 6,
    name: "Readiness Score",
    status: "pending",
    description: "Issue multi-jurisdiction readiness report",
  },
];

const JURISDICTIONS = [
  { id: "EU_MICA", name: "EU/MiCA", region: "Europe", flag: "EU" },
  { id: "SG_MAS", name: "Singapore/MAS", region: "Asia-Pacific", flag: "SG" },
  { id: "UAE_VARA", name: "UAE/VARA", region: "Middle East", flag: "AE" },
  { id: "UK_FCA", name: "UK/FCA", region: "Europe", flag: "GB" },
  { id: "HK_SFC", name: "Hong Kong/SFC", region: "Asia-Pacific", flag: "HK" },
  { id: "US_FINCEN", name: "US/FinCEN", region: "Americas", flag: "US" },
  { id: "JP_JFSA", name: "Japan/JFSA", region: "Asia-Pacific", flag: "JP" },
  { id: "CH_FINMA", name: "Switzerland/FINMA", region: "Europe", flag: "CH" },
  { id: "NG_SEC", name: "Nigeria/SEC", region: "Africa", flag: "NG" },
  { id: "KE_CBK", name: "Kenya/CBK-CMA", region: "Africa", flag: "KE" },
  { id: "ZA_FSCA", name: "South Africa/FSCA", region: "Africa", flag: "ZA" },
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

function VaspLicensingDemoDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [demoState, setDemoState] = useState<DemoState>({
    sessionId: null,
    selectedJurisdictions: [],
    jurisdictionAnalysis: null,
    serviceMapping: null,
    amlAssessment: null,
    capitalRequirements: null,
    documentChecklist: null,
    readinessReport: null,
    currentStep: 0,
    steps: DEMO_STEPS.map((s) => ({ ...s })),
  });

  const { toast } = useToast();

  const updateStep = (step: number, updates: Partial<DemoStep>) => {
    setDemoState((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => (s.step === step ? { ...s, ...updates } : s)),
    }));
  };

  const toggleJurisdiction = (jurisdictionId: string) => {
    setDemoState((prev) => ({
      ...prev,
      selectedJurisdictions: prev.selectedJurisdictions.includes(jurisdictionId)
        ? prev.selectedJurisdictions.filter((j) => j !== jurisdictionId)
        : [...prev.selectedJurisdictions, jurisdictionId],
    }));
  };

  const startMutation = useMutation({
    mutationFn: async (jurisdictions: string[]) => {
      const response = await apiRequest("POST", "/api/vasp-licensing-demo/start", {
        jurisdictions,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        sessionId: data.sessionId,
        jurisdictionAnalysis: data.jurisdictionAnalysis,
        currentStep: 1,
      }));
      updateStep(1, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(1, { status: "error", error: error.message });
      toast({
        title: "Demo Error",
        description: "Failed to start demo session",
        variant: "destructive",
      });
    },
  });

  const serviceMappingMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/vasp-licensing-demo/service-mapping", {
        sessionId: demoState.sessionId,
        jurisdictions: demoState.selectedJurisdictions,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, serviceMapping: data, currentStep: 2 }));
      updateStep(2, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(2, { status: "error", error: error.message });
    },
  });

  const amlAssessmentMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/vasp-licensing-demo/aml-assessment", {
        sessionId: demoState.sessionId,
        jurisdictions: demoState.selectedJurisdictions,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, amlAssessment: data, currentStep: 3 }));
      updateStep(3, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(3, { status: "error", error: error.message });
    },
  });

  const capitalRequirementsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/vasp-licensing-demo/capital-requirements", {
        sessionId: demoState.sessionId,
        jurisdictions: demoState.selectedJurisdictions,
        serviceMapping: demoState.serviceMapping,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, capitalRequirements: data, currentStep: 4 }));
      updateStep(4, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(4, { status: "error", error: error.message });
    },
  });

  const documentChecklistMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(
        "POST",
        "/api/vasp-licensing-demo/documentation-checklist",
        {
          sessionId: demoState.sessionId,
          jurisdictions: demoState.selectedJurisdictions,
          serviceMapping: demoState.serviceMapping,
        },
      );
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, documentChecklist: data, currentStep: 5 }));
      updateStep(5, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(5, { status: "error", error: error.message });
    },
  });

  const readinessReportMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/vasp-licensing-demo/readiness-score", {
        sessionId: demoState.sessionId,
        jurisdictions: demoState.selectedJurisdictions,
        jurisdictionAnalysis: demoState.jurisdictionAnalysis,
        serviceMapping: demoState.serviceMapping,
        amlAssessment: demoState.amlAssessment,
        capitalRequirements: demoState.capitalRequirements,
        documentChecklist: demoState.documentChecklist,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, readinessReport: data, currentStep: 6 }));
      updateStep(6, { status: "completed", data: data });
    },
    onError: (error: any) => {
      updateStep(6, { status: "error", error: error.message });
    },
  });

  const isAnyLoading =
    startMutation.isPending ||
    serviceMappingMutation.isPending ||
    amlAssessmentMutation.isPending ||
    capitalRequirementsMutation.isPending ||
    documentChecklistMutation.isPending ||
    readinessReportMutation.isPending;

  const startDemo = async () => {
    if (demoState.selectedJurisdictions.length === 0) {
      toast({
        title: "Select Jurisdictions",
        description: "Please select at least one jurisdiction",
        variant: "destructive",
      });
      return;
    }
    setDemoState((prev) => ({
      ...prev,
      sessionId: null,
      jurisdictionAnalysis: null,
      serviceMapping: null,
      amlAssessment: null,
      capitalRequirements: null,
      documentChecklist: null,
      readinessReport: null,
      currentStep: 1,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
    }));
    updateStep(1, { status: "in_progress" });
    startMutation.mutate(demoState.selectedJurisdictions);
  };

  const runNextStep = () => {
    const nextStep = demoState.currentStep + 1;
    if (nextStep > 6) return;

    updateStep(nextStep, { status: "in_progress" });

    switch (nextStep) {
      case 2:
        serviceMappingMutation.mutate();
        break;
      case 3:
        amlAssessmentMutation.mutate();
        break;
      case 4:
        capitalRequirementsMutation.mutate();
        break;
      case 5:
        documentChecklistMutation.mutate();
        break;
      case 6:
        readinessReportMutation.mutate();
        break;
    }
  };

  const progressValue = (demoState.steps.filter((s) => s.status === "completed").length / 6) * 100;
  const isComplete = demoState.currentStep === 6 && demoState.steps[5]?.status === "completed";

  const getStepIcon = (step: number) => {
    switch (step) {
      case 1:
        return <Globe className="h-4 w-4" />;
      case 2:
        return <Briefcase className="h-4 w-4" />;
      case 3:
        return <Shield className="h-4 w-4" />;
      case 4:
        return <Calculator className="h-4 w-4" />;
      case 5:
        return <ClipboardCheck className="h-4 w-4" />;
      case 6:
        return <Award className="h-4 w-4" />;
      default:
        return null;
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
            <Scale className="h-5 w-5 text-emerald-400" /> VASP Licensing Readiness Wizard
          </DialogTitle>{" "}
          <DialogDescription>
            {" "}
            Assess your readiness for Virtual Asset Service Provider licensing across multiple
            jurisdictions
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <SampleDataBanner
          message="This demo uses sample data for illustration. No real data is created or stored."
          className="mt-2"
          data-testid="banner-sample-demo"
        />{" "}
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
              <div className="flex flex-col items-center gap-1 min-w-[60px]">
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
              {i < 5 && (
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
              <CardContent className="py-8 space-y-6">
                {" "}
                <div className="flex flex-col items-center gap-4">
                  {" "}
                  <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    {" "}
                    <Globe className="h-8 w-8 text-emerald-400" />{" "}
                  </div>{" "}
                  <div className="text-center">
                    {" "}
                    <h3 className="font-semibold text-lg">Select Target Jurisdictions</h3>{" "}
                    <p className="text-muted-foreground text-sm mt-1">
                      Choose one or more jurisdictions for
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {" "}
                  {JURISDICTIONS.map((jurisdiction) => (
                    <div
                      key={jurisdiction.id}
                      className={`flex items-center gap-3 p-3 rounded-md border cursor-pointer transition-all ${
                        demoState.selectedJurisdictions.includes(jurisdiction.id)
                          ? "border-emerald-500/50 bg-emerald-500/10"
                          : "border-zinc-700 bg-zinc-800/50 hover-elevate"
                      }`}
                      onClick={() => toggleJurisdiction(jurisdiction.id)}
                      data-testid={`jurisdiction-${jurisdiction.id}`}
                    >
                      {" "}
                      <Checkbox
                        checked={demoState.selectedJurisdictions.includes(jurisdiction.id)}
                        onCheckedChange={() => toggleJurisdiction(jurisdiction.id)}
                      />{" "}
                      <div className="flex flex-col">
                        {" "}
                        <span className="text-sm font-medium">{jurisdiction.name}</span>{" "}
                        <span className="text-xs text-muted-foreground">
                          {jurisdiction.region}
                        </span>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>{" "}
                {demoState.selectedJurisdictions.length > 0 && (
                  <div className="flex flex-wrap gap-2 justify-center">
                    {" "}
                    {demoState.selectedJurisdictions.map((jId) => {
                      const j = JURISDICTIONS.find((x) => x.id === jId);
                      return j ? (
                        <Badge
                          key={jId}
                          variant="outline"
                          className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                        >
                          {" "}
                          <MapPin className="h-3 w-3 mr-1" /> {j.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}
                <div className="flex justify-center">
                  {" "}
                  <Button
                    onClick={startDemo}
                    size="lg"
                    className="gap-2"
                    disabled={demoState.selectedJurisdictions.length === 0}
                    data-testid="button-start-demo"
                  >
                    {" "}
                    <Zap className="h-4 w-4" /> Start Assessment (
                    {demoState.selectedJurisdictions.length} jurisdiction
                    {demoState.selectedJurisdictions.length !== 1 ? "s" : ""})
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
              {isComplete && demoState.readinessReport && (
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
                          VASP Licensing Readiness Report
                        </CardTitle>{" "}
                        <CardDescription>
                          {" "}
                          Report #{demoState.readinessReport.reportId}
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
                          Overall Readiness
                        </h4>{" "}
                        <div className="p-3 bg-zinc-900 rounded-md space-y-2">
                          {" "}
                          <div className="flex items-center justify-between">
                            {" "}
                            <span className="text-sm">Score:</span>{" "}
                            <span className="font-mono text-emerald-400 text-lg">
                              {demoState.readinessReport.overallScore}%
                            </span>{" "}
                          </div>{" "}
                          <Progress
                            value={demoState.readinessReport.overallScore}
                            className="h-2"
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <h4 className="text-sm font-medium text-muted-foreground">
                          Assessment Summary
                        </h4>{" "}
                        <div className="p-3 bg-zinc-900 rounded-md space-y-1">
                          {" "}
                          <p className="text-sm">
                            Jurisdictions:{" "}
                            <span className="text-emerald-400">
                              {demoState.selectedJurisdictions.length}
                            </span>
                          </p>{" "}
                          <p className="text-sm">
                            Priority Items:{" "}
                            <span className="text-amber-400">
                              {demoState.readinessReport.priorityItems}
                            </span>
                          </p>{" "}
                          <p className="text-sm">
                            Est. Timeline:{" "}
                            <span className="text-muted-foreground">
                              {demoState.readinessReport.estimatedTimeline}
                            </span>
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    {demoState.readinessReport.jurisdictionScores && (
                      <div className="space-y-2">
                        {" "}
                        <h4 className="text-sm font-medium text-muted-foreground">
                          Jurisdiction Breakdown
                        </h4>{" "}
                        <div className="grid gap-2">
                          {" "}
                          {demoState.readinessReport.jurisdictionScores.map((js: any) => (
                            <div
                              key={js.jurisdiction}
                              className="flex items-center justify-between p-2 bg-zinc-900 rounded-md"
                            >
                              {" "}
                              <span className="text-sm">
                                {JURISDICTIONS.find((j) => j.id === js.jurisdiction)?.name ||
                                  js.jurisdiction}
                              </span>{" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <Progress value={js.score} className="h-2 w-20" />{" "}
                                <span
                                  className={`text-sm font-mono ${js.score >= 70 ? "text-emerald-400" : js.score >= 50 ? "text-amber-400" : "text-red-400"}`}
                                >
                                  {" "}
                                  {js.score}%
                                </span>{" "}
                              </div>{" "}
                            </div>
                          ))}
                        </div>{" "}
                      </div>
                    )}
                    <div className="pt-4 flex flex-wrap gap-2 justify-center">
                      {" "}
                      <Button
                        variant="outline"
                        onClick={() => {
                          setDemoState({
                            sessionId: null,
                            selectedJurisdictions: [],
                            jurisdictionAnalysis: null,
                            serviceMapping: null,
                            amlAssessment: null,
                            capitalRequirements: null,
                            documentChecklist: null,
                            readinessReport: null,
                            currentStep: 0,
                            steps: DEMO_STEPS.map((s) => ({ ...s })),
                          });
                        }}
                        className="gap-2"
                        data-testid="button-restart-demo"
                      >
                        {" "}
                        <Play className="h-4 w-4" /> Run Demo Again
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

export default function VaspLicensingDemo() {
  const [showDemo, setShowDemo] = useState(false);

  return (
    <div className="space-y-6">
      {" "}
      <div
        className="flex items-center justify-between gap-4 flex-wrap"
        data-testid="header-vasp-licensing"
      >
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
            <h1
              className="text-2xl font-semibold flex items-center gap-2"
              data-testid="title-vasp-licensing"
            >
              {" "}
              <Scale className="h-8 w-8 text-primary" /> VASP Licensing Readiness Wizard
            </h1>{" "}
            <p className="text-muted-foreground mt-1" data-testid="description-vasp-licensing">
              Interactive demo showing how Halogate helps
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
            onClick={() => setShowDemo(false)}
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
      <div className="grid md:grid-cols-3 gap-4">
        {" "}
        <Card data-testid="stat-jurisdictions">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Supported Jurisdictions</p>{" "}
                <p className="text-3xl font-bold">8+</p>{" "}
              </div>{" "}
              <Globe className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-requirements">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Tracked Requirements</p>{" "}
                <p className="text-3xl font-bold">150+</p>{" "}
              </div>{" "}
              <ClipboardCheck className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-documents">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Document Templates</p>{" "}
                <p className="text-3xl font-bold">45+</p>{" "}
              </div>{" "}
              <FileText className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Building2 className="h-5 w-5" /> Multi-Jurisdiction VASP Licensing
          </CardTitle>{" "}
          <CardDescription>Halogate provides support</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="grid md:grid-cols-2 gap-4">
            {" "}
            <div className="space-y-3">
              {" "}
              <h4 className="font-medium flex items-center gap-2">
                {" "}
                <Shield className="h-4 w-4 text-emerald-400" /> Key Features
              </h4>{" "}
              <ul className="space-y-2 text-sm text-muted-foreground">
                {" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />{" "}
                  Multi-jurisdiction gap analysis and requirements mapping
                </li>{" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" /> FATF-aligned
                  AML/KYC program assessment
                </li>{" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" /> Capital
                  adequacy and insurance calculations
                </li>{" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" /> Complete
                  documentation checklist generation
                </li>{" "}
              </ul>{" "}
            </div>{" "}
            <div className="space-y-3">
              {" "}
              <h4 className="font-medium flex items-center gap-2">
                {" "}
                <Globe className="h-4 w-4 text-emerald-400" /> Supported Frameworks
              </h4>{" "}
              <div className="flex flex-wrap gap-2">
                {" "}
                <Badge variant="outline">EU/MiCA</Badge>{" "}
                <Badge variant="outline">Singapore/MAS</Badge>{" "}
                <Badge variant="outline">UAE/VARA</Badge> <Badge variant="outline">UK/FCA</Badge>{" "}
                <Badge variant="outline">Hong Kong/SFC</Badge>{" "}
                <Badge variant="outline">US/FinCEN</Badge>{" "}
                <Badge variant="outline">Japan/JFSA</Badge>{" "}
                <Badge variant="outline">Switzerland/FINMA</Badge>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <div className="pt-4 flex justify-center">
            {" "}
            <Button
              size="lg"
              className="gap-2"
              onClick={() => setShowDemo(true)}
              data-testid="button-launch-demo"
            >
              {" "}
              <Zap className="h-4 w-4" /> Launch Interactive Demo
            </Button>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <AlertTriangle className="h-5 w-5 text-amber-400" /> Licensing Timeline Estimates
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid md:grid-cols-4 gap-4">
            {" "}
            {[
              { jurisdiction: "EU/MiCA", timeline: "6-12 months", complexity: "High" },
              { jurisdiction: "Singapore/MAS", timeline: "4-6 months", complexity: "Medium" },
              { jurisdiction: "UAE/VARA", timeline: "3-6 months", complexity: "Medium" },
              { jurisdiction: "UK/FCA", timeline: "6-9 months", complexity: "High" },
            ].map((item) => (
              <div key={item.jurisdiction} className="p-4 bg-muted/50 rounded-md space-y-2">
                {" "}
                <h4 className="font-medium text-sm">{item.jurisdiction}</h4>{" "}
                <p className="text-lg font-mono">{item.timeline}</p>{" "}
                <Badge
                  variant="outline"
                  className={item.complexity === "High" ? "text-amber-400 border-amber-400/30" : ""}
                >
                  {" "}
                  {item.complexity} Complexity
                </Badge>{" "}
              </div>
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <VaspLicensingDemoDialog isOpen={showDemo} onClose={() => setShowDemo(false)} />{" "}
    </div>
  );
}
