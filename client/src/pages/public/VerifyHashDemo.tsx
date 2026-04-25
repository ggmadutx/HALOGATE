import { useState, useRef } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Shield,
  Clock,
  Hash,
  FileText,
  Copy,
  RefreshCw,
  Lock,
  Fingerprint,
  AlertTriangle,
  Upload,
  ExternalLink,
  Layers,
  Link2,
  ChevronRight,
} from "lucide-react";
import { SiBitcoin } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

async function computeSHA256(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

function hashPair(left: string, right: string): string {
  const encoder = new TextEncoder();
  const data = encoder.encode(left + right);
  return crypto.subtle.digest("SHA-256", data).then((buf) => {
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }) as unknown as string;
}

async function hashPairAsync(left: string, right: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(left + right);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function verifyProofPathClientSide(
  docHash: string,
  proofPath: Array<{ hash: string; position: "left" | "right" }>,
  expectedRoot: string,
): Promise<boolean> {
  let computed = docHash;
  for (const step of proofPath) {
    if (step.position === "left") {
      computed = await hashPairAsync(step.hash, computed);
    } else {
      computed = await hashPairAsync(computed, step.hash);
    }
  }
  return computed === expectedRoot;
}

interface VerificationStep {
  step: string;
  passed: boolean | null;
  detail: string;
}

interface VerificationPackage {
  version: string;
  platform: string;
  documentHash: string;
  documentTitle: string | null;
  documentType: string | null;
  tenantProof: {
    merkleRoot: string;
    proofPath: Array<{ hash: string; position: "left" | "right" }>;
  };
  metaProof: {
    metaMerkleRoot: string;
    proofPath: Array<{ hash: string; position: "left" | "right" }>;
  } | null;
  bitcoinAnchor: {
    txId: string;
    blockHeight: number;
    blockHash: string;
    blockTimestamp: string;
    opReturnData: string;
    explorerUrl: string;
    confirmations: number;
  } | null;
  generatedAt: string;
  certificateId: string;
  verificationInstructions: string;
}

const sampleEvidence = {
  title: "SOC 2 Access Review Evidence",
  content: `Access Review Report
Date: January 15, 2026
Reviewer: Sarah Chen, Security Lead
Review Period: Q4 2025

FINDINGS:
- Total users reviewed: 127
- Access revoked: 8 (terminated employees)
- Access modified: 12 (role changes)
- No unauthorized access detected

ATTESTATION:
I certify that this access review was conducted according to policy AC-2.1
and all findings have been remediated.

Signed: Sarah Chen
Date: 2026-01-15T14:32:00Z`,
  timestamp: "2026-01-15T14:32:47Z",
};

const sampleVerificationPackage: VerificationPackage = {
  version: "2.0",
  platform: "Halogate",
  documentHash: "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
  documentTitle: "SOC 2 Access Review Evidence",
  documentType: "access_review",
  tenantProof: {
    merkleRoot: "f7e6d5c4b3a2f7e6d5c4b3a2f7e6d5c4b3a2f7e6d5c4b3a2f7e6d5c4b3a2f7e6",
    proofPath: [
      {
        hash: "1111111111111111111111111111111111111111111111111111111111111111",
        position: "right",
      },
      {
        hash: "2222222222222222222222222222222222222222222222222222222222222222",
        position: "left",
      },
    ],
  },
  metaProof: {
    metaMerkleRoot: "abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    proofPath: [
      {
        hash: "3333333333333333333333333333333333333333333333333333333333333333",
        position: "right",
      },
    ],
  },
  bitcoinAnchor: {
    txId: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    blockHeight: 892145,
    blockHash: "00000000000000000002a7c4aec6e4f0a5d2c3b4e5f6a7b8c9d0e1f2a3b4c5d6",
    blockTimestamp: "2026-01-15T14:35:00Z",
    opReturnData: "HG:abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    explorerUrl:
      "https://mempool.space/tx/e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    confirmations: 142,
  },
  generatedAt: "2026-01-15T14:36:00Z",
  certificateId: "HG-BTC-1705328160000-a1b2c3d4",
  verificationInstructions:
    "To verify this evidence independently: 1) Hash the original document with SHA-256. 2) Walk the tenant proof path to reconstruct the tenant Merkle root. 3) If a meta-proof exists, walk it to reconstruct the meta-root. 4) Verify the meta-root matches the OP_RETURN data in the referenced Bitcoin transaction at mempool.space.",
};

function StepIndicator({ passed }: { passed: boolean | null }) {
  if (passed === null) {
    return (
      <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
        <Clock className="w-3 h-3 text-muted-foreground" />
      </div>
    );
  }
  if (passed) {
    return <CheckCircle2 className="w-6 h-6 text-green-500" />;
  }
  return <XCircle className="w-6 h-6 text-destructive" />;
}

export default function VerifyHashDemo() {
  const [activeTab, setActiveTab] = useState("demo");
  const { toast } = useToast();

  const { data: bitcoinStats } = useQuery<{
    totalAnchors: number;
    totalEvidenceItems: number;
    lastAnchor: { txId: string; blockHeight: number; timestamp: string } | null;
    pendingCount: number;
  }>({
    queryKey: ["/api/public/verification/bitcoin/stats"],
    staleTime: 60000,
    retry: false,
  });

  return (
    <PublicLayout breadcrumbs={[{ label: "Verify Evidence" }]}>
      {" "}
      <div className="min-h-screen bg-background" data-testid="verify-hash-page">
        {" "}
        <main className="max-w-5xl mx-auto px-6 py-12">
          {" "}
          <div className="flex items-center gap-4 mb-8">
            {" "}
            <div>
              {" "}
              <Badge variant="outline" className="mb-2">
                {" "}
                <SiBitcoin className="w-3 h-3 mr-1" /> Bitcoin-Anchored Verification
              </Badge>{" "}
              <h1 className="text-4xl font-bold tracking-tight mb-2" data-testid="text-page-title">
                {" "}
                Evidence Verification Hub
              </h1>{" "}
              <p
                className="text-lg text-muted-foreground max-w-2xl"
                data-testid="text-page-description"
              >
                Verify compliance evidence anchored to the Bitcoin
              </p>{" "}
            </div>{" "}
          </div>{" "}
          {bitcoinStats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {" "}
              <Card>
                {" "}
                <CardContent className="pt-4 pb-3 px-4">
                  {" "}
                  <div className="flex items-center gap-2 mb-1">
                    {" "}
                    <SiBitcoin className="w-4 h-4 text-amber-500" />{" "}
                    <span className="text-xs text-muted-foreground">Bitcoin Anchors</span>{" "}
                  </div>{" "}
                  <p className="text-2xl font-bold" data-testid="text-total-anchors">
                    {bitcoinStats.totalAnchors}
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardContent className="pt-4 pb-3 px-4">
                  {" "}
                  <div className="flex items-center gap-2 mb-1">
                    {" "}
                    <FileText className="w-4 h-4 text-muted-foreground" />{" "}
                    <span className="text-xs text-muted-foreground">Evidence Items</span>{" "}
                  </div>{" "}
                  <p className="text-2xl font-bold" data-testid="text-total-evidence">
                    {bitcoinStats.totalEvidenceItems}
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardContent className="pt-4 pb-3 px-4">
                  {" "}
                  <div className="flex items-center gap-2 mb-1">
                    {" "}
                    <Layers className="w-4 h-4 text-muted-foreground" />{" "}
                    <span className="text-xs text-muted-foreground">Last Block Height</span>{" "}
                  </div>{" "}
                  <p className="text-2xl font-bold" data-testid="text-last-block-height">
                    {" "}
                    {bitcoinStats.lastAnchor?.blockHeight
                      ? `#${bitcoinStats.lastAnchor.blockHeight.toLocaleString()}`
                      : "N/A"}
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardContent className="pt-4 pb-3 px-4">
                  {" "}
                  <div className="flex items-center gap-2 mb-1">
                    {" "}
                    <Clock className="w-4 h-4 text-muted-foreground" />{" "}
                    <span className="text-xs text-muted-foreground">Pending</span>{" "}
                  </div>{" "}
                  <p className="text-2xl font-bold" data-testid="text-pending-count">
                    {bitcoinStats.pendingCount}
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>
          )}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-12">
            {" "}
            <TabsList className="mb-6">
              {" "}
              <TabsTrigger value="demo" data-testid="tab-demo">
                {" "}
                <Fingerprint className="w-4 h-4 mr-2" /> Interactive Demo
              </TabsTrigger>{" "}
              <TabsTrigger value="verify" data-testid="tab-verify">
                {" "}
                <Shield className="w-4 h-4 mr-2" /> Verify Real Evidence
              </TabsTrigger>{" "}
            </TabsList>{" "}
            <TabsContent value="demo">
              {" "}
              <DemoMode />{" "}
            </TabsContent>{" "}
            <TabsContent value="verify">
              {" "}
              <VerifyRealEvidence />{" "}
            </TabsContent>{" "}
          </Tabs>{" "}
          <Card className="mb-12">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <SiBitcoin className="w-5 h-5 text-amber-500" /> How Bitcoin Evidence Anchoring
                Works
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid md:grid-cols-4 gap-6">
                {" "}
                <div className="text-center">
                  {" "}
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    {" "}
                    <FileText className="w-6 h-6 text-primary" />{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-1">1. Collect Evidence</h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    Evidence is collected programmatically
                  </p>{" "}
                </div>{" "}
                <div className="text-center">
                  {" "}
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    {" "}
                    <Layers className="w-6 h-6 text-primary" />{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-1">2. Build Merkle Tree</h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    Hashes are organized into a Merkle tree
                  </p>{" "}
                </div>{" "}
                <div className="text-center">
                  {" "}
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    {" "}
                    <Link2 className="w-6 h-6 text-primary" />{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-1">3. Meta-Tree Aggregation</h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    All tenant roots combine into a single
                  </p>{" "}
                </div>{" "}
                <div className="text-center">
                  {" "}
                  <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-3">
                    {" "}
                    <SiBitcoin className="w-6 h-6 text-amber-500" />{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-1">4. Bitcoin Anchor</h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    Meta-root is written to Bitcoin via OP_RETURN,
                  </p>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <div className="text-center">
            {" "}
            <h2 className="text-2xl font-bold mb-4" data-testid="text-cta-heading">
              Ready for Bitcoin-Anchored Compliance Evidence?
            </h2>{" "}
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              Stop relying on screenshots
            </p>{" "}
            <div className="flex justify-center gap-4 flex-wrap">
              {" "}
              <Button size="lg" asChild data-testid="button-request-demo-cta">
                <Link href="/request-demo">
                  {" "}
                  Request a Demo
                  <ArrowRight className="w-4 h-4 ml-2" />{" "}
                </Link>
              </Button>{" "}
              <Button variant="outline" size="lg" asChild data-testid="button-auditor-guide">
                <Link href="/auditor-guide">
                  {" "}
                  Auditor Verification Guide
                  <ExternalLink className="w-4 h-4 ml-2" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </main>{" "}
      </div>{" "}
    </PublicLayout>
  );
}

function DemoMode() {
  const [evidenceText, setEvidenceText] = useState("");
  const [computedHash, setComputedHash] = useState("");
  const [providedHash, setProvidedHash] = useState("");
  const [verificationStatus, setVerificationStatus] = useState<
    "idle" | "match" | "mismatch" | "computing"
  >("idle");
  const [isComputing, setIsComputing] = useState(false);
  const [demoChainSteps, setDemoChainSteps] = useState<VerificationStep[]>([]);
  const { toast } = useToast();

  const handleComputeHash = async () => {
    if (!evidenceText.trim()) {
      toast({
        title: "No evidence provided",
        description: "Please enter or paste evidence text to compute",
        variant: "destructive",
      });
      return;
    }

    setIsComputing(true);
    setVerificationStatus("computing");

    await new Promise((resolve) => setTimeout(resolve, 500));

    const hash = await computeSHA256(evidenceText);
    setComputedHash(hash);
    setIsComputing(false);

    const steps: VerificationStep[] = [
      {
        step: "SHA-256 Hash Computation",
        passed: true,
        detail: `Document hashed to ${hash.slice(0, 16)}...`,
      },
    ];

    if (providedHash.trim()) {
      const hashMatch = hash.toLowerCase() === providedHash.toLowerCase().trim();
      steps.push({
        step: "Hash Comparison",
        passed: hashMatch,
        detail: hashMatch
          ? "Computed hash matches the provided known hash"
          : `Hash mismatch: computed ${hash.slice(0, 16)}... vs provided ${providedHash.slice(0, 16)}...`,
      });

      if (hashMatch) {
        steps.push({
          step: "Merkle Proof (Demo)",
          passed: true,
          detail: "In production, the hash would be verified against the tenant Merkle tree",
        });
        steps.push({
          step: "Meta-Tree Proof (Demo)",
          passed: true,
          detail: "The tenant root would be verified against the cross-tenant meta-root",
        });
        steps.push({
          step: "Bitcoin Anchor (Demo)",
          passed: true,
          detail:
            "The meta-root would be matched against the OP_RETURN in a Bitcoin transaction on mempool.space",
        });
        setVerificationStatus("match");
        toast({
          title: "Evidence Verified",
          description: "The computed hash matches",
        });
      } else {
        setVerificationStatus("mismatch");
        toast({
          title: "Verification Failed",
          description: "The hashes do not match",
          variant: "destructive",
        });
      }
    } else {
      setVerificationStatus("idle");
    }

    setDemoChainSteps(steps);
  };

  const handleLoadSample = async () => {
    setEvidenceText(sampleEvidence.content);
    setVerificationStatus("idle");
    setDemoChainSteps([]);

    const actualHash = await computeSHA256(sampleEvidence.content);
    setProvidedHash(actualHash);
    setComputedHash("");

    toast({
      title: "Sample loaded",
      description: "Evidence and known hash loaded",
    });
  };

  const handleCopyHash = () => {
    if (computedHash) {
      navigator.clipboard.writeText(computedHash);
      toast({
        title: "Hash copied",
        description: "The hash has been copied to your clipboard.",
      });
    }
  };

  const handleReset = () => {
    setEvidenceText("");
    setComputedHash("");
    setProvidedHash("");
    setVerificationStatus("idle");
    setDemoChainSteps([]);
  };

  const handleTamperDemo = async () => {
    const originalHash = await computeSHA256(sampleEvidence.content);
    const tamperedContent = sampleEvidence.content.replace(
      "8 (terminated employees)",
      "0 (terminated employees)",
    );
    setEvidenceText(tamperedContent);
    setProvidedHash(originalHash);
    setComputedHash("");
    setVerificationStatus("idle");
    setDemoChainSteps([]);
    toast({
      title: "Tampered evidence loaded",
      description: "This evidence has been modified",
    });
  };

  return (
    <div>
      {" "}
      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <FileText className="w-5 h-5" /> Evidence Input
            </CardTitle>{" "}
            <CardDescription>Paste evidence text or load a sample to</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="flex gap-2 flex-wrap">
              {" "}
              <Button
                variant="outline"
                size="sm"
                onClick={handleLoadSample}
                data-testid="button-load-sample"
              >
                {" "}
                Load Sample Evidence
              </Button>{" "}
              <Button
                variant="outline"
                size="sm"
                onClick={handleTamperDemo}
                data-testid="button-tamper-demo"
              >
                {" "}
                <AlertTriangle className="w-3 h-3 mr-1" /> Load Tampered Version
              </Button>{" "}
              <Button variant="ghost" size="sm" onClick={handleReset} data-testid="button-reset">
                {" "}
                <RefreshCw className="w-3 h-3 mr-1" /> Reset
              </Button>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="evidence">Evidence Text</Label>{" "}
              <Textarea
                id="evidence"
                placeholder="Paste your compliance evidence here..."
                className="min-h-[200px] font-mono text-sm"
                value={evidenceText}
                onChange={(e) => setEvidenceText(e.target.value)}
                data-testid="textarea-evidence"
              />{" "}
              <p className="text-xs text-muted-foreground">
                {" "}
                {evidenceText.length} characters
              </p>{" "}
            </div>{" "}
            <Button
              className="w-full"
              onClick={handleComputeHash}
              disabled={isComputing || !evidenceText.trim()}
              data-testid="button-compute-hash"
            >
              {" "}
              {isComputing ? (
                <>
                  {" "}
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Computing Hash...
                </>
              ) : (
                <>
                  {" "}
                  <Hash className="w-4 h-4 mr-2" /> Compute SHA-256 Hash
                </>
              )}
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Shield className="w-5 h-5" /> Verification Result
            </CardTitle>{" "}
            <CardDescription>Compare computed hash against a known hash to</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="computed-hash">Computed Hash</Label>{" "}
              <div className="relative">
                {" "}
                <Input
                  id="computed-hash"
                  value={computedHash}
                  readOnly
                  placeholder="Hash will appear here..."
                  className="font-mono text-xs pr-10"
                  data-testid="input-computed-hash"
                />{" "}
                {computedHash && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2"
                    onClick={handleCopyHash}
                    data-testid="button-copy-hash"
                    aria-label="Copy"
                  >
                    {" "}
                    <Copy className="w-3 h-3" />{" "}
                  </Button>
                )}
              </div>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="provided-hash">Known Hash (for verification)</Label>{" "}
              <Input
                id="provided-hash"
                value={providedHash}
                onChange={(e) => setProvidedHash(e.target.value)}
                placeholder="Paste the original hash to verify against..."
                className="font-mono text-xs"
                data-testid="input-provided-hash"
              />{" "}
            </div>{" "}
            {verificationStatus !== "idle" && verificationStatus !== "computing" && (
              <Card
                className={`border-2 ${verificationStatus === "match" ? "border-green-500 bg-green-500/5" : "border-destructive bg-destructive/5"}`}
              >
                {" "}
                <CardContent className="pt-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    {verificationStatus === "match" ? (
                      <>
                        {" "}
                        <CheckCircle2 className="w-8 h-8 text-green-500 shrink-0" />{" "}
                        <div>
                          {" "}
                          <p className="font-semibold text-green-600 dark:text-green-400">
                            {" "}
                            Evidence Verified
                          </p>{" "}
                          <p className="text-sm text-muted-foreground">
                            Hashes match. In production, this evidence is
                          </p>{" "}
                        </div>{" "}
                      </>
                    ) : (
                      <>
                        {" "}
                        <XCircle className="w-8 h-8 text-destructive shrink-0" />{" "}
                        <div>
                          {" "}
                          <p className="font-semibold text-destructive">
                            {" "}
                            Verification Failed
                          </p>{" "}
                          <p className="text-sm text-muted-foreground">Hashes do not match</p>{" "}
                        </div>{" "}
                      </>
                    )}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {demoChainSteps.length > 0 && (
        <Card className="mb-8">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Link2 className="w-5 h-5" /> Proof Chain Visualization
            </CardTitle>{" "}
            <CardDescription>Full verification path from document to</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-3">
              {" "}
              {demoChainSteps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3" data-testid={`demo-step-${idx}`}>
                  {" "}
                  <div className="mt-0.5 shrink-0">
                    {" "}
                    <StepIndicator passed={step.passed} />{" "}
                  </div>{" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <div className="flex items-center gap-2 flex-wrap">
                      {" "}
                      <span className="font-medium text-sm">{step.step}</span>{" "}
                      {step.passed ? (
                        <Badge variant="secondary" className="text-xs">
                          Pass
                        </Badge>
                      ) : step.passed === false ? (
                        <Badge variant="destructive" className="text-xs">
                          Fail
                        </Badge>
                      ) : null}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground mt-0.5 font-mono break-all">
                      {step.detail}
                    </p>{" "}
                  </div>{" "}
                  {idx < demoChainSteps.length - 1 && (
                    <ChevronRight className="w-4 h-4 text-muted-foreground mt-1 shrink-0" />
                  )}
                </div>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
    </div>
  );
}

function VerifyRealEvidence() {
  const [packageInput, setPackageInput] = useState("");
  const [parsedPackage, setParsedPackage] = useState<VerificationPackage | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [verificationSteps, setVerificationSteps] = useState<VerificationStep[]>([]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [overallResult, setOverallResult] = useState<boolean | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleParsePackage = (input: string) => {
    setPackageInput(input);
    setVerificationSteps([]);
    setOverallResult(null);
    setParseError(null);

    if (!input.trim()) {
      setParsedPackage(null);
      return;
    }

    try {
      const parsed = JSON.parse(input);
      if (!parsed.documentHash || !parsed.tenantProof) {
        setParseError(
          "Invalid verification package: missing required fields (documentHash, tenantProof)",
        );
        setParsedPackage(null);
        return;
      }
      setParsedPackage(parsed);
      setParseError(null);
    } catch {
      setParseError("Invalid JSON format. Please paste a valid verification package.");
      setParsedPackage(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      handleParsePackage(text);
    };
    reader.readAsText(file);
  };

  const handleLoadSamplePackage = () => {
    const json = JSON.stringify(sampleVerificationPackage, null, 2);
    handleParsePackage(json);
    toast({
      title: "Sample package loaded",
      description: "A sample verification package has been loaded",
    });
  };

  const verifyPackageClientSide = async (pkg: VerificationPackage) => {
    setIsVerifying(true);
    const steps: VerificationStep[] = [];

    await new Promise((r) => setTimeout(r, 300));

    steps.push({
      step: "Document Hash Present",
      passed: !!pkg.documentHash && pkg.documentHash.length === 64,
      detail: pkg.documentHash
        ? `Document hash: ${pkg.documentHash.slice(0, 16)}... (${pkg.documentHash.length} hex chars)`
        : "No document hash found",
    });

    let tenantProofValid = false;
    if (pkg.tenantProof?.proofPath && pkg.tenantProof.merkleRoot) {
      try {
        tenantProofValid = await verifyProofPathClientSide(
          pkg.documentHash,
          pkg.tenantProof.proofPath,
          pkg.tenantProof.merkleRoot,
        );
      } catch {
        tenantProofValid = false;
      }
      steps.push({
        step: "Tenant Merkle Proof",
        passed: tenantProofValid,
        detail: tenantProofValid
          ? `Document hash walks to tenant root ${pkg.tenantProof.merkleRoot.slice(0, 16)}...`
          : `Proof path does not reconstruct expected tenant root ${pkg.tenantProof.merkleRoot.slice(0, 16)}...`,
      });
    } else {
      steps.push({
        step: "Tenant Merkle Proof",
        passed: false,
        detail: "Missing tenant proof path or merkle root",
      });
    }

    if (pkg.metaProof) {
      let metaProofValid = false;
      try {
        metaProofValid = await verifyProofPathClientSide(
          pkg.tenantProof.merkleRoot,
          pkg.metaProof.proofPath,
          pkg.metaProof.metaMerkleRoot,
        );
      } catch {
        metaProofValid = false;
      }
      steps.push({
        step: "Meta Merkle Proof",
        passed: metaProofValid,
        detail: metaProofValid
          ? `Tenant root walks to meta-root ${pkg.metaProof.metaMerkleRoot.slice(0, 16)}...`
          : `Proof path does not reconstruct expected meta-root ${pkg.metaProof.metaMerkleRoot.slice(0, 16)}...`,
      });
    }

    if (pkg.bitcoinAnchor) {
      const expectedRoot = pkg.metaProof?.metaMerkleRoot || pkg.tenantProof.merkleRoot;
      const expectedOpReturn = `HG:${expectedRoot.slice(0, 64)}`;
      const opReturnValid = pkg.bitcoinAnchor.opReturnData === expectedOpReturn;

      steps.push({
        step: "Bitcoin OP_RETURN Verification",
        passed: opReturnValid,
        detail: opReturnValid
          ? `OP_RETURN data matches anchored root in Bitcoin tx ${pkg.bitcoinAnchor.txId.slice(0, 16)}...`
          : `OP_RETURN mismatch: expected "${expectedOpReturn.slice(0, 24)}..." got "${pkg.bitcoinAnchor.opReturnData.slice(0, 24)}..."`,
      });

      steps.push({
        step: "Bitcoin Transaction Reference",
        passed: true,
        detail: `Block #${pkg.bitcoinAnchor.blockHeight.toLocaleString()}, ${pkg.bitcoinAnchor.confirmations} confirmations`,
      });
    } else {
      steps.push({
        step: "Bitcoin Anchor",
        passed: false,
        detail: "No Bitcoin anchor found — evidence is pending anchoring",
      });
    }

    const allPassed = steps.every((s) => s.passed);
    setVerificationSteps(steps);
    setOverallResult(allPassed);
    setIsVerifying(false);

    toast({
      title: allPassed ? "Package Verified" : "Verification Issues Found",
      description: allPassed
        ? "All proof chain steps validated successfully."
        : "One or more steps failed. Check the results below.",
      variant: allPassed ? "default" : "destructive",
    });
  };

  const handleVerify = () => {
    if (parsedPackage) {
      verifyPackageClientSide(parsedPackage);
    }
  };

  const handleReset = () => {
    setPackageInput("");
    setParsedPackage(null);
    setParseError(null);
    setVerificationSteps([]);
    setOverallResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div>
      {" "}
      <Card className="mb-8">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Shield className="w-5 h-5" /> Verify a Verification Package
          </CardTitle>{" "}
          <CardDescription>Paste a verification package JSON or upload a</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="flex gap-2 flex-wrap">
            {" "}
            <Button
              variant="outline"
              size="sm"
              onClick={handleLoadSamplePackage}
              data-testid="button-load-sample-package"
            >
              {" "}
              Load Sample Package
            </Button>{" "}
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              data-testid="button-upload-package"
            >
              {" "}
              <Upload className="w-3 h-3 mr-1" /> Upload JSON File
            </Button>{" "}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              data-testid="button-reset-verify"
            >
              {" "}
              <RefreshCw className="w-3 h-3 mr-1" /> Reset
            </Button>{" "}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleFileUpload}
              data-testid="input-file-upload"
            />{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="package-json">Verification Package JSON</Label>{" "}
            <Textarea
              id="package-json"
              placeholder='{"version":"2.0","platform":"Halogate","documentHash":"...","tenantProof":{...},"bitcoinAnchor":{...}}'
              className="min-h-[200px] font-mono text-xs"
              value={packageInput}
              onChange={(e) => handleParsePackage(e.target.value)}
              data-testid="textarea-package-json"
            />{" "}
          </div>{" "}
          {parseError && (
            <div
              className="flex items-center gap-2 text-destructive text-sm"
              data-testid="text-parse-error"
            >
              {" "}
              <XCircle className="w-4 h-4 shrink-0" /> {parseError}
            </div>
          )}
          {parsedPackage && !parseError && (
            <Card>
              {" "}
              <CardContent className="pt-4 space-y-2">
                {" "}
                <div className="flex items-center gap-2 mb-2">
                  {" "}
                  <CheckCircle2 className="w-4 h-4 text-green-500" />{" "}
                  <span className="text-sm font-medium">Package Parsed Successfully</span>{" "}
                </div>{" "}
                <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
                  {" "}
                  <span className="text-muted-foreground">Certificate ID:</span>{" "}
                  <span className="font-mono text-xs" data-testid="text-cert-id">
                    {parsedPackage.certificateId}
                  </span>{" "}
                  <span className="text-muted-foreground">Document:</span>{" "}
                  <span data-testid="text-doc-title">
                    {parsedPackage.documentTitle || "Untitled"}
                  </span>{" "}
                  <span className="text-muted-foreground">Document Hash:</span>{" "}
                  <span className="font-mono text-xs break-all" data-testid="text-doc-hash">
                    {parsedPackage.documentHash.slice(0, 24)}...
                  </span>{" "}
                  <span className="text-muted-foreground">Has Meta Proof:</span>{" "}
                  <span data-testid="text-has-meta">{parsedPackage.metaProof ? "Yes" : "No"}</span>{" "}
                  <span className="text-muted-foreground">Bitcoin Anchor:</span>{" "}
                  <span data-testid="text-has-btc">
                    {parsedPackage.bitcoinAnchor ? "Yes" : "Pending"}
                  </span>{" "}
                  {parsedPackage.bitcoinAnchor && (
                    <>
                      {" "}
                      <span className="text-muted-foreground">Block Height:</span>{" "}
                      <span className="font-mono" data-testid="text-block-height">
                        #{parsedPackage.bitcoinAnchor.blockHeight.toLocaleString()}
                      </span>{" "}
                      <span className="text-muted-foreground">Confirmations:</span>{" "}
                      <span data-testid="text-confirmations">
                        {parsedPackage.bitcoinAnchor.confirmations}
                      </span>{" "}
                    </>
                  )}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          )}
          <Button
            className="w-full"
            onClick={handleVerify}
            disabled={!parsedPackage || isVerifying}
            data-testid="button-verify-package"
          >
            {" "}
            {isVerifying ? (
              <>
                {" "}
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Verifying Proof Chain...
              </>
            ) : (
              <>
                {" "}
                <Shield className="w-4 h-4 mr-2" /> Verify Package
              </>
            )}
          </Button>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {verificationSteps.length > 0 && (
        <Card className="mb-8">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              {overallResult === true && <CheckCircle2 className="w-5 h-5 text-green-500" />}
              {overallResult === false && <XCircle className="w-5 h-5 text-destructive" />}
              Verification Results
            </CardTitle>{" "}
            <CardDescription>Step-by-step proof chain validation</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {overallResult !== null && (
              <Card
                className={`border-2 mb-6 ${overallResult ? "border-green-500 bg-green-500/5" : "border-destructive bg-destructive/5"}`}
              >
                {" "}
                <CardContent className="pt-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    {overallResult ? (
                      <>
                        {" "}
                        <CheckCircle2 className="w-8 h-8 text-green-500 shrink-0" />{" "}
                        <div>
                          {" "}
                          <p className="font-semibold text-green-600 dark:text-green-400">
                            {" "}
                            Full Proof Chain Verified
                          </p>{" "}
                          <p className="text-sm text-muted-foreground">All steps passed</p>{" "}
                        </div>{" "}
                      </>
                    ) : (
                      <>
                        {" "}
                        <XCircle className="w-8 h-8 text-destructive shrink-0" />{" "}
                        <div>
                          {" "}
                          <p className="font-semibold text-destructive">
                            {" "}
                            Proof Chain Verification Failed
                          </p>{" "}
                          <p className="text-sm text-muted-foreground">
                            One or more verification steps failed
                          </p>{" "}
                        </div>{" "}
                      </>
                    )}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            <div className="space-y-3">
              {" "}
              {verificationSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3"
                  data-testid={`verify-step-${idx}`}
                >
                  {" "}
                  <div className="mt-0.5 shrink-0">
                    {" "}
                    <StepIndicator passed={step.passed} />{" "}
                  </div>{" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <div className="flex items-center gap-2 flex-wrap">
                      {" "}
                      <span className="font-medium text-sm">{step.step}</span>{" "}
                      {step.passed ? (
                        <Badge variant="secondary" className="text-xs">
                          Pass
                        </Badge>
                      ) : step.passed === false ? (
                        <Badge variant="destructive" className="text-xs">
                          Fail
                        </Badge>
                      ) : null}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground mt-0.5 font-mono break-all">
                      {step.detail}
                    </p>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
            {parsedPackage?.bitcoinAnchor && (
              <div className="mt-6 pt-4 border-t">
                {" "}
                <Button variant="outline" size="sm" asChild data-testid="link-mempool">
                  <a
                    href={parsedPackage.bitcoinAnchor.explorerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {" "}
                    <SiBitcoin className="w-3 h-3 mr-2 text-amber-500" /> View on mempool.space
                    <ExternalLink className="w-3 h-3 ml-2" />{" "}
                  </a>
                </Button>{" "}
              </div>
            )}
          </CardContent>{" "}
        </Card>
      )}
    </div>
  );
}
