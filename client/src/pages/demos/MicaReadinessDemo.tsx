/**
 * MiCA Readiness Assessment Demo (Client-Side Simulation)
 *
 * This is an interactive demo/simulation that runs entirely in the browser.
 * All assessment scores, readiness checks, and gap analysis data are local
 * and will be lost on page refresh. In production, MiCA readiness results
 * would be persisted to the assessments table and linked to the
 * organization's regulatory compliance program.
 */
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { useMutation, useQuery } from "@tanstack/react-query";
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
import { apiRequest, getCsrfToken, fetchWithCsrf } from "@/lib/queryClient";
import {
  Building2,
  CheckCircle,
  Shield,
  FileText,
  Calculator,
  Lock,
  Package,
  Award,
  Play,
  ArrowRight,
  Loader2,
  XCircle,
  Terminal,
  Zap,
  Scale,
  Users,
  Coins,
  ClipboardCheck,
  FileCheck,
  AlertTriangle,
  RefreshCw,
  Download,
  FileJson,
  Clock,
  Hash,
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
  entityName: string | null;
  eligibility: any | null;
  gapAnalysis: any | null;
  documents: any | null;
  capitalCheck: any | null;
  custodyAssessment: any | null;
  submissionPackage: any | null;
  certificate: any | null;
  currentStep: number;
  steps: DemoStep[];
  readinessScore: number | null;
  createdAt: string | null;
  updatedAt: string | null;
  evidenceHash: string | null;
  merkleRoot: string | null;
}

const DEMO_STEPS: DemoStep[] = [
  {
    step: 1,
    name: "Select Entity Type",
    status: "pending",
    description: "Choose CASP, EMI, or ART issuer type",
  },
  {
    step: 2,
    name: "Eligibility Assessment",
    status: "pending",
    description: "Fit & proper person checks, capital requirements",
  },
  {
    step: 3,
    name: "Gap Analysis",
    status: "pending",
    description: "Identify missing policies/controls",
  },
  {
    step: 4,
    name: "Generate Documents",
    status: "pending",
    description: "Create whitepaper, governance docs",
  },
  {
    step: 5,
    name: "Capital Adequacy",
    status: "pending",
    description: "Calculate prudential requirements",
  },
  {
    step: 6,
    name: "Custody Controls",
    status: "pending",
    description: "Evaluate segregation, insurance policies",
  },
  {
    step: 7,
    name: "Submission Package",
    status: "pending",
    description: "Generate regulator-ready application",
  },
  {
    step: 8,
    name: "Compliance Certificate",
    status: "pending",
    description: "Issue MiCA readiness attestation",
  },
];

const STORAGE_KEY = "mica_demo_session_id";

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

function SessionInfo({
  sessionId,
  createdAt,
  updatedAt,
  evidenceHash,
  merkleRoot,
}: {
  sessionId: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  evidenceHash: string | null;
  merkleRoot: string | null;
}) {
  if (!sessionId) return null;

  const formatDate = (date: string | null) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString();
  };

  return (
    <div className="p-3 bg-zinc-900/50 rounded-md border border-zinc-800 space-y-2">
      {" "}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {" "}
        <Hash className="h-3 w-3" /> <span>Session ID:</span>{" "}
        <code className="font-mono text-emerald-400">{sessionId}</code>{" "}
      </div>{" "}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {" "}
        <Clock className="h-3 w-3" /> <span>Started:</span>{" "}
        <span className="text-foreground">{formatDate(createdAt)}</span>{" "}
      </div>{" "}
      {updatedAt && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {" "}
          <Clock className="h-3 w-3" /> <span>Updated:</span>{" "}
          <span className="text-foreground">{formatDate(updatedAt)}</span>{" "}
        </div>
      )}
      {evidenceHash && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {" "}
          <Hash className="h-3 w-3" /> <span>Evidence Hash:</span>{" "}
          <code className="font-mono text-amber-400 truncate max-w-[200px]" title={evidenceHash}>
            {" "}
            {evidenceHash.substring(0, 16)}...
          </code>{" "}
        </div>
      )}
      {merkleRoot && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {" "}
          <Hash className="h-3 w-3" /> <span>Merkle Root:</span>{" "}
          <code className="font-mono text-blue-400 truncate max-w-[200px]" title={merkleRoot}>
            {" "}
            {merkleRoot.substring(0, 16)}...
          </code>{" "}
        </div>
      )}
    </div>
  );
}

function MicaReadinessDemoDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [demoState, setDemoState] = useState<DemoState>({
    sessionId: null,
    entityType: null,
    entityName: null,
    eligibility: null,
    gapAnalysis: null,
    documents: null,
    capitalCheck: null,
    custodyAssessment: null,
    submissionPackage: null,
    certificate: null,
    currentStep: 0,
    steps: DEMO_STEPS.map((s) => ({ ...s })),
    readinessScore: null,
    createdAt: null,
    updatedAt: null,
    evidenceHash: null,
    merkleRoot: null,
  });

  const [selectedEntityType, setSelectedEntityType] = useState<string>("");
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setDemoState({
      sessionId: null,
      entityType: null,
      entityName: null,
      eligibility: null,
      gapAnalysis: null,
      documents: null,
      capitalCheck: null,
      custodyAssessment: null,
      submissionPackage: null,
      certificate: null,
      currentStep: 0,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
      readinessScore: null,
      createdAt: null,
      updatedAt: null,
      evidenceHash: null,
      merkleRoot: null,
    });
    setSelectedEntityType("");
    setIsExporting(false);
    toast({
      title: "Demo Reset",
      description: "The demo has been reset to its initial state.",
    });
  };

  // Try to restore session from localStorage on mount
  useEffect(() => {
    const savedSessionId = localStorage.getItem(STORAGE_KEY);
    if (savedSessionId && isOpen) {
      restoreSession(savedSessionId);
    }
  }, [isOpen]);

  const restoreSession = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/demos/mica/session/${sessionId}`);
      if (response.ok) {
        const session = await response.json();
        restoreStateFromSession(session);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (error) {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const restoreStateFromSession = (session: any) => {
    const completedSteps = session.completedSteps || [];
    const steps = DEMO_STEPS.map((s) => ({
      ...s,
      status: completedSteps.includes(s.step) ? ("completed" as const) : ("pending" as const),
      data: getStepData(s.step, session),
    }));

    setDemoState({
      sessionId: session.sessionId,
      entityType: session.entityType,
      entityName: session.entityName,
      eligibility: session.eligibility,
      gapAnalysis: session.gapAnalysis,
      documents: session.documents,
      capitalCheck: session.capitalAdequacy,
      custodyAssessment: session.custodyControls,
      submissionPackage: session.submissionPackage,
      certificate: session.certificate,
      currentStep: session.currentStep || Math.max(...completedSteps, 0),
      steps,
      readinessScore: session.readinessScore,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      evidenceHash: session.evidenceHash,
      merkleRoot: session.merkleRoot,
    });
    setSelectedEntityType(session.entityType || "");
  };

  const getStepData = (step: number, session: any) => {
    switch (step) {
      case 1:
        return { entityType: session.entityType, entityName: session.entityName };
      case 2:
        return session.eligibility;
      case 3:
        return session.gapAnalysis;
      case 4:
        return session.documents;
      case 5:
        return session.capitalAdequacy;
      case 6:
        return session.custodyControls;
      case 7:
        return session.submissionPackage;
      case 8:
        return session.certificate;
      default:
        return null;
    }
  };

  const updateStep = (step: number, updates: Partial<DemoStep>) => {
    setDemoState((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => (s.step === step ? { ...s, ...updates } : s)),
    }));
  };

  // Create session mutation - uses new persistent API
  const startMutation = useMutation({
    mutationFn: async (entityType: string) => {
      const response = await apiRequest("POST", "/api/demos/mica/session", {
        entityType,
        entityName: `Demo Entity - ${entityType}`,
      });
      return response.json();
    },
    onSuccess: (data) => {
      localStorage.setItem(STORAGE_KEY, data.sessionId);
      setDemoState((prev) => ({
        ...prev,
        sessionId: data.sessionId,
        entityType: data.entityType,
        entityName: data.entityName,
        currentStep: 1,
        createdAt: data.createdAt,
        updatedAt: data.createdAt,
      }));
      updateStep(1, {
        status: "completed",
        data: { entityType: data.entityType, entityName: data.entityName },
      });
    },
    onError: (error: any) => {
      updateStep(1, { status: "error", error: error.message });
      toast({
        title: "Demo Error",
        description: error?.message || "Failed to start demo session",
        variant: "destructive",
      });
    },
  });

  // Generic step mutation - uses new persistent API
  const stepMutation = useMutation({
    mutationFn: async ({ stepId }: { stepId: number }) => {
      const response = await apiRequest("POST", `/api/demos/mica/step/${stepId}`, {
        sessionId: demoState.sessionId,
        entityType: demoState.entityType,
      });
      return response.json();
    },
    onSuccess: (data, variables) => {
      const { stepId } = variables;

      // Update the appropriate state field
      setDemoState((prev) => {
        const updates: Partial<DemoState> = {
          currentStep: stepId,
          readinessScore: data.readinessScore,
          updatedAt: data.updatedAt,
        };

        switch (stepId) {
          case 2:
            updates.eligibility = data.stepData;
            break;
          case 3:
            updates.gapAnalysis = data.stepData;
            break;
          case 4:
            updates.documents = data.stepData;
            break;
          case 5:
            updates.capitalCheck = data.stepData;
            break;
          case 6:
            updates.custodyAssessment = data.stepData;
            break;
          case 7:
            updates.submissionPackage = data.stepData;
            break;
          case 8:
            updates.certificate = data.stepData;
            break;
        }

        return { ...prev, ...updates };
      });

      updateStep(stepId, { status: "completed", data: data.stepData });

      // Fetch updated session to get hashes
      if (demoState.sessionId) {
        fetch(`/api/demos/mica/session/${demoState.sessionId}`)
          .then((res) => res.json())
          .then((session) => {
            setDemoState((prev) => ({
              ...prev,
              evidenceHash: session.evidenceHash,
              merkleRoot: session.merkleRoot,
            }));
          })
          .catch(() => {});
      }
    },
    onError: (error: any, variables) => {
      updateStep(variables.stepId, { status: "error", error: error.message });
      toast({
        title: "Step Error",
        description: error?.message || `Failed to complete step ${variables.stepId}`,
        variant: "destructive",
      });
    },
  });

  const isAnyLoading = startMutation.isPending || stepMutation.isPending;

  const startDemo = async () => {
    if (!selectedEntityType) {
      toast({
        title: "Select Entity Type",
        description: "Please select an entity type to begin",
        variant: "destructive",
      });
      return;
    }
    setDemoState({
      sessionId: null,
      entityType: null,
      entityName: null,
      eligibility: null,
      gapAnalysis: null,
      documents: null,
      capitalCheck: null,
      custodyAssessment: null,
      submissionPackage: null,
      certificate: null,
      currentStep: 1,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
      readinessScore: null,
      createdAt: null,
      updatedAt: null,
      evidenceHash: null,
      merkleRoot: null,
    });
    updateStep(1, { status: "in_progress" });
    startMutation.mutate(selectedEntityType);
  };

  const runNextStep = () => {
    const nextStep = demoState.currentStep + 1;
    if (nextStep > 8) return;

    updateStep(nextStep, { status: "in_progress" });
    stepMutation.mutate({ stepId: nextStep });
  };

  const exportPDF = async () => {
    if (!demoState.sessionId) return;

    setIsExporting(true);
    try {
      const csrfToken = await getCsrfToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (csrfToken) {
        headers["x-csrf-token"] = csrfToken;
      }

      const response = await fetchWithCsrf("/api/demos/mica/export", {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({ sessionId: demoState.sessionId, format: "pdf" }),
      });

      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mica-certificate-${demoState.sessionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({ title: "Export Complete", description: "PDF certificate downloaded successfully" });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to generate PDF",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const exportJSON = async () => {
    if (!demoState.sessionId) return;

    setIsExporting(true);
    try {
      const csrfToken = await getCsrfToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (csrfToken) {
        headers["x-csrf-token"] = csrfToken;
      }

      const response = await fetchWithCsrf("/api/demos/mica/export", {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({ sessionId: demoState.sessionId, format: "json" }),
      });

      if (!response.ok) throw new Error("Export failed");

      const data = await response.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mica-evidence-${demoState.sessionId}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export Complete",
        description: "JSON evidence package downloaded successfully",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to generate JSON export",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const progressValue = (demoState.steps.filter((s) => s.status === "completed").length / 8) * 100;
  const isComplete = demoState.currentStep === 8 && demoState.steps[7]?.status === "completed";

  const getStepIcon = (step: number) => {
    switch (step) {
      case 1:
        return <Building2 className="h-4 w-4" />;
      case 2:
        return <Users className="h-4 w-4" />;
      case 3:
        return <ClipboardCheck className="h-4 w-4" />;
      case 4:
        return <FileText className="h-4 w-4" />;
      case 5:
        return <Calculator className="h-4 w-4" />;
      case 6:
        return <Lock className="h-4 w-4" />;
      case 7:
        return <Package className="h-4 w-4" />;
      case 8:
        return <Award className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getEntityTypeLabel = (type: string) => {
    switch (type) {
      case "CASP":
        return "Crypto-Asset Service Provider";
      case "EMI":
        return "E-Money Institution";
      case "ART":
        return "Asset-Referenced Token Issuer";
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
            <Scale className="h-5 w-5 text-emerald-400" /> MiCA Authorization Readiness Demo
          </DialogTitle>{" "}
          <DialogDescription>
            {" "}
            Experience Halogate's complete MiCA CASP authorization preparation workflow with
            persistent state
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        {demoState.sessionId && (
          <SessionInfo
            sessionId={demoState.sessionId}
            createdAt={demoState.createdAt}
            updatedAt={demoState.updatedAt}
            evidenceHash={demoState.evidenceHash}
            merkleRoot={demoState.merkleRoot}
          />
        )}
        <div className="space-y-2">
          {" "}
          <div className="flex items-center justify-between text-sm">
            {" "}
            <span className="text-muted-foreground">Progress</span>{" "}
            <div className="flex items-center gap-2">
              {" "}
              {demoState.readinessScore !== null && (
                <Badge variant="outline" className="text-emerald-400">
                  {" "}
                  Score: {demoState.readinessScore}%
                </Badge>
              )}
              <span className="font-mono text-emerald-400">{Math.round(progressValue)}%</span>{" "}
            </div>{" "}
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
              {i < 7 && (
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
                  <Scale className="h-8 w-8 text-emerald-400" />{" "}
                </div>{" "}
                <div className="text-center">
                  {" "}
                  <h3 className="font-semibold text-lg">MiCA Authorization Readiness</h3>{" "}
                  <p className="text-muted-foreground text-sm mt-1">
                    Select your entity type to begin the authorization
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
                      <SelectItem value="CASP">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Coins className="h-4 w-4" /> CASP - Crypto-Asset Service Provider
                        </div>{" "}
                      </SelectItem>{" "}
                      <SelectItem value="EMI">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Building2 className="h-4 w-4" /> EMI - E-Money Institution
                        </div>{" "}
                      </SelectItem>{" "}
                      <SelectItem value="ART">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <FileCheck className="h-4 w-4" /> ART - Asset-Referenced Token Issuer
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
                          MiCA Readiness Certificate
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
                            Readiness Score:{" "}
                            <span className="font-mono text-emerald-400">
                              {demoState.readinessScore || demoState.certificate.readinessScore}%
                            </span>
                          </p>{" "}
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
                            Status:{" "}
                            <span
                              className={
                                demoState.certificate.status === "READY"
                                  ? "text-emerald-400"
                                  : "text-amber-400"
                              }
                            >
                              {demoState.certificate.status}
                            </span>
                          </p>{" "}
                          <p className="text-sm">
                            Open Gaps:{" "}
                            <span className="text-amber-400">{demoState.certificate.openGaps}</span>
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    {demoState.evidenceHash && (
                      <div className="p-3 bg-zinc-900 rounded-md space-y-2">
                        {" "}
                        <h4 className="text-sm font-medium text-muted-foreground">
                          Cryptographic Verification
                        </h4>{" "}
                        <div className="space-y-1">
                          {" "}
                          <p className="text-xs font-mono text-amber-400 break-all">
                            {" "}
                            Evidence Hash: {demoState.evidenceHash}
                          </p>{" "}
                          {demoState.merkleRoot && (
                            <p className="text-xs font-mono text-blue-400 break-all">
                              {" "}
                              Merkle Root: {demoState.merkleRoot}
                            </p>
                          )}
                        </div>{" "}
                      </div>
                    )}
                    {demoState.certificate.recommendations &&
                      demoState.certificate.recommendations.length > 0 && (
                        <div className="space-y-2">
                          {" "}
                          <h4 className="text-sm font-medium text-muted-foreground">
                            Recommendations
                          </h4>{" "}
                          <div className="space-y-2">
                            {" "}
                            {demoState.certificate.recommendations.map(
                              (rec: string, idx: number) => (
                                <div
                                  key={idx}
                                  className="flex items-start gap-2 p-2 bg-zinc-900 rounded-md"
                                >
                                  {" "}
                                  <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 flex-shrink-0" />{" "}
                                  <span className="text-sm">{rec}</span>{" "}
                                </div>
                              ),
                            )}
                          </div>{" "}
                        </div>
                      )}
                    <div className="pt-4 flex flex-wrap gap-2 justify-center">
                      {" "}
                      <Button
                        variant="default"
                        onClick={exportPDF}
                        disabled={isExporting}
                        className="gap-2"
                        data-testid="button-export-pdf"
                      >
                        {" "}
                        {isExporting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                        Export PDF Certificate
                      </Button>{" "}
                      <Button
                        variant="outline"
                        onClick={exportJSON}
                        disabled={isExporting}
                        className="gap-2"
                        data-testid="button-export-json"
                      >
                        {" "}
                        {isExporting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <FileJson className="h-4 w-4" />
                        )}
                        Export Evidence Package
                      </Button>{" "}
                    </div>{" "}
                    <div className="pt-2 flex flex-wrap gap-2 justify-center">
                      {" "}
                      <Button
                        variant="outline"
                        onClick={() => {
                          localStorage.removeItem(STORAGE_KEY);
                          setSelectedEntityType("");
                          setDemoState({
                            sessionId: null,
                            entityType: null,
                            entityName: null,
                            eligibility: null,
                            gapAnalysis: null,
                            documents: null,
                            capitalCheck: null,
                            custodyAssessment: null,
                            submissionPackage: null,
                            certificate: null,
                            currentStep: 0,
                            steps: DEMO_STEPS.map((s) => ({ ...s })),
                            readinessScore: null,
                            createdAt: null,
                            updatedAt: null,
                            evidenceHash: null,
                            merkleRoot: null,
                          });
                        }}
                        className="gap-2"
                        data-testid="button-restart-demo"
                      >
                        {" "}
                        <RefreshCw className="h-4 w-4" /> Start New Assessment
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

export default function MicaReadinessDemo() {
  const [showDemo, setShowDemo] = useState(false);

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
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
                <h1 className="text-2xl font-bold" data-testid="text-page-title">
                  MiCA Authorization Readiness
                </h1>{" "}
                <p className="text-muted-foreground">Demonstrate compliance preparation</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Badge variant="outline" className="text-sm">
                {" "}
                <Scale className="h-3 w-3 mr-1" /> Demo Mode
              </Badge>{" "}
              <Button variant="outline" size="sm" onClick={handleReset} data-testid="button-reset">
                {" "}
                <RefreshCw className="h-4 w-4 mr-2" /> Reset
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
      <div className="container mx-auto px-6 py-8">
        {" "}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <div className="p-2 rounded-md bg-primary/10">
                  {" "}
                  <Coins className="h-5 w-5 text-primary" />{" "}
                </div>{" "}
                <CardTitle className="text-lg">CASP Authorization</CardTitle>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Crypto-Asset Service Provider authorization for exchanges,
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <div className="p-2 rounded-md bg-primary/10">
                  {" "}
                  <Building2 className="h-5 w-5 text-primary" />{" "}
                </div>{" "}
                <CardTitle className="text-lg">EMI Compliance</CardTitle>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                E-Money Institution requirements for stablecoin issuers
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <div className="p-2 rounded-md bg-primary/10">
                  {" "}
                  <FileCheck className="h-5 w-5 text-primary" />{" "}
                </div>{" "}
                <CardTitle className="text-lg">ART Issuer</CardTitle>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Asset-Referenced Token requirements including reserve management
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <Card className="mb-8">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Shield className="h-5 w-5 text-emerald-400" /> MiCA Readiness Assessment Demo
            </CardTitle>{" "}
            <CardDescription>
              Experience Halogate's MiCA authorization preparation workflow
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="grid md:grid-cols-4 gap-4 mb-6">
              {" "}
              <div className="p-4 bg-muted/50 rounded-md">
                {" "}
                <div className="flex items-center gap-2 mb-2">
                  {" "}
                  <Users className="h-4 w-4 text-primary" />{" "}
                  <span className="font-medium text-sm">Fit & Proper</span>{" "}
                </div>{" "}
                <p className="text-xs text-muted-foreground">
                  Director and shareholder eligibility checks
                </p>{" "}
              </div>{" "}
              <div className="p-4 bg-muted/50 rounded-md">
                {" "}
                <div className="flex items-center gap-2 mb-2">
                  {" "}
                  <Calculator className="h-4 w-4 text-primary" />{" "}
                  <span className="font-medium text-sm">Capital Requirements</span>{" "}
                </div>{" "}
                <p className="text-xs text-muted-foreground">
                  Prudential capital adequacy assessment
                </p>{" "}
              </div>{" "}
              <div className="p-4 bg-muted/50 rounded-md">
                {" "}
                <div className="flex items-center gap-2 mb-2">
                  {" "}
                  <Lock className="h-4 w-4 text-primary" />{" "}
                  <span className="font-medium text-sm">Custody Controls</span>{" "}
                </div>{" "}
                <p className="text-xs text-muted-foreground">
                  Segregation and insurance policies
                </p>{" "}
              </div>{" "}
              <div className="p-4 bg-muted/50 rounded-md">
                {" "}
                <div className="flex items-center gap-2 mb-2">
                  {" "}
                  <FileText className="h-4 w-4 text-primary" />{" "}
                  <span className="font-medium text-sm">Documentation</span>{" "}
                </div>{" "}
                <p className="text-xs text-muted-foreground">Whitepaper and governance docs</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex justify-center">
              {" "}
              <Button
                size="lg"
                onClick={() => setShowDemo(true)}
                className="gap-2"
                data-testid="button-launch-demo"
              >
                {" "}
                <Play className="h-5 w-5" /> Launch Interactive Demo
              </Button>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <div className="grid md:grid-cols-2 gap-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-lg">What This Demo Covers</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <ul className="space-y-3">
                {" "}
                <li className="flex items-start gap-3">
                  {" "}
                  <CheckCircle className="h-4 w-4 text-emerald-400 mt-1 flex-shrink-0" />{" "}
                  <span className="text-sm">
                    Entity type selection and regulatory pathway determination
                  </span>{" "}
                </li>{" "}
                <li className="flex items-start gap-3">
                  {" "}
                  <CheckCircle className="h-4 w-4 text-emerald-400 mt-1 flex-shrink-0" />{" "}
                  <span className="text-sm">
                    Fit & proper person eligibility assessment for directors
                  </span>{" "}
                </li>{" "}
                <li className="flex items-start gap-3">
                  {" "}
                  <CheckCircle className="h-4 w-4 text-emerald-400 mt-1 flex-shrink-0" />{" "}
                  <span className="text-sm">
                    Gap analysis against MiCA technical standards
                  </span>{" "}
                </li>{" "}
                <li className="flex items-start gap-3">
                  {" "}
                  <CheckCircle className="h-4 w-4 text-emerald-400 mt-1 flex-shrink-0" />{" "}
                  <span className="text-sm">
                    Required document generation (whitepaper, policies)
                  </span>{" "}
                </li>{" "}
                <li className="flex items-start gap-3">
                  {" "}
                  <CheckCircle className="h-4 w-4 text-emerald-400 mt-1 flex-shrink-0" />{" "}
                  <span className="text-sm">
                    Capital adequacy and prudential requirements calculation
                  </span>{" "}
                </li>{" "}
                <li className="flex items-start gap-3">
                  {" "}
                  <CheckCircle className="h-4 w-4 text-emerald-400 mt-1 flex-shrink-0" />{" "}
                  <span className="text-sm">
                    Cryptographic evidence hashing with Merkle root verification
                  </span>{" "}
                </li>{" "}
                <li className="flex items-start gap-3">
                  {" "}
                  <CheckCircle className="h-4 w-4 text-emerald-400 mt-1 flex-shrink-0" />{" "}
                  <span className="text-sm">
                    Exportable PDF certificates and JSON evidence packages
                  </span>{" "}
                </li>{" "}
              </ul>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-lg">MiCA Regulation Overview</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-4">
                The Markets in Crypto-Assets Regulation (MiCA) is
              </p>{" "}
              <div className="space-y-2">
                {" "}
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                  {" "}
                  <span className="text-sm">Effective Date</span>{" "}
                  <Badge variant="outline">December 2024</Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                  {" "}
                  <span className="text-sm">Full Application</span>{" "}
                  <Badge variant="outline">June 2025</Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                  {" "}
                  <span className="text-sm">Jurisdictions</span>{" "}
                  <Badge variant="outline">27 EU Member States</Badge>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </div>{" "}
      <MicaReadinessDemoDialog isOpen={showDemo} onClose={() => setShowDemo(false)} />{" "}
    </div>
  );
}
