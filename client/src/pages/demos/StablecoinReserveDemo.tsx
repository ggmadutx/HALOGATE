import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Coins,
  CheckCircle,
  Shield,
  FileText,
  Building,
  Play,
  ArrowRight,
  Loader2,
  XCircle,
  Terminal,
  Zap,
  Database,
  Link2,
  PieChart,
  FileCheck,
  Send,
  ExternalLink,
  Award,
  Download,
  GitBranch,
  User,
  FileSignature,
  Copy,
  Check,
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
  tokenConfig: any | null;
  snapshot: any | null;
  merkleTree: any | null;
  publication: any | null;
  auditorSignature: any | null;
  attestationReport: any | null;
  currentStep: number;
  steps: DemoStep[];
}

const DEMO_STEPS: DemoStep[] = [
  {
    step: 1,
    name: "Create Session",
    status: "pending",
    description: "Initialize stablecoin attestation session",
  },
  {
    step: 2,
    name: "Capture Reserves",
    status: "pending",
    description: "Snapshot current reserve positions from custodians",
  },
  {
    step: 3,
    name: "Build Merkle Tree",
    status: "pending",
    description: "Generate cryptographic Merkle tree from reserves",
  },
  {
    step: 4,
    name: "Publish On-Chain",
    status: "pending",
    description: "Publish attestation hash to Ethereum",
  },
  {
    step: 5,
    name: "Auditor Signature",
    status: "pending",
    description: "Third-party auditor cryptographic sign-off",
  },
  {
    step: 6,
    name: "Generate Report",
    status: "pending",
    description: "Create full attestation report with proofs",
  },
];

function CodeBlock({ data, title }: { data: any; title?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(typeof data === "string" ? data : JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-md bg-zinc-950 dark:bg-zinc-900 border border-zinc-800 overflow-hidden">
      {" "}
      {title && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-zinc-800 bg-zinc-900/50">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <Terminal className="h-3 w-3 text-emerald-400" />{" "}
            <span className="text-xs font-mono text-zinc-400">{title}</span>{" "}
          </div>{" "}
          <Button
            size="sm"
            variant="ghost"
            className="h-6 px-2"
            onClick={handleCopy}
            data-testid="button-copy-code"
          >
            {" "}
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          </Button>{" "}
        </div>
      )}
      <pre className="p-3 overflow-x-auto text-xs font-mono text-zinc-300 leading-relaxed max-h-64">
        {" "}
        {typeof data === "string" ? data : JSON.stringify(data, null, 2)}
      </pre>{" "}
    </div>
  );
}

function MerkleTreeVisualization({ tree }: { tree: any }) {
  if (!tree) return null;

  return (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center gap-2 mb-4">
        {" "}
        <GitBranch className="h-4 w-4 text-emerald-400" />{" "}
        <span className="text-sm font-medium">Merkle Tree Structure</span>{" "}
      </div>{" "}
      <div className="flex flex-col items-center">
        {" "}
        <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-md text-center">
          {" "}
          <div className="text-xs text-emerald-400 mb-1">Root Hash</div>{" "}
          <div className="font-mono text-xs text-emerald-300 break-all max-w-xs">
            {" "}
            {tree.root?.substring(0, 20)}...{tree.root?.substring(tree.root.length - 20)}
          </div>{" "}
        </div>{" "}
        <div className="w-px h-4 bg-zinc-700" />{" "}
        <div className="flex gap-4">
          {" "}
          {tree.layers?.[1]?.slice(0, 4).map((hash: string, i: number) => (
            <div key={i} className="flex flex-col items-center">
              {" "}
              <div className="w-px h-4 bg-zinc-700" />{" "}
              <div className="p-2 bg-zinc-800 border border-zinc-700 rounded text-center">
                {" "}
                <div className="font-mono text-xs text-zinc-400 max-w-[80px] truncate">
                  {" "}
                  {hash?.substring(0, 12)}...
                </div>{" "}
              </div>{" "}
            </div>
          ))}
          {(tree.layers?.[1]?.length || 0) > 4 && (
            <div className="flex items-end pb-2">
              {" "}
              <span className="text-xs text-muted-foreground">
                +{(tree.layers?.[1]?.length || 0) - 4} more
              </span>{" "}
            </div>
          )}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-2 gap-4 text-sm mt-4">
        {" "}
        <div className="p-3 bg-zinc-900 rounded-md">
          {" "}
          <div className="text-muted-foreground text-xs mb-1">Tree Depth</div>{" "}
          <div className="font-mono">{tree.depth || tree.layers?.length || 0} levels</div>{" "}
        </div>{" "}
        <div className="p-3 bg-zinc-900 rounded-md">
          {" "}
          <div className="text-muted-foreground text-xs mb-1">Leaf Nodes</div>{" "}
          <div className="font-mono">
            {tree.leafCount || tree.layers?.[0]?.length || 0} assets
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}

function ReserveBreakdown({ assets }: { assets: any[] }) {
  if (!assets?.length) return null;

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "high":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      case "medium":
        return "bg-amber-500/20 text-amber-400 border-amber-500/30";
      case "low":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      default:
        return "bg-zinc-500/20 text-zinc-400 border-zinc-500/30";
    }
  };

  const formatAmount = (amount: number) => {
    if (amount >= 1e9) return `${(amount / 1e9).toFixed(2)}B`;
    if (amount >= 1e6) return `${(amount / 1e6).toFixed(2)}M`;
    if (amount >= 1e3) return `${(amount / 1e3).toFixed(2)}K`;
    return amount.toFixed(2);
  };

  return (
    <div className="space-y-3">
      {" "}
      <div className="flex items-center gap-2 mb-2">
        {" "}
        <PieChart className="h-4 w-4 text-blue-400" />{" "}
        <span className="text-sm font-medium">Reserve Composition</span>{" "}
      </div>{" "}
      <div className="space-y-2">
        {" "}
        {assets.slice(0, 6).map((asset, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-2 bg-zinc-900/50 rounded-md border border-zinc-800"
          >
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Building className="h-4 w-4 text-muted-foreground" />{" "}
              <div>
                {" "}
                <div className="text-sm font-medium">{asset.type}</div>{" "}
                <div className="text-xs text-muted-foreground">{asset.custodian}</div>{" "}
              </div>{" "}
            </div>{" "}
            <div className="text-right">
              {" "}
              <div className="font-mono text-sm">
                {asset.currency} {formatAmount(asset.amount)}
              </div>{" "}
              <Badge variant="outline" className={`text-xs ${getTierColor(asset.liquidityTier)}`}>
                {" "}
                {asset.liquidityTier} liquidity
              </Badge>{" "}
            </div>{" "}
          </div>
        ))}
        {assets.length > 6 && (
          <div className="text-center text-xs text-muted-foreground">
            {" "}
            +{assets.length - 6} more assets
          </div>
        )}
      </div>{" "}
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

export default function StablecoinReserveDemo() {
  const [demoState, setDemoState] = useState<DemoState>({
    sessionId: null,
    tokenConfig: null,
    snapshot: null,
    merkleTree: null,
    publication: null,
    auditorSignature: null,
    attestationReport: null,
    currentStep: 0,
    steps: DEMO_STEPS.map((s) => ({ ...s })),
  });

  const [tokenType, setTokenType] = useState<string>("EMT");
  const [tokenSymbol, setTokenSymbol] = useState<string>("EURH");
  const [tokenSupply, setTokenSupply] = useState<string>("50000000");
  const [tokenIssuer, setTokenIssuer] = useState<string>("EuroStable AG");
  const { toast } = useToast();

  const updateStep = (step: number, updates: Partial<DemoStep>) => {
    setDemoState((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => (s.step === step ? { ...s, ...updates } : s)),
    }));
  };

  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/demos/stablecoin/session", {
        stablecoinName: `${tokenSymbol} Stablecoin`,
        stablecoinSymbol: tokenSymbol,
        tokenType,
        totalSupply: parseInt(tokenSupply),
        issuer: tokenIssuer,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({
        ...prev,
        sessionId: data.session.sessionId,
        tokenConfig: data.session,
        currentStep: 1,
      }));
      updateStep(1, { status: "completed", data: data.session });
      toast({
        title: "Session Created",
        description: `Session${data.session.sessionId}initialized`,
      });
    },
    onError: (error: any) => {
      updateStep(1, { status: "error", error: error.message });
      toast({ title: "Session Error", description: error.message, variant: "destructive" });
    },
  });

  const captureSnapshotMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/demos/stablecoin/reserve-snapshot", {
        sessionId: demoState.sessionId,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, snapshot: data.snapshot, currentStep: 2 }));
      updateStep(2, { status: "completed", data: data.snapshot });
      toast({
        title: "Reserves Captured",
        description: `${data.snapshot.assets.length}reserve positions loaded`,
      });
    },
    onError: (error: any) => {
      updateStep(2, { status: "error", error: error.message });
    },
  });

  const generateMerkleTreeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/demos/stablecoin/generate-merkle-tree", {
        sessionId: demoState.sessionId,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, merkleTree: data.merkleTree, currentStep: 3 }));
      updateStep(3, { status: "completed", data: data.merkleTree });
      toast({
        title: "Merkle Tree Built",
        description: `Root:${data.merkleTree.root.substring(0, 20)}`,
      });
    },
    onError: (error: any) => {
      updateStep(3, { status: "error", error: error.message });
    },
  });

  const publishOnChainMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/demos/stablecoin/publish-hash", {
        sessionId: demoState.sessionId,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, publication: data.publication, currentStep: 4 }));
      updateStep(4, { status: "completed", data: data.publication });
      toast({ title: "Published On-Chain", description: `Block #${data.publication.blockNumber}` });
    },
    onError: (error: any) => {
      updateStep(4, { status: "error", error: error.message });
    },
  });

  const auditorSignMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/demos/stablecoin/auditor-sign", {
        sessionId: demoState.sessionId,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, auditorSignature: data.signature, currentStep: 5 }));
      updateStep(5, { status: "completed", data: data.signature });
      toast({ title: "Auditor Signed", description: `Signed by${data.signature.auditorName}` });
    },
    onError: (error: any) => {
      updateStep(5, { status: "error", error: error.message });
    },
  });

  const generateReportMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(
        "GET",
        `/api/demos/stablecoin/attestation/${demoState.sessionId}`,
      );
      return response.json();
    },
    onSuccess: (data) => {
      setDemoState((prev) => ({ ...prev, attestationReport: data.report, currentStep: 6 }));
      updateStep(6, { status: "completed", data: data.report });
      toast({ title: "Report Generated", description: "Full attestation report ready for export" });
    },
    onError: (error: any) => {
      updateStep(6, { status: "error", error: error.message });
    },
  });

  const isAnyLoading =
    createSessionMutation.isPending ||
    captureSnapshotMutation.isPending ||
    generateMerkleTreeMutation.isPending ||
    publishOnChainMutation.isPending ||
    auditorSignMutation.isPending ||
    generateReportMutation.isPending;

  const startDemo = () => {
    setDemoState({
      sessionId: null,
      tokenConfig: null,
      snapshot: null,
      merkleTree: null,
      publication: null,
      auditorSignature: null,
      attestationReport: null,
      currentStep: 1,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
    });
    updateStep(1, { status: "in_progress" });
    createSessionMutation.mutate();
  };

  const runNextStep = () => {
    const nextStep = demoState.currentStep + 1;
    if (nextStep > 6) return;

    updateStep(nextStep, { status: "in_progress" });

    switch (nextStep) {
      case 2:
        captureSnapshotMutation.mutate();
        break;
      case 3:
        generateMerkleTreeMutation.mutate();
        break;
      case 4:
        publishOnChainMutation.mutate();
        break;
      case 5:
        auditorSignMutation.mutate();
        break;
      case 6:
        generateReportMutation.mutate();
        break;
    }
  };

  const downloadAttestation = () => {
    if (!demoState.attestationReport) return;

    const report = demoState.attestationReport;
    const content = `
STABLECOIN RESERVE ATTESTATION REPORT
=====================================
Generated: ${new Date().toISOString()}
Attestation ID: ${report.attestationId || demoState.sessionId}

TOKEN INFORMATION
-----------------
Name: ${demoState.tokenConfig?.stablecoinName}
Symbol: ${demoState.tokenConfig?.stablecoinSymbol}
Type: ${demoState.tokenConfig?.tokenType}
Total Supply: ${demoState.tokenConfig?.totalSupply?.toLocaleString()}
Issuer: ${demoState.tokenConfig?.issuer}

RESERVE SUMMARY
---------------
Total Reserves: ${demoState.snapshot?.totalReserves?.toLocaleString()} EUR
Backing Ratio: ${demoState.snapshot?.backingRatio}%
Asset Count: ${demoState.snapshot?.assets?.length}

MERKLE TREE
-----------
Root Hash: ${demoState.merkleTree?.root}
Tree Depth: ${demoState.merkleTree?.depth}
Leaf Nodes: ${demoState.merkleTree?.leafCount}
Algorithm: SHA-256

ON-CHAIN PUBLICATION
--------------------
Transaction Hash: ${demoState.publication?.transactionHash}
Block Number: ${demoState.publication?.blockNumber}
Block Hash: ${demoState.publication?.blockHash}
Timestamp: ${demoState.publication?.timestamp}
Network: Ethereum Mainnet

AUDITOR CERTIFICATION
---------------------
Auditor: ${demoState.auditorSignature?.auditorName}
Firm: ${demoState.auditorSignature?.firmName}
License: ${demoState.auditorSignature?.license}
Signature: ${demoState.auditorSignature?.signature}
Signed At: ${demoState.auditorSignature?.signedAt}

RESERVE ASSETS
--------------
${demoState.snapshot?.assets
  ?.map(
    (a: any, i: number) =>
      `${i + 1}. ${a.type} - ${a.currency} ${a.amount?.toLocaleString()} @ ${a.custodian} (${a.liquidityTier} liquidity)`,
  )
  .join("\n")}

VERIFICATION
------------
This attestation can be independently verified by:
1. Computing the Merkle root from the reserve positions
2. Comparing against the on-chain published hash
3. Validating the auditor's cryptographic signature

Merkle Root: ${demoState.merkleTree?.root}

---
This document was generated by Halogate MiCA Compliance Platform
 `.trim();

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attestation-${demoState.tokenConfig?.stablecoinSymbol}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast({ title: "Report Downloaded", description: "Attestation report saved" });
  };

  const progressValue = (demoState.steps.filter((s) => s.status === "completed").length / 6) * 100;
  const isComplete = demoState.currentStep === 6 && demoState.steps[5]?.status === "completed";

  const getStepIcon = (step: number) => {
    switch (step) {
      case 1:
        return <Coins className="h-4 w-4" />;
      case 2:
        return <Database className="h-4 w-4" />;
      case 3:
        return <GitBranch className="h-4 w-4" />;
      case 4:
        return <Link2 className="h-4 w-4" />;
      case 5:
        return <FileSignature className="h-4 w-4" />;
      case 6:
        return <FileCheck className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const renderStepContent = (step: DemoStep) => {
    switch (step.step) {
      case 2:
        if (step.status === "completed" && demoState.snapshot?.assets) {
          return <ReserveBreakdown assets={demoState.snapshot.assets} />;
        }
        break;
      case 3:
        if (step.status === "completed" && demoState.merkleTree) {
          return <MerkleTreeVisualization tree={demoState.merkleTree} />;
        }
        break;
      case 4:
        if (step.status === "completed" && demoState.publication) {
          return (
            <div className="space-y-3">
              {" "}
              <div className="flex items-center gap-2 mb-2">
                {" "}
                <Send className="h-4 w-4 text-blue-400" />{" "}
                <span className="text-sm font-medium">On-Chain Publication</span>{" "}
              </div>{" "}
              <div className="p-3 bg-zinc-900 rounded-md space-y-2">
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm text-muted-foreground">Transaction Hash</span>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <span className="font-mono text-xs text-emerald-400">
                      {" "}
                      {demoState.publication.transactionHash?.substring(0, 20)}...
                    </span>{" "}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2"
                      data-testid="button-view-tx"
                    >
                      {" "}
                      <ExternalLink className="h-3 w-3" />{" "}
                    </Button>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm text-muted-foreground">Block Number</span>{" "}
                  <span className="font-mono text-sm">
                    #{demoState.publication.blockNumber}
                  </span>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm text-muted-foreground">Gas Used</span>{" "}
                  <span className="font-mono text-sm">
                    {demoState.publication.gasUsed?.toLocaleString()}
                  </span>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm text-muted-foreground">Network</span>{" "}
                  <Badge
                    variant="outline"
                    className="bg-blue-500/10 text-blue-400 border-blue-500/30"
                  >
                    {" "}
                    {demoState.publication.network}
                  </Badge>{" "}
                </div>{" "}
              </div>{" "}
            </div>
          );
        }
        break;
      case 5:
        if (step.status === "completed" && demoState.auditorSignature) {
          return (
            <div className="space-y-3">
              {" "}
              <div className="flex items-center gap-2 mb-2">
                {" "}
                <User className="h-4 w-4 text-purple-400" />{" "}
                <span className="text-sm font-medium">Auditor Certification</span>{" "}
              </div>{" "}
              <div className="p-3 bg-zinc-900 rounded-md space-y-2">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="h-10 w-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                    {" "}
                    <User className="h-5 w-5 text-purple-400" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <div className="font-medium">{demoState.auditorSignature.auditorName}</div>{" "}
                    <div className="text-sm text-muted-foreground">
                      {demoState.auditorSignature.firmName}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="pt-2 border-t border-zinc-800 mt-2 space-y-1">
                  {" "}
                  <div className="text-xs text-muted-foreground">
                    License: {demoState.auditorSignature.license}
                  </div>{" "}
                  <div className="text-xs font-mono text-emerald-400 break-all">
                    {" "}
                    Sig: {demoState.auditorSignature.signature?.substring(0, 40)}...
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </div>
          );
        }
        break;
    }
    return null;
  };

  return (
    <div className="space-y-6" data-testid="page-stablecoin-reserve-demo">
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
            <h1 className="text-2xl font-semibold" data-testid="title-stablecoin-reserve-demo">
              {" "}
              Stablecoin Reserve Attestation Demo
            </h1>{" "}
            <p className="text-muted-foreground mt-1">
              Interactive demonstration of Halogate's proof-of-reserves verification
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
            onClick={() => {
              setDemoState({
                sessionId: null,
                tokenConfig: null,
                snapshot: null,
                merkleTree: null,
                publication: null,
                auditorSignature: null,
                attestationReport: null,
                currentStep: 0,
                steps: DEMO_STEPS.map((s) => ({ ...s })),
              });
              setTokenType("EMT");
              setTokenSymbol("EURH");
              setTokenSupply("50000000");
              setTokenIssuer("EuroStable AG");
            }}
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
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <div className="h-10 w-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
              {" "}
              <Shield className="h-5 w-5 text-emerald-400" />{" "}
            </div>{" "}
            <div>
              {" "}
              <CardTitle>Reserve Verification Wizard</CardTitle>{" "}
              <CardDescription>
                Walk through the complete proof-of-reserves attestation
              </CardDescription>{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-6">
          {" "}
          <SampleDataBanner
            message="This demo uses sample data for illustration. No real data is created or stored."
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
                <div className="flex flex-col items-center gap-1 min-w-[70px]">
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
                    className={`h-4 w-4 mx-1 ${step.status === "completed" ? "text-emerald-400" : "text-zinc-700"}`}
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
                      <Play className="h-8 w-8 text-emerald-400" />{" "}
                    </div>{" "}
                    <div className="text-center">
                      {" "}
                      <h3 className="font-semibold text-lg">Configure Your Stablecoin</h3>{" "}
                      <p className="text-muted-foreground text-sm mt-1">
                        Set up the token parameters to begin the
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="token-type">Token Type</Label>{" "}
                      <Select value={tokenType} onValueChange={setTokenType}>
                        {" "}
                        <SelectTrigger id="token-type" data-testid="select-token-type">
                          {" "}
                          <SelectValue placeholder="Select type" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="EMT">EMT (E-Money Token)</SelectItem>{" "}
                          <SelectItem value="ART">ART (Asset-Referenced)</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="token-symbol">Token Symbol</Label>{" "}
                      <Input
                        id="token-symbol"
                        value={tokenSymbol}
                        onChange={(e) => setTokenSymbol(e.target.value.toUpperCase())}
                        placeholder="e.g. EURH"
                        maxLength={6}
                        data-testid="input-token-symbol"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="token-supply">Total Supply</Label>{" "}
                      <Input
                        id="token-supply"
                        type="number"
                        value={tokenSupply}
                        onChange={(e) => setTokenSupply(e.target.value)}
                        placeholder="50000000"
                        data-testid="input-token-supply"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="token-issuer">Issuer Name</Label>{" "}
                      <Input
                        id="token-issuer"
                        value={tokenIssuer}
                        onChange={(e) => setTokenIssuer(e.target.value)}
                        placeholder="e.g. EuroStable AG"
                        data-testid="input-token-issuer"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex justify-center">
                    {" "}
                    <Button
                      onClick={startDemo}
                      size="lg"
                      className="gap-2"
                      disabled={!tokenSymbol || !tokenSupply}
                      data-testid="button-start-demo"
                    >
                      {" "}
                      <Zap className="h-4 w-4" /> Start Verification Demo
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
                      s.status === "completed" ||
                      s.status === "in_progress" ||
                      s.status === "error",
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
                      <CardContent className="pt-0 space-y-4">
                        {" "}
                        {renderStepContent(step)}
                        {step.data && !renderStepContent(step) && (
                          <CodeBlock
                            data={step.data}
                            title={`step_${step.step}_${step.name.toLowerCase().replace(/\s+/g, "_")}.json`}
                          />
                        )}
                        {step.error && (
                          <div className="p-3 bg-red-950/30 rounded-md border border-red-500/30 text-red-400 text-sm font-mono">
                            {" "}
                            Error: {step.error}
                          </div>
                        )}
                      </CardContent>{" "}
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
                {isComplete && (
                  <Card
                    className="border-2 border-emerald-500/50 bg-gradient-to-br from-emerald-950/30 to-zinc-900"
                    data-testid="card-completion"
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
                            Attestation Complete
                          </CardTitle>{" "}
                          <CardDescription>
                            Proof-of-reserves verified and published on-chain
                          </CardDescription>{" "}
                        </div>{" "}
                      </div>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-4">
                      {" "}
                      <div className="grid md:grid-cols-3 gap-4">
                        {" "}
                        <div className="space-y-1 p-3 bg-zinc-900 rounded-md">
                          {" "}
                          <div className="text-xs text-muted-foreground">Backing Ratio</div>{" "}
                          <div className="text-2xl font-bold text-emerald-400">
                            {demoState.snapshot?.backingRatio}%
                          </div>{" "}
                        </div>{" "}
                        <div className="space-y-1 p-3 bg-zinc-900 rounded-md">
                          {" "}
                          <div className="text-xs text-muted-foreground">Total Reserves</div>{" "}
                          <div className="text-2xl font-bold">
                            EUR {(demoState.snapshot?.totalReserves / 1e6)?.toFixed(2)}M
                          </div>{" "}
                        </div>{" "}
                        <div className="space-y-1 p-3 bg-zinc-900 rounded-md">
                          {" "}
                          <div className="text-xs text-muted-foreground">Block Number</div>{" "}
                          <div className="text-2xl font-bold font-mono">
                            #{demoState.publication?.blockNumber}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex flex-wrap gap-2 justify-center pt-4">
                        {" "}
                        <Button
                          onClick={downloadAttestation}
                          className="gap-2"
                          data-testid="button-download-report"
                        >
                          {" "}
                          <Download className="h-4 w-4" /> Download Attestation Report
                        </Button>{" "}
                        <Button
                          variant="outline"
                          className="gap-2"
                          data-testid="button-view-explorer"
                        >
                          {" "}
                          <ExternalLink className="h-4 w-4" /> View on Explorer
                        </Button>{" "}
                        <Button
                          variant="outline"
                          className="gap-2"
                          onClick={() => {
                            setDemoState({
                              sessionId: null,
                              tokenConfig: null,
                              snapshot: null,
                              merkleTree: null,
                              publication: null,
                              auditorSignature: null,
                              attestationReport: null,
                              currentStep: 0,
                              steps: DEMO_STEPS.map((s) => ({ ...s })),
                            });
                          }}
                          data-testid="button-restart-demo"
                        >
                          {" "}
                          <Play className="h-4 w-4" /> Run Again
                        </Button>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                )}
              </div>
            )}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg flex items-center gap-2">
            {" "}
            <FileText className="h-5 w-5" /> About This Demo
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent className="prose prose-sm dark:prose-invert max-w-none">
          {" "}
          <p className="text-muted-foreground">
            This demonstration showcases Halogate's proof-of-reserves verification
          </p>{" "}
          <ul className="text-sm text-muted-foreground space-y-1">
            {" "}
            <li>SHA-256 Merkle tree generation from reserve positions</li>{" "}
            <li>Simulated on-chain hash publication to Ethereum</li>{" "}
            <li>Third-party auditor cryptographic signature verification</li>{" "}
            <li>Exportable attestation reports for regulatory compliance</li>{" "}
            <li>User-verifiable Merkle proofs for individual holdings</li>{" "}
          </ul>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
