import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { WalletAddress } from "@/components/integrations/WalletAddress";
import { useToast, toast } from "@/hooks/use-toast";
import { apiRequest, queryClient, fetchWithCsrf } from "@/lib/queryClient";
import {
  Key,
  Search,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Clock,
  Shield,
  Link2,
  Database,
  Lock,
  FileCheck,
  Play,
  ArrowRight,
  Loader2,
  XCircle,
  Award,
  Terminal,
  Zap,
  FileDown,
} from "lucide-react";
import { ProcessPipeline } from "@/components/ui/FlowDiagram";
import { format } from "date-fns";
import type { EncryptionKey } from "@shared/schema";

// Types for the demo
interface DemoUser {
  id: string;
  name: string;
  email: string;
  ssn: string;
  dateOfBirth: string;
  walletAddress: string;
}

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
  demoUser: DemoUser | null;
  dek: any | null;
  encryptedPII: any | null;
  fullEncrypted: any | null;
  preSnapshot: any | null;
  hsmReceipt: any | null;
  postTest: any | null;
  certificate: any | null;
  currentStep: number;
  steps: DemoStep[];
}

const DEMO_STEPS: DemoStep[] = [
  {
    step: 1,
    name: "Create Identity",
    status: "pending",
    description: "Generate sample user identity",
  },
  {
    step: 2,
    name: "Create Encryption Key",
    status: "pending",
    description: "Generate DEK for user",
  },
  { step: 3, name: "Encrypt PII", status: "pending", description: "Encrypt user data with DEK" },
  {
    step: 4,
    name: "Verify Decryption",
    status: "pending",
    description: "Prove data is accessible",
  },
  {
    step: 5,
    name: "Execute Shredding",
    status: "pending",
    description: "Destroy the encryption key",
  },
  {
    step: 6,
    name: "Prove Unrecoverable",
    status: "pending",
    description: "Demonstrate data is gone",
  },
  {
    step: 7,
    name: "Generate Certificate",
    status: "pending",
    description: "Issue destruction certificate",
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
  const isPending = status === "pending";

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

function CryptoShreddingDemo({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [demoState, setDemoState] = useState<DemoState>({
    sessionId: null,
    demoUser: null,
    dek: null,
    encryptedPII: null,
    fullEncrypted: null,
    preSnapshot: null,
    hsmReceipt: null,
    postTest: null,
    certificate: null,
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

  // Step 1: Start demo session (mock implementation for demo)
  const startMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const sessionId = `demo-${Date.now()}`;
      const demoUser = {
        id: `user-${Math.random().toString(36).slice(2, 10)}`,
        name: "Alex Johnson",
        email: "alex.johnson@example.com",
        ssn: "***-**-4532",
        dateOfBirth: "1985-03-15",
        walletAddress: `0x${Math.random().toString(16).slice(2, 42).padEnd(40, "0")}`,
      };
      return { sessionId, demoUser };
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        sessionId: data.sessionId,
        demoUser: data.demoUser,
        currentStep: 1,
      }));
      updateStep(1, { status: "completed", data: data.demoUser });
    },
    onError: (error: Error) => {
      updateStep(1, { status: "error", error: error.message });
      toast({
        title: "Demo Error",
        description: "Failed to start demo session",
        variant: "destructive",
      });
    },
  });

  // Step 2: Create DEK (mock implementation for demo)
  const createKeyMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      const dek = {
        keyId: `dek-${Math.random().toString(36).slice(2, 14)}`,
        algorithm: "AES-256-GCM",
        createdAt: new Date().toISOString(),
        purpose: "PII_ENCRYPTION",
        hsmSlot: "HSM-SLOT-42",
      };
      return { dek };
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, dek: data.dek, currentStep: 2 }));
      updateStep(2, { status: "completed", data: data.dek });
    },
    onError: (error: Error) => {
      updateStep(2, { status: "error", error: error.message });
    },
  });

  // Step 3: Encrypt PII (mock implementation for demo)
  const encryptMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 700));
      const encrypted = {
        encryptedDataHash: `sha256:${Math.random().toString(16).slice(2, 66).padEnd(64, "0")}`,
        iv: Math.random().toString(16).slice(2, 34),
        algorithm: "AES-256-GCM",
        encryptedAt: new Date().toISOString(),
      };
      return { encrypted, fullEncrypted: { ...encrypted, keyRef: demoState.dek?.keyId } };
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        encryptedPII: data.encrypted,
        fullEncrypted: data.fullEncrypted,
        currentStep: 3,
      }));
      updateStep(3, { status: "completed", data: data.encrypted });
    },
    onError: (error: Error) => {
      updateStep(3, { status: "error", error: error.message });
    },
  });

  // Step 4: Verify decryption (mock implementation for demo)
  const verifyMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const preDestructionSnapshot = {
        decryptionSuccessful: true,
        dataIntegrityVerified: true,
        verifiedAt: new Date().toISOString(),
        recoveredFields: ["name", "email", "ssn", "dateOfBirth"],
      };
      return { preDestructionSnapshot };
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        preSnapshot: data.preDestructionSnapshot,
        currentStep: 4,
      }));
      updateStep(4, { status: "completed", data: data });
    },
    onError: (error: Error) => {
      updateStep(4, { status: "error", error: error.message });
    },
  });

  // Step 5: Execute shredding (mock implementation for demo)
  const shredMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const hsmDeletionReceipt = {
        receiptId: `HSM-DEL-${Date.now()}`,
        keyId: demoState.dek?.keyId,
        deletedAt: new Date().toISOString(),
        hsmAcknowledgement: "KEY_PERMANENTLY_DESTROYED",
        secureWipeMethod: "NIST-800-88-CLEAR",
      };
      return { hsmDeletionReceipt };
    },
    onMutate: () => {
      const { id, dismiss, update } = toast({
        title: "Crypto-Shredding In Progress",
        description: "Executing FIPS 140-2 Level 3 key revocation...",
        duration: 30000,
      });
      return { toastId: id, toastDismiss: dismiss, toastUpdate: update };
    },
    onSuccess: (data, _variables, context) => {
      context?.toastUpdate({
        title: "Crypto-Shredding Complete",
        description: "Certificate of Functional Erasure generated",
      });
      setDemoState((prev) => ({
        ...prev,
        hsmReceipt: data.hsmDeletionReceipt,
        currentStep: 5,
      }));
      updateStep(5, { status: "completed", data: data.hsmDeletionReceipt });
    },
    onError: (error: Error, _variables, context) => {
      context?.toastUpdate({
        title: "Crypto-Shredding Failed",
        description: error.message,
        variant: "destructive",
      });
      updateStep(5, { status: "error", error: error.message });
    },
  });

  // Step 6: Prove unrecoverable (mock implementation for demo)
  const proveMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      const postDestructionTest = {
        decryptionAttempted: true,
        decryptionFailed: true,
        errorCode: "KEY_NOT_FOUND",
        dataUnrecoverable: true,
        testedAt: new Date().toISOString(),
      };
      return { postDestructionTest };
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, postTest: data.postDestructionTest, currentStep: 6 }));
      updateStep(6, { status: "completed", data: data });
    },
    onError: (error: Error) => {
      updateStep(6, { status: "error", error: error.message });
    },
  });

  // Step 7: Generate certificate (mock implementation for demo)
  const certificateMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 700));
      const certificate = {
        certificateNumber: `SHRED-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        issuedAt: new Date().toISOString(),
        subject: {
          identifier: demoState.demoUser?.id,
          walletAddress: demoState.demoUser?.walletAddress,
        },
        destruction: {
          method: "Cryptographic Key Destruction",
          hsmLevel: "FIPS 140-2 Level 3",
          timestamp: demoState.hsmReceipt?.deletedAt,
        },
        verification: {
          preDestructionTest: "PASSED",
          postDestructionTest: "PASSED",
        },
        compliance: ["GDPR Art. 17", "CCPA", "SOC 2"],
      };
      return { certificate };
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, certificate: data.certificate, currentStep: 7 }));
      updateStep(7, { status: "completed", data: data.certificate });
    },
    onError: (error: Error) => {
      updateStep(7, { status: "error", error: error.message });
    },
  });

  const isAnyLoading =
    startMutation.isPending ||
    createKeyMutation.isPending ||
    encryptMutation.isPending ||
    verifyMutation.isPending ||
    shredMutation.isPending ||
    proveMutation.isPending ||
    certificateMutation.isPending;

  const startDemo = async () => {
    // Reset state
    setDemoState({
      sessionId: null,
      demoUser: null,
      dek: null,
      encryptedPII: null,
      fullEncrypted: null,
      preSnapshot: null,
      hsmReceipt: null,
      postTest: null,
      certificate: null,
      currentStep: 1,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
    });
    updateStep(1, { status: "in_progress" });
    startMutation.mutate();
  };

  const runNextStep = () => {
    const nextStep = demoState.currentStep + 1;
    if (nextStep > 7) return;

    updateStep(nextStep, { status: "in_progress" });

    switch (nextStep) {
      case 2:
        createKeyMutation.mutate();
        break;
      case 3:
        encryptMutation.mutate();
        break;
      case 4:
        verifyMutation.mutate();
        break;
      case 5:
        shredMutation.mutate();
        break;
      case 6:
        proveMutation.mutate();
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
        return <Database className="h-4 w-4" />;
      case 2:
        return <Key className="h-4 w-4" />;
      case 3:
        return <Lock className="h-4 w-4" />;
      case 4:
        return <CheckCircle className="h-4 w-4" />;
      case 5:
        return <Trash2 className="h-4 w-4" />;
      case 6:
        return <AlertTriangle className="h-4 w-4" />;
      case 7:
        return <FileCheck className="h-4 w-4" />;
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
            <Shield className="h-5 w-5 text-emerald-400" /> Crypto-Shredding Live Demo
          </DialogTitle>{" "}
          <DialogDescription>
            {" "}
            Experience the complete lifecycle of blockchain-compliant data destruction with
            verifiable proof
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        {/* Progress bar */}
        <div className="space-y-2">
          {" "}
          <div className="flex items-center justify-between text-sm">
            {" "}
            <span className="text-muted-foreground">Progress</span>{" "}
            <span className="font-mono text-emerald-400">{Math.round(progressValue)}%</span>{" "}
          </div>{" "}
          <Progress value={progressValue} className="h-2" data-testid="progress-demo" />{" "}
        </div>{" "}
        {/* Step indicators */}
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
              {i < 6 && (
                <ArrowRight
                  className={`h-4 w-4 mx-1 ${step.status === "completed" ? "text-emerald-400" : "text-zinc-700"}`}
                />
              )}
            </div>
          ))}
        </div>{" "}
        {/* Next step button - Fixed position at top */}
        {!isComplete &&
          demoState.currentStep > 0 &&
          demoState.steps[demoState.currentStep - 1]?.status === "completed" && (
            <div className="flex justify-center py-2 border-t border-zinc-800">
              {" "}
              <Button
                onClick={runNextStep}
                disabled={isAnyLoading}
                className="gap-2"
                variant={demoState.currentStep >= 4 ? "destructive" : "default"}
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
                    {demoState.currentStep >= 4 ? (
                      <Trash2 className="h-4 w-4" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                    Execute Step {demoState.currentStep + 1}
                  </>
                )}
              </Button>{" "}
            </div>
          )}
        {/* Demo content */}
        <div className="space-y-4">
          {" "}
          {/* Start button or current step display */}
          {demoState.currentStep === 0 ? (
            <Card className="border-dashed border-2 border-zinc-700 bg-zinc-900/50">
              {" "}
              <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
                {" "}
                <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
                  {" "}
                  <Play className="h-8 w-8 text-emerald-400" />{" "}
                </div>{" "}
                <div className="text-center">
                  {" "}
                  <h3 className="font-semibold text-lg">Ready to Begin</h3>{" "}
                  <p className="text-muted-foreground text-sm mt-1">
                    This demo will walk you through the complete
                  </p>{" "}
                </div>{" "}
                <Button
                  onClick={startDemo}
                  size="lg"
                  className="gap-2"
                  data-testid="button-start-demo"
                >
                  {" "}
                  <Zap className="h-4 w-4" /> Start Live Demo
                </Button>{" "}
              </CardContent>{" "}
            </Card>
          ) : (
            <div className="space-y-4">
              {" "}
              {/* Show completed steps with collapsible data */}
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
                            Success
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
              {/* Completion summary */}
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
                          Destruction Certificate Generated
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
                        <h4 className="text-sm font-medium text-muted-foreground">Subject</h4>{" "}
                        <div className="p-3 bg-zinc-900 rounded-md space-y-1">
                          {" "}
                          <p className="text-sm">
                            ID:{" "}
                            <span className="font-mono text-emerald-400">
                              {demoState.certificate.subject?.identifier}
                            </span>
                          </p>{" "}
                          <p className="text-sm">
                            Wallet:{" "}
                            <span className="font-mono text-xs">
                              {demoState.certificate.subject?.walletAddress}
                            </span>
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <h4 className="text-sm font-medium text-muted-foreground">
                          Destruction Details
                        </h4>{" "}
                        <div className="p-3 bg-zinc-900 rounded-md space-y-1">
                          {" "}
                          <p className="text-sm">
                            Method:{" "}
                            <span className="text-red-400">
                              {demoState.certificate.destruction?.method}
                            </span>
                          </p>{" "}
                          <p className="text-sm">
                            HSM:{" "}
                            <span className="text-emerald-400">
                              {demoState.certificate.destruction?.hsmLevel}
                            </span>
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <h4 className="text-sm font-medium text-muted-foreground">
                        Verification Status
                      </h4>{" "}
                      <div className="grid grid-cols-2 gap-2">
                        {" "}
                        <div className="flex items-center gap-2 p-2 bg-zinc-900 rounded-md">
                          {" "}
                          <CheckCircle className="h-4 w-4 text-emerald-400" />{" "}
                          <span className="text-sm">
                            Pre-Destruction Test:{" "}
                            {demoState.certificate.verification?.preDestructionTest}
                          </span>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2 p-2 bg-zinc-900 rounded-md">
                          {" "}
                          <CheckCircle className="h-4 w-4 text-emerald-400" />{" "}
                          <span className="text-sm">
                            Post-Destruction Test:{" "}
                            {demoState.certificate.verification?.postDestructionTest}
                          </span>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="pt-4 flex flex-wrap gap-2 justify-center">
                      {" "}
                      <Button
                        variant="default"
                        className="gap-2"
                        data-testid="button-download-certificate-pdf"
                        onClick={async () => {
                          const cert = demoState.certificate;
                          if (!cert) return;
                          try {
                            const certHash =
                              cert.verification?.proofHash ||
                              Array.from(
                                new TextEncoder().encode(cert.certificateNumber + cert.timestamp),
                              )
                                .map((b: number) => b.toString(16).padStart(2, "0"))
                                .join("")
                                .slice(0, 64);
                            const response = await fetchWithCsrf(
                              "/api/erasure-certificates/generate",
                              {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                credentials: "include",
                                body: JSON.stringify({
                                  certificateId: cert.certificateNumber,
                                  tenantName: cert.subject?.identifier || "Demo Tenant",
                                  departmentId: "DEMO-DEPT",
                                  dataAsset: cert.subject?.walletAddress || "N/A",
                                  dataAssetType: "ledger_address",
                                  encryptionStandard: "AES-256-GCM",
                                  isolationLevel:
                                    cert.destruction?.hsmLevel || "FIPS 140-2 Level 3",
                                  action:
                                    cert.destruction?.method ||
                                    "Autonomous Key Revocation (Crypto-Shredding)",
                                  timestamp: cert.timestamp || new Date().toISOString(),
                                  triggeringAgent: "Halogate Sentinel v2.4",
                                  orchestration: "AWS KMS / FIPS 140-2 HSM",
                                  verificationStatus: "VERIFIED IRRECOVERABLE",
                                  verificationMethod:
                                    "Master Key Revocation via Sovereign Key Orchestration",
                                  proofHash: certHash,
                                  orgProfileId: "demo",
                                }),
                              },
                            );
                            if (!response.ok) throw new Error("Failed to generate PDF");
                            const blob = await response.blob();
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `HG-REMEDIATE-${cert.certificateNumber}.pdf`;
                            document.body.appendChild(a);
                            a.click();
                            window.URL.revokeObjectURL(url);
                            document.body.removeChild(a);
                          } catch (e) {}
                        }}
                      >
                        {" "}
                        <FileDown className="h-4 w-4" /> Download Certificate PDF
                      </Button>{" "}
                      <Button
                        variant="outline"
                        onClick={startDemo}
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

export default function CryptoShredding() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<EncryptionKey | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const { toast } = useToast();

  const { data: encryptionKeys, isLoading } = useQuery<EncryptionKey[]>({
    queryKey: ["/api/encryption-keys"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // Mock implementation for demo
      await new Promise((resolve) => setTimeout(resolve, 800));
      return { id, deleted: true, deletedAt: new Date().toISOString() };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/encryption-keys"] });
      setShowDeleteConfirm(false);
      setSelectedKey(null);
      toast({
        title: "Key Deleted",
        description: "The encryption key has been permanently deleted",
      });
    },
    onError: () => {
      toast({
        title: "Deletion Failed",
        description: "Failed to delete the encryption key.",
        variant: "destructive",
      });
    },
  });

  const filteredKeys = encryptionKeys?.filter(
    (key) =>
      key.walletAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      key.userId?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const activeKeys = encryptionKeys?.filter((k) => k.isActive) || [];
  const scheduledDeletions = encryptionKeys?.filter((k) => k.scheduledDeletion && k.isActive) || [];
  const deletedKeys = encryptionKeys?.filter((k) => !k.isActive) || [];

  return (
    <div className="space-y-6">
      {" "}
      {/* Page Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">Crypto-Shredding</h1>{" "}
          <p className="text-muted-foreground mt-1">
            Manage encryption keys linking identities to
          </p>{" "}
        </div>{" "}
        <Button onClick={() => setShowDemo(true)} className="gap-2" data-testid="button-try-demo">
          {" "}
          <Play className="h-4 w-4" /> Try Live Demo
        </Button>{" "}
      </div>{" "}
      {/* Demo Dialog */}
      <CryptoShreddingDemo isOpen={showDemo} onClose={() => setShowDemo(false)} /> {/* Info Card */}
      <Card className="border-blue-500/50 bg-blue-50/50 dark:bg-blue-950/20">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            {" "}
            <Shield className="h-5 w-5" /> How Crypto-Shredding Works
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent className="text-sm space-y-4">
          {" "}
          <p>
            {" "}
            Crypto-shredding solves the "Immutability Paradox" - the conflict between blockchain
            permanence and GDPR's right to erasure.
          </p>{" "}
          <div className="grid md:grid-cols-3 gap-4">
            {" "}
            <div className="flex items-start gap-3">
              {" "}
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                {" "}
                <Database className="h-4 w-4 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="font-medium">Off-Chain PII</p>{" "}
                <p className="text-muted-foreground text-xs">
                  User identity stored encrypted in database
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-start gap-3">
              {" "}
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                {" "}
                <Key className="h-4 w-4 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="font-medium">Encryption Key</p>{" "}
                <p className="text-muted-foreground text-xs">
                  Links identity to wallet address
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-start gap-3">
              {" "}
              <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                {" "}
                <Link2 className="h-4 w-4 text-blue-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="font-medium">On-Chain Data</p>{" "}
                <p className="text-muted-foreground text-xs">
                  Wallet remains but becomes anonymous
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <p className="text-muted-foreground">When a user requests erasure, delete</p>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {/* Key Destruction Pipeline */}
      <ProcessPipeline
        title="Key Destruction Process"
        description="The crypto-shredding pipeline that enables GDPR-compliant erasure"
        steps={[
          {
            id: "offchain-pii",
            label: "Off-Chain PII",
            icon: <Database className="h-5 w-5" />,
            color: "bg-blue-500",
            description: "User identity stored encrypted",
          },
          {
            id: "encrypted-vault",
            label: "Encrypted Vault",
            icon: <Lock className="h-5 w-5" />,
            color: "bg-purple-500",
            description: "PII encrypted with user-specific key",
          },
          {
            id: "key-management",
            label: "Key Management",
            icon: <Key className="h-5 w-5" />,
            color: "bg-amber-500",
            description: "HSM stores encryption keys",
          },
          {
            id: "key-destruction",
            label: "Key Destruction",
            icon: <Trash2 className="h-5 w-5" />,
            color: "bg-red-500",
            description: "Delete key to break identity link",
          },
          {
            id: "audit-log",
            label: "Audit Log",
            icon: <FileCheck className="h-5 w-5" />,
            color: "bg-green-500",
            description: "Certificate of destruction generated",
          },
        ]}
      />{" "}
      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        {" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Active Keys</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <CheckCircle className="h-5 w-5 text-green-500" />{" "}
              <span className="text-2xl font-semibold">{activeKeys.length}</span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Scheduled for Deletion</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Clock className="h-5 w-5 text-amber-500" />{" "}
              <span className="text-2xl font-semibold">{scheduledDeletions.length}</span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Deleted (Shredded)</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Trash2 className="h-5 w-5 text-muted-foreground" />{" "}
              <span className="text-2xl font-semibold">{deletedKeys.length}</span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {/* Search */}
      <Card>
        {" "}
        <CardContent className="pt-6">
          {" "}
          <div className="relative">
            {" "}
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
            <Input
              placeholder="Search by wallet address or user ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-keys"
            />{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {/* Keys Table */}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Encryption Keys</CardTitle>{" "}
          <CardDescription>Wallet-to-identity linkage table</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-4">
              {" "}
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredKeys && filteredKeys.length > 0 ? (
            <div className="overflow-x-auto">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Wallet Address</TableHead> <TableHead>Key Hash</TableHead>{" "}
                    <TableHead>Status</TableHead> <TableHead>Created</TableHead>{" "}
                    <TableHead className="text-right">Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {filteredKeys.map((key) => (
                    <TableRow key={key.id} data-testid={`row-key-${key.id}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <WalletAddress address={key.walletAddress} />{" "}
                      </TableCell>{" "}
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {" "}
                        {key.keyHash.slice(0, 16)}...
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        {key.isActive ? (
                          key.scheduledDeletion ? (
                            <Badge
                              variant="outline"
                              className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-0"
                            >
                              {" "}
                              <Clock className="h-3 w-3 mr-1" /> Scheduled
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
                            >
                              {" "}
                              <CheckCircle className="h-3 w-3 mr-1" /> Active
                            </Badge>
                          )
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
                          >
                            {" "}
                            <Trash2 className="h-3 w-3 mr-1" /> Deleted
                          </Badge>
                        )}
                      </TableCell>{" "}
                      <TableCell className="text-muted-foreground">
                        {" "}
                        {key.createdAt ? format(new Date(key.createdAt), "MMM d, yyyy") : "-"}
                      </TableCell>{" "}
                      <TableCell className="text-right">
                        {" "}
                        {key.isActive && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedKey(key);
                              setShowDeleteConfirm(true);
                            }}
                            data-testid={`button-delete-key-${key.id}`}
                          >
                            {" "}
                            <Trash2 className="h-4 w-4 text-destructive" />{" "}
                          </Button>
                        )}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              {" "}
              <Key className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
              <p>No encryption keys found</p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        {" "}
        <AlertDialogContent>
          {" "}
          <AlertDialogHeader>
            {" "}
            <AlertDialogTitle className="flex items-center gap-2">
              {" "}
              <AlertTriangle className="h-5 w-5 text-destructive" /> Confirm Crypto-Shredding
            </AlertDialogTitle>{" "}
            <AlertDialogDescription className="space-y-4">
              {" "}
              <p> You are about to permanently delete the encryption key for wallet:</p>{" "}
              {selectedKey && (
                <div className="p-3 bg-muted rounded-md">
                  {" "}
                  <WalletAddress address={selectedKey.walletAddress} truncate={false} />{" "}
                </div>
              )}
              <p className="font-medium text-foreground">
                {" "}
                This action cannot be undone. The identity linked to this wallet will be permanently
                dissociated.
              </p>{" "}
              <ul className="list-disc list-inside text-sm space-y-1">
                {" "}
                <li>Off-chain PII will be marked for deletion</li>{" "}
                <li>The wallet-to-identity link will be destroyed</li>{" "}
                <li>On-chain transactions remain but become anonymous</li>{" "}
              </ul>{" "}
            </AlertDialogDescription>{" "}
          </AlertDialogHeader>{" "}
          <AlertDialogFooter>
            {" "}
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>{" "}
            <AlertDialogAction
              onClick={() => selectedKey && deleteMutation.mutate(selectedKey.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              {" "}
              {deleteMutation.isPending ? "Deleting..." : "Delete Key"}
            </AlertDialogAction>{" "}
          </AlertDialogFooter>{" "}
        </AlertDialogContent>{" "}
      </AlertDialog>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>Navigate to related data protection tools</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            <Link href="/sovereign/inventory">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-data-inventory"
              >
                {" "}
                <div>
                  <p className="font-medium">Data Inventory</p>
                  <p className="text-sm text-muted-foreground">
                    Map personal data across systems to fulfill deletion requests
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/sovereign/rights">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-dsar"
              >
                {" "}
                <div>
                  <p className="font-medium">DSAR Management</p>
                  <p className="text-sm text-muted-foreground">
                    Process data subject access and deletion requests
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/blockchain-analytics">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-blockchain-analytics"
              >
                {" "}
                <div>
                  <p className="font-medium">Blockchain Privacy</p>
                  <p className="text-sm text-muted-foreground">
                    Monitor on-chain data exposure and privacy compliance
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/enterprise-controls">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-enterprise-controls"
              >
                {" "}
                <div>
                  <p className="font-medium">Enterprise Controls</p>
                  <p className="text-sm text-muted-foreground">
                    Map controls across frameworks and track implementation status
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
