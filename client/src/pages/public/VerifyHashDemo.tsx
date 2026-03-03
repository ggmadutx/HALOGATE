import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  CheckCircle2,
  XCircle,
  ArrowLeft,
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
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import halogateLogoUrl from "@assets/7qQwQYGEnuKxqLTHcILN--1--l1erl_1768497256185.jpg";

async function computeSHA256(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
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
  expectedHash: "7a8b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890",
};

export default function VerifyHashDemo() {
  const [evidenceText, setEvidenceText] = useState("");
  const [computedHash, setComputedHash] = useState("");
  const [providedHash, setProvidedHash] = useState("");
  const [verificationStatus, setVerificationStatus] = useState<"idle" | "match" | "mismatch" | "computing">("idle");
  const [isComputing, setIsComputing] = useState(false);
  const { toast } = useToast();

  const handleComputeHash = async () => {
    if (!evidenceText.trim()) {
      toast({
        title: "No evidence provided",
        description: "Please enter or paste evidence text to compute its hash.",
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

    if (providedHash.trim()) {
      if (hash.toLowerCase() === providedHash.toLowerCase().trim()) {
        setVerificationStatus("match");
        toast({
          title: "Evidence Verified",
          description: "The computed hash matches the provided hash. Evidence is authentic.",
        });
      } else {
        setVerificationStatus("mismatch");
        toast({
          title: "Verification Failed",
          description: "The hashes do not match. Evidence may have been tampered with.",
          variant: "destructive",
        });
      }
    } else {
      setVerificationStatus("idle");
    }
  };

  const handleLoadSample = async () => {
    setEvidenceText(sampleEvidence.content);
    setVerificationStatus("idle");
    
    // Compute the actual hash of the sample content for verification
    const actualHash = await computeSHA256(sampleEvidence.content);
    setProvidedHash(actualHash);
    setComputedHash("");
    
    toast({
      title: "Sample loaded",
      description: "Evidence and known hash loaded. Click 'Compute Hash' to verify authenticity.",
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
  };

  const handleTamperDemo = async () => {
    // First compute the hash of the ORIGINAL content
    const originalHash = await computeSHA256(sampleEvidence.content);
    
    // Then load the tampered content
    const tamperedContent = sampleEvidence.content.replace("8 (terminated employees)", "0 (terminated employees)");
    setEvidenceText(tamperedContent);
    setProvidedHash(originalHash); // Use the original hash to show mismatch
    setComputedHash("");
    setVerificationStatus("idle");
    toast({
      title: "Tampered evidence loaded",
      description: "This evidence has been modified. Click 'Compute Hash' to see the verification fail.",
    });
  };

  return (
    <div className="min-h-screen bg-background" data-testid="verify-hash-page">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="flex items-center gap-3" data-testid="link-home">
            <img
              src={halogateLogoUrl}
              alt="Halogate"
              className="h-10 w-10 rounded-lg object-cover"
            />
            <span className="font-bold text-lg tracking-tight">Halogate</span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button asChild data-testid="button-request-demo">
              <Link href="/request-demo">
                Request Demo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" data-testid="button-back" asChild>
            <Link href="/">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <Badge variant="outline" className="mb-2">
              <Fingerprint className="w-3 h-3 mr-1" />
              Interactive Demo
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Verify Evidence Hash Live
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              See how cryptographic proof works. Paste any evidence, compute its hash, and verify authenticity instantly.
              Try tampering with the evidence to see what happens.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Evidence Input
              </CardTitle>
              <CardDescription>
                Paste evidence text or load a sample to compute its cryptographic hash
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLoadSample}
                  data-testid="button-load-sample"
                >
                  Load Sample Evidence
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleTamperDemo}
                  data-testid="button-tamper-demo"
                >
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Load Tampered Version
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  data-testid="button-reset"
                >
                  <RefreshCw className="w-3 h-3 mr-1" />
                  Reset
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="evidence">Evidence Text</Label>
                <Textarea
                  id="evidence"
                  placeholder="Paste your compliance evidence here..."
                  className="min-h-[200px] font-mono text-sm"
                  value={evidenceText}
                  onChange={(e) => setEvidenceText(e.target.value)}
                  data-testid="textarea-evidence"
                />
                <p className="text-xs text-muted-foreground">
                  {evidenceText.length} characters
                </p>
              </div>

              <Button
                className="w-full"
                onClick={handleComputeHash}
                disabled={isComputing || !evidenceText.trim()}
                data-testid="button-compute-hash"
              >
                {isComputing ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Computing Hash...
                  </>
                ) : (
                  <>
                    <Hash className="w-4 h-4 mr-2" />
                    Compute SHA-256 Hash
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Verification Result
              </CardTitle>
              <CardDescription>
                Compare computed hash against a known hash to verify authenticity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="computed-hash">Computed Hash</Label>
                <div className="relative">
                  <Input
                    id="computed-hash"
                    value={computedHash}
                    readOnly
                    placeholder="Hash will appear here..."
                    className="font-mono text-xs pr-10"
                    data-testid="input-computed-hash"
                  />
                  {computedHash && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                      onClick={handleCopyHash}
                      data-testid="button-copy-hash"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="provided-hash">Known Hash (for verification)</Label>
                <Input
                  id="provided-hash"
                  value={providedHash}
                  onChange={(e) => setProvidedHash(e.target.value)}
                  placeholder="Paste the original hash to verify against..."
                  className="font-mono text-xs"
                  data-testid="input-provided-hash"
                />
              </div>

              {verificationStatus !== "idle" && verificationStatus !== "computing" && (
                <Card className={`border-2 ${verificationStatus === "match" ? "border-green-500 bg-green-500/5" : "border-destructive bg-destructive/5"}`}>
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-3">
                      {verificationStatus === "match" ? (
                        <>
                          <CheckCircle2 className="w-8 h-8 text-green-500" />
                          <div>
                            <p className="font-semibold text-green-600 dark:text-green-400">
                              Evidence Verified
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Hashes match. Evidence is authentic and unmodified.
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-8 h-8 text-destructive" />
                          <div>
                            <p className="font-semibold text-destructive">
                              Verification Failed
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Hashes do not match. Evidence may have been tampered with.
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {computedHash && providedHash && verificationStatus === "idle" && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleComputeHash}
                  data-testid="button-verify"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Verify Hashes Match
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="mb-12">
          <CardHeader>
            <CardTitle>How Cryptographic Proof Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">1. Collect Evidence</h3>
                <p className="text-sm text-muted-foreground">
                  Evidence is collected programmatically, not via screenshots
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Hash className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">2. Compute Hash</h3>
                <p className="text-sm text-muted-foreground">
                  A unique cryptographic fingerprint is generated
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">3. Timestamp</h3>
                <p className="text-sm text-muted-foreground">
                  Hash is timestamped by a trusted authority
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">4. Anchor</h3>
                <p className="text-sm text-muted-foreground">
                  Optionally anchored to blockchain for immutability
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Ready for Audit-Defensible Compliance?</h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Stop relying on screenshots. Start producing verifiable, tamper-evident evidence that auditors can independently verify.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Button size="lg" asChild data-testid="button-request-demo-cta">
              <Link href="/request-demo">
                Request a Demo
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild data-testid="button-read-whitepaper">
              <a href="/docs/whitepaper-why-screenshots-are-not-evidence.md" target="_blank" rel="noopener noreferrer">
                Read the Whitepaper
              </a>
            </Button>
          </div>
        </div>
      </main>

      <footer className="border-t py-8 mt-16">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>Halogate - Unified GRC with Cryptographic Proof</p>
        </div>
      </footer>
    </div>
  );
}
