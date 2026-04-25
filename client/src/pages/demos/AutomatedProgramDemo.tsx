import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  Zap,
  FileCheck,
  Play,
  Terminal,
  Code,
  Database,
  Network,
  CheckCircle,
  AlertCircle,
  Search,
  Settings,
  Layers,
  ArrowRight,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface Step {
  id: string;
  name: string;
  description: string;
  status: "pending" | "running" | "completed" | "error";
  progress: number;
  logs: string[];
}

export default function AutomatedProgramDemo() {
  const { toast } = useToast();
  const [isRunning, setIsRunning] = useState(false);
  const [activeStep, setActiveTab] = useState("discovery");
  const [steps, setSteps] = useState<Step[]>([
    {
      id: "discovery",
      name: "Autonomous Discovery",
      description: "Scanning infrastructure and classifying data assets",
      status: "pending",
      progress: 0,
      logs: [],
    },
    {
      id: "mapping",
      name: "Regulatory Mapping",
      description: "Cross-referencing assets with global compliance frameworks",
      status: "pending",
      progress: 0,
      logs: [],
    },
    {
      id: "generation",
      name: "Artifact Generation",
      description: "Creating cryptographically signed compliance proofs",
      status: "pending",
      progress: 0,
      logs: [],
    },
  ]);

  const runDiscovery = async () => {
    setIsRunning(true);
    setSteps((prev) => prev.map((s) => (s.id === "discovery" ? { ...s, status: "running" } : s)));

    const discoLogs = [
      "Initializing AI Discovery Agent...",
      "Connecting to AWS/GCP/Azure endpoints...",
      "Detected 142 data stores across 3 regions",
      "Scanning S3 buckets for PII...",
      "Found 12,450 records in 'customer-prod-01'",
      "Classifying data: 88% sensitive, 12% public",
      "Generating asset topology map...",
      "Discovery complete: 156 assets identified",
    ];

    for (let i = 0; i < discoLogs.length; i++) {
      await new Promise((r) => setTimeout(r, 600));
      setSteps((prev) =>
        prev.map((s) =>
          s.id === "discovery"
            ? {
                ...s,
                progress: ((i + 1) / discoLogs.length) * 100,
                logs: [...s.logs, discoLogs[i]],
              }
            : s,
        ),
      );
    }

    setSteps((prev) => prev.map((s) => (s.id === "discovery" ? { ...s, status: "completed" } : s)));
    setActiveTab("mapping");

    // Mapping phase
    setSteps((prev) => prev.map((s) => (s.id === "mapping" ? { ...s, status: "running" } : s)));
    const mappingLogs = [
      "Loading Regulatory Frameworks: GDPR, SOC2, HIPAA...",
      "Applying control mapping for EU-US Data Bridge...",
      "Identifying 42 missing controls in production environment",
      "Mapping evidence requirements for Article 32 GDPR",
      "Checking data residency compliance...",
      "Regulatory mapping finalized.",
    ];

    for (let i = 0; i < mappingLogs.length; i++) {
      await new Promise((r) => setTimeout(r, 800));
      setSteps((prev) =>
        prev.map((s) =>
          s.id === "mapping"
            ? {
                ...s,
                progress: ((i + 1) / mappingLogs.length) * 100,
                logs: [...s.logs, mappingLogs[i]],
              }
            : s,
        ),
      );
    }

    setSteps((prev) => prev.map((s) => (s.id === "mapping" ? { ...s, status: "completed" } : s)));
    setActiveTab("generation");

    // Generation phase
    setSteps((prev) => prev.map((s) => (s.id === "generation" ? { ...s, status: "running" } : s)));
    const genLogs = [
      "Initializing Evidence Harvester...",
      "Capturing infrastructure state proofs...",
      "Signing artifact: SOC2-CS-01 using KMS Key ID: hg-772",
      "Anchoring Merkle Root to Bitcoin (OP_RETURN)...",
      "Generating PDF Report: 'Global Compliance Summary'...",
      "Compliance Program Generated Successfully.",
    ];

    for (let i = 0; i < genLogs.length; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      setSteps((prev) =>
        prev.map((s) =>
          s.id === "generation"
            ? {
                ...s,
                progress: ((i + 1) / genLogs.length) * 100,
                logs: [...s.logs, genLogs[i]],
              }
            : s,
        ),
      );
    }

    setSteps((prev) =>
      prev.map((s) => (s.id === "generation" ? { ...s, status: "completed" } : s)),
    );
    setIsRunning(false);

    toast({
      title: "Program Generated",
      description: "The autonomous compliance program is ready for review.",
    });
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col gap-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Autonomous Compliance Program</h1>
            <p className="text-muted-foreground mt-2">
              Launch a fully automated compliance assessment using AI agents and cryptographic
              proofs.
            </p>
          </div>
          <Button
            disabled={isRunning || steps.every((s) => s.status === "completed")}
            onClick={runDiscovery}
            className="gap-2 h-12 px-6 text-lg shadow-lg hover-elevate transition-all"
            data-testid="btn-run-program"
          >
            {isRunning ? (
              <Zap className="w-5 h-5 animate-pulse text-yellow-400" />
            ) : steps.every((s) => s.status === "completed") ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5" />
            )}
            {isRunning
              ? "Engine Running..."
              : steps.every((s) => s.status === "completed")
                ? "Program Complete"
                : "Launch Engine"}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Progress Timeline */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              Operations Pipeline
            </h2>
            {steps.map((step) => (
              <Card
                key={step.id}
                className={`relative overflow-hidden transition-all duration-500 ${
                  activeStep === step.id
                    ? "ring-2 ring-primary border-transparent shadow-md"
                    : "opacity-70"
                }`}
                data-testid={`card-step-${step.id}`}
              >
                <CardHeader className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-lg ${
                          step.status === "completed"
                            ? "bg-green-500/15 text-green-600"
                            : step.status === "running"
                              ? "bg-primary/15 text-primary"
                              : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {step.id === "discovery" && <Search className="w-4 h-4" />}
                        {step.id === "mapping" && <Layers className="w-4 h-4" />}
                        {step.id === "generation" && <FileCheck className="w-4 h-4" />}
                      </div>
                      <div>
                        <CardTitle className="text-sm">{step.name}</CardTitle>
                        <CardDescription className="text-xs">{step.description}</CardDescription>
                      </div>
                    </div>
                    {step.status === "completed" && (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <Progress value={step.progress} className="h-1" />
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Console / Output */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <Card className="flex-1 min-h-[500px] border shadow-sm flex flex-col bg-slate-950 text-slate-50 font-mono overflow-hidden">
              <CardHeader className="border-b border-slate-800 bg-slate-900/50 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                      Generation Console
                    </span>
                  </div>
                  <Badge variant="outline" className="text-[10px] border-slate-700 text-slate-400">
                    v.2.4.0-agentic
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 p-6 overflow-y-auto space-y-2">
                <div className="text-emerald-500 text-sm mb-4">
                  [HALOGATE OS v2026.4.4] INITIALIZED
                </div>
                {steps
                  .find((s) => s.id === activeStep)
                  ?.logs.map((log, i) => (
                    <div
                      key={i}
                      className="flex gap-3 text-sm animate-in slide-in-from-left-2 duration-300"
                    >
                      <span className="text-slate-600">[{new Date().toLocaleTimeString()}]</span>
                      <span
                        className={
                          log.includes("complete") || log.includes("Success")
                            ? "text-emerald-400"
                            : "text-slate-300"
                        }
                      >
                        {log}
                      </span>
                    </div>
                  ))}
                {isRunning && (
                  <div className="flex items-center gap-2 text-primary animate-pulse text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Processing pipeline tasks...
                  </div>
                )}
                {!isRunning && steps.every((s) => s.status === "pending") && (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-4 opacity-50">
                    <Play className="w-12 h-12 mb-2" />
                    <p className="text-sm">Click "Launch Engine" to begin autonomous compliance</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Artifact Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="hover-elevate transition-all border-slate-200">
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Database className="w-4 h-4 text-blue-500" />
                    Trust Infrastructure
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">KMS Engine</span>
                      <Badge variant="secondary" className="text-[10px]">
                        Active
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">BTC Anchoring</span>
                      <Badge variant="secondary" className="text-[10px]">
                        Healthy
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover-elevate transition-all border-slate-200">
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Network className="w-4 h-4 text-purple-500" />
                    Agentic Intelligence
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Reasoning Engine</span>
                      <Badge variant="secondary" className="text-[10px]">
                        Optimized
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Classifiers</span>
                      <Badge variant="secondary" className="text-[10px]">
                        v.26.1
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
