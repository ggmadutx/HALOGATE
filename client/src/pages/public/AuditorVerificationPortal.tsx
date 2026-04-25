import { useState, useCallback, useEffect } from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  Shield,
  Search,
  FileCheck,
  Hash,
  Link2,
  Download,
  ExternalLink,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Terminal,
  Info,
  ArrowRight,
  Copy,
  Check,
  ShieldCheck,
  Loader2,
  Share2,
  Blocks,
  Eye,
  Lock,
  Clock,
  Activity,
  Package,
} from "lucide-react";
import { SiBitcoin } from "react-icons/si";

interface VerificationStats {
  totalTrees: number;
  totalProofs: number;
  totalCertificates: number;
  totalAnchors: number;
}

interface BitcoinStats {
  totalAnchors: number;
  totalEvidenceItems: number;
  lastAnchor: { txId: string; blockHeight: number; timestamp: string; leafCount: number } | null;
  nextScheduled: string;
  pendingCount: number;
}

interface BitcoinAnchor {
  id: number;
  orgId: string | null;
  anchorType: string;
  merkleRoot: string;
  metaMerkleRoot: string | null;
  metaProofPath: any;
  bitcoinTxId: string;
  bitcoinBlockHeight: number;
  bitcoinBlockHash: string;
  bitcoinBlockTimestamp: string;
  opReturnData: string;
  anchorCadence: string;
  leafCount: number;
  status: string;
  confirmations: number;
  feeSpentSats: number | null;
  createdAt: string;
  confirmedAt: string | null;
  explorerUrl: string | null;
}

interface Anchor {
  id: number;
  anchor_type: string;
  chain: string;
  transaction_hash: string;
  block_number: number;
  events_count: number;
  created_at: string;
  explorer_url: string | null;
  [key: string]: any;
}

interface MerkleTree {
  id: number;
  treeType: string;
  merkleRoot: string;
  leafCount: number;
  chain: string;
  anchoredAt: string;
}

interface ProofStep {
  hash: string;
  position: "left" | "right";
}

interface MerkleProof {
  id: number;
  treeId: number;
  leafIndex: number;
  documentHash: string;
  documentTitle: string;
  documentType: string;
  proofPath: ProofStep[];
  verified: boolean;
  [key: string]: any;
}

interface TreeDetail extends MerkleTree {
  proofs: MerkleProof[];
}

interface Certificate {
  id: number;
  certificateId: string;
  treeId: number;
  proofId: number;
  documentHash: string;
  documentTitle: string;
  merkleRoot: string;
  proofPath: ProofStep[];
  chain: string;
  transactionHash: string;
  blockNumber: string;
  explorerUrl: string;
  hashAlgorithm: string;
  anchoredAt: string;
  issuedAt: string;
  [key: string]: any;
}

interface PackageVerificationResult {
  valid: boolean;
  steps: Array<{ step: string; passed: boolean; detail: string }>;
  verifiedAt: string;
}

export default function AuditorVerificationPortal() {
  const breadcrumbs = [{ label: "Auditor Verification Portal" }];

  useEffect(() => {
    document.title = "Independent Verification Portal | Halogate";
    const metaDescription = document.querySelector('meta[name="description"]');
    const content =
      "Independently verify Halogate's Bitcoin-anchored compliance evidence. Zero-trust verification of SHA-256 hashes, Merkle proofs, and Bitcoin OP_RETURN anchors.";
    if (metaDescription) {
      metaDescription.setAttribute("content", content);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = content;
      document.head.appendChild(meta);
    }
  }, []);

  const {
    data: stats,
    isLoading: statsLoading,
    isError: isErrorStats,
  } = useQuery<VerificationStats>({
    queryKey: ["/api/public/verification/stats"],
  });

  const {
    data: bitcoinStats,
    isLoading: btcStatsLoading,
    isError: isErrorBtcStats,
  } = useQuery<BitcoinStats>({
    queryKey: ["/api/public/verification/bitcoin/stats"],
  });

  const {
    data: bitcoinAnchorsData,
    isLoading: btcAnchorsLoading,
    isError: isErrorBtcAnchors,
  } = useQuery<{ anchors: BitcoinAnchor[] }>({
    queryKey: ["/api/public/verification/bitcoin/anchors"],
  });

  const {
    data: trees,
    isLoading: treesLoading,
    isError: isErrorTrees,
  } = useQuery<MerkleTree[]>({
    queryKey: ["/api/public/verification/trees"],
  });

  const [certificateId, setCertificateId] = useState("");
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [certError, setCertError] = useState("");
  const [certLoading, setCertLoading] = useState(false);

  const [fileHash, setFileHash] = useState("");
  const [hashingFile, setHashingFile] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const [leafHash, setLeafHash] = useState("");
  const [proofPathJson, setProofPathJson] = useState("");
  const [merkleRoot, setMerkleRoot] = useState("");
  const [proofResult, setProofResult] = useState<{ valid: boolean } | null>(null);
  const [proofError, setProofError] = useState("");

  const [packageJson, setPackageJson] = useState("");
  const [packageResult, setPackageResult] = useState<PackageVerificationResult | null>(null);
  const [packageError, setPackageError] = useState("");

  const [heroSearchQuery, setHeroSearchQuery] = useState("");
  const [heroSearchResult, setHeroSearchResult] = useState<Certificate | null>(null);
  const [heroSearchError, setHeroSearchError] = useState("");
  const [heroSearchLoading, setHeroSearchLoading] = useState(false);

  const [expandedTreeId, setExpandedTreeId] = useState<number | null>(null);
  const [treeDetails, setTreeDetails] = useState<Record<number, TreeDetail>>({});
  const [copiedText, setCopiedText] = useState("");

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedText(text);
      setTimeout(() => setCopiedText(""), 2000);
    });
  }, []);

  const lookupCertificate = useCallback(async () => {
    if (!certificateId.trim()) return;
    setCertLoading(true);
    setCertError("");
    setCertificate(null);
    try {
      const res = await fetch(
        `/api/public/verification/verify/${encodeURIComponent(certificateId.trim())}`,
        { credentials: "include" },
      );
      if (!res.ok) {
        const text = await res.text();
        setCertError(res.status === 404 ? "Certificate not found" : text || "Lookup failed");
        return;
      }
      const data = await res.json();
      setCertificate(data);
    } catch (err: any) {
      setCertError(err.message || "Failed to look up certificate");
    } finally {
      setCertLoading(false);
    }
  }, [certificateId]);

  const heroSearch = useCallback(async () => {
    const query = heroSearchQuery.trim();
    if (!query) return;
    setHeroSearchLoading(true);
    setHeroSearchError("");
    setHeroSearchResult(null);
    try {
      if (query.startsWith("HG-CERT-")) {
        const res = await fetch(`/api/public/verification/verify/${encodeURIComponent(query)}`, {
          credentials: "include",
        });
        if (!res.ok) {
          setHeroSearchError("Certificate not found. Verify the certificate ID is correct.");
          return;
        }
        const data = await res.json();
        setHeroSearchResult(data);
        return;
      }

      const searchRes = await fetch(
        `/api/public/verification/search?q=${encodeURIComponent(query)}`,
        { credentials: "include" },
      );
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        if (searchData.result) {
          setHeroSearchResult(searchData.result);
          return;
        }
        if (searchData.results && searchData.results.length > 0) {
          setHeroSearchResult(searchData.results[0]);
          return;
        }
      }

      const certRes = await fetch(`/api/public/verification/verify/${encodeURIComponent(query)}`, {
        credentials: "include",
      });
      if (certRes.ok) {
        const data = await certRes.json();
        setHeroSearchResult(data);
        return;
      }

      setHeroSearchError(
        "No matching certificate found. Try a certificate ID (HG-CERT-xxx), document hash, or transaction hash.",
      );
    } catch (err: any) {
      setHeroSearchError(err.message || "Failed to verify");
    } finally {
      setHeroSearchLoading(false);
    }
  }, [heroSearchQuery]);

  const getShareableLink = useCallback(() => {
    if (!heroSearchResult) return "";
    const base = window.location.origin + window.location.pathname;
    return `${base}?id=${encodeURIComponent(heroSearchResult.certificateId)}`;
  }, [heroSearchResult]);

  const downloadHeroCertificate = useCallback(() => {
    if (!heroSearchResult) return;
    const blob = new Blob([JSON.stringify(heroSearchResult, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${heroSearchResult.certificateId || "certificate"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [heroSearchResult]);

  const downloadVerificationPackage = useCallback(async (certId: string) => {
    try {
      const res = await fetch(
        `/api/public/verification/bitcoin/certificate/${encodeURIComponent(certId)}`,
        { credentials: "include" },
      );
      if (!res.ok) return;
      const data = await res.json();
      const pkg = data.packageJson || data;
      const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `verification-package-${certId}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {}
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (id) {
      setHeroSearchQuery(id);
      setTimeout(() => {
        setHeroSearchLoading(true);
        setHeroSearchError("");
        fetch(`/api/public/verification/verify/${encodeURIComponent(id)}`, {
          credentials: "include",
        })
          .then((res) => {
            if (!res.ok) {
              setHeroSearchError("Certificate not found");
              return null;
            }
            return res.json();
          })
          .then((data) => {
            if (data) setHeroSearchResult(data);
          })
          .catch(() => setHeroSearchError("Failed to verify"))
          .finally(() => setHeroSearchLoading(false));
      }, 100);
    }
  }, []);

  const computeFileHash = useCallback(async (file: File) => {
    setHashingFile(true);
    setFileHash("");
    try {
      const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        new Uint8Array(await file.arrayBuffer()),
      );
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hash = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
      setFileHash(hash);
    } catch {
      setFileHash("Error computing hash");
    } finally {
      setHashingFile(false);
    }
  }, []);

  const handleFileDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) computeFileHash(file);
    },
    [computeFileHash],
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) computeFileHash(file);
    },
    [computeFileHash],
  );

  const verifyProofMutation = useMutation({
    mutationFn: async () => {
      let parsedPath: ProofStep[];
      try {
        parsedPath = JSON.parse(proofPathJson);
        if (!Array.isArray(parsedPath) || !parsedPath.every((p) => p.hash && p.position)) {
          throw new Error("Each element must have 'hash' and 'position' fields");
        }
      } catch (e: any) {
        throw new Error("Invalid proof path JSON: " + (e.message || "parse error"));
      }
      const res = await apiRequest("POST", "/api/public/verification/verify/proof", {
        documentHash: leafHash,
        proofPath: parsedPath,
        merkleRoot,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      setProofResult(data);
      setProofError("");
    },
    onError: (err: Error) => {
      setProofError(err.message);
      setProofResult(null);
    },
  });

  const verifyPackageMutation = useMutation({
    mutationFn: async () => {
      let parsedPkg: any;
      try {
        parsedPkg = JSON.parse(packageJson);
      } catch (e: any) {
        throw new Error("Invalid JSON: " + (e.message || "parse error"));
      }
      if (!parsedPkg.documentHash || !parsedPkg.tenantProof) {
        throw new Error("Package must contain 'documentHash' and 'tenantProof' fields");
      }
      const res = await apiRequest("POST", "/api/public/verification/bitcoin/verify-package", {
        package: parsedPkg,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      setPackageResult(data);
      setPackageError("");
    },
    onError: (err: Error) => {
      setPackageError(err.message);
      setPackageResult(null);
    },
  });

  const toggleTreeExpand = useCallback(
    async (treeId: number) => {
      if (expandedTreeId === treeId) {
        setExpandedTreeId(null);
        return;
      }
      setExpandedTreeId(treeId);
      if (!treeDetails[treeId]) {
        try {
          const res = await fetch(`/api/public/verification/trees/${treeId}`, {
            credentials: "include",
          });
          if (res.ok) {
            const detail = await res.json();
            setTreeDetails((prev) => ({ ...prev, [treeId]: detail }));
          }
        } catch {}
      }
    },
    [expandedTreeId, treeDetails],
  );

  const downloadCertificateJson = useCallback(() => {
    if (!certificate) return;
    const blob = new Blob([JSON.stringify(certificate, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${certificate.certificateId || "certificate"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [certificate]);

  const verificationSteps = [
    {
      step: 1,
      title: "Document Integrity",
      description: "Compute the SHA-256 hash of your document and",
      howTo:
        "Use the 'Document Hash' tab below: drag and drop any compliance document. The SHA-256 hash is computed entirely in your browser and never transmitted. Compare the result against the hashes listed in the Merkle Trees section.",
      icon: Hash,
    },
    {
      step: 2,
      title: "Merkle Inclusion",
      description: "Verify the proof path from the document hash",
      howTo:
        "Use the 'Verify Package' tab: paste a full Verification Package JSON. The portal validates each step: document hash to tenant root, tenant root to meta-root, and meta-root to Bitcoin OP_RETURN data.",
      icon: FileCheck,
    },
    {
      step: 3,
      title: "Bitcoin Confirmation",
      description: "Check the meta-root against the Bitcoin transaction using",
      howTo:
        "Click any Bitcoin transaction link in the 'Bitcoin Anchor History' table to open the transaction on mempool.space. Confirm the OP_RETURN data matches the meta-root and note the block height and confirmations.",
      icon: SiBitcoin,
    },
  ];

  const btcAnchors = bitcoinAnchorsData?.anchors || [];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div className="min-h-screen bg-[#0d1117]">
        {" "}
        {/* Hero Section */}
        <section
          className="relative py-24 px-4 sm:px-6 border-b border-[#2D3F54] overflow-hidden"
          aria-label="Evidence verification search"
        >
          {" "}
          <div className="absolute inset-0 bg-gradient-to-b from-amber-900/10 via-transparent to-transparent pointer-events-none" />{" "}
          <div className="max-w-4xl mx-auto text-center relative z-10">
            {" "}
            <div className="flex items-center justify-center mb-6">
              {" "}
              <div
                className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500/20 to-[#F7931A]/10 border border-[#F7931A]/30 flex items-center justify-center"
                data-testid="icon-halogate-shield"
              >
                {" "}
                <SiBitcoin className="w-8 h-8 text-[#F7931A]" />{" "}
              </div>{" "}
            </div>{" "}
            <Badge
              className="mb-6 bg-[#F7931A]/20 text-[#F7931A] border-[#F7931A]/30 text-xs uppercase tracking-wide"
              data-testid="badge-portal-hero"
            >
              {" "}
              Bitcoin-Anchored Verification
            </Badge>{" "}
            <h1
              className="text-4xl md:text-5xl font-bold text-[#E8EEF2] mb-4"
              data-testid="text-hero-title"
            >
              {" "}
              Independent Evidence Verification
            </h1>{" "}
            <p
              className="text-xl text-[#A0B1C0] mb-10 max-w-3xl mx-auto"
              data-testid="text-hero-subtitle"
            >
              {" "}
              Verify the authenticity and integrity of Bitcoin-anchored compliance evidence
            </p>{" "}
            <div className="max-w-2xl mx-auto mb-8">
              {" "}
              <div className="flex gap-3">
                {" "}
                <div className="relative flex-1">
                  {" "}
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A0B1C0]/50" />{" "}
                  <Input
                    placeholder="Enter certificate ID, document hash, or Bitcoin txId..."
                    value={heroSearchQuery}
                    onChange={(e) => setHeroSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && heroSearch()}
                    className="h-12 pl-12 bg-[#1A2332] border-[#2D3F54] text-[#E8EEF2] placeholder:text-[#A0B1C0]/40 text-base"
                    data-testid="input-verify-search"
                    aria-label="Search by certificate ID, document hash, or"
                  />{" "}
                </div>{" "}
                <Button
                  onClick={heroSearch}
                  disabled={heroSearchLoading || !heroSearchQuery.trim()}
                  className="h-12 px-6 bg-gradient-to-r from-amber-600 to-amber-500 text-white border-amber-500"
                  data-testid="button-verify-submit"
                >
                  {" "}
                  {heroSearchLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify"}
                </Button>{" "}
              </div>{" "}
              <p className="text-xs text-[#A0B1C0]/60 mt-2">
                {" "}
                Example: HG-CERT-xxx, HG-BTC-xxx, or a SHA-256 hash
              </p>{" "}
            </div>{" "}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {" "}
              <Badge variant="outline" className="border-amber-500/30 text-amber-400">
                {" "}
                <SiBitcoin className="w-3 h-3 mr-1" /> Bitcoin Anchored
              </Badge>{" "}
              <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                {" "}
                <Hash className="w-3 h-3 mr-1" /> SHA-256 Hashes
              </Badge>{" "}
              <Badge variant="outline" className="border-blue-500/30 text-blue-400">
                {" "}
                <Shield className="w-3 h-3 mr-1" /> Merkle Proofs
              </Badge>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Hero Search Results */}
        {(heroSearchResult || heroSearchError) && (
          <section className="py-8 px-4 sm:px-6" data-testid="section-hero-results">
            {" "}
            <div className="max-w-4xl mx-auto">
              {" "}
              {heroSearchError && (
                <Card className="bg-[#1A2332] border-red-500/30" role="alert" aria-live="assertive">
                  {" "}
                  <CardContent className="pt-6">
                    {" "}
                    <div
                      className="flex items-center gap-3 text-red-400"
                      data-testid="text-hero-search-error"
                    >
                      {" "}
                      <XCircle className="w-8 h-8 flex-shrink-0" />{" "}
                      <div>
                        {" "}
                        <p className="font-medium text-base">Verification Failed</p>{" "}
                        <p className="text-sm text-red-400/80 mt-1">{heroSearchError}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              )}
              {heroSearchResult && (
                <Card
                  className="bg-[#1A2332] border-emerald-500/30"
                  data-testid="card-verification-result"
                  role="status"
                  aria-live="polite"
                >
                  {" "}
                  <CardContent className="pt-6 space-y-6">
                    {" "}
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      {" "}
                      <div className="flex items-center gap-4">
                        {" "}
                        <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                          {" "}
                          <CheckCircle2 className="w-8 h-8 text-emerald-400" />{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <p
                            className="text-emerald-400 font-bold text-lg"
                            data-testid="text-verification-status"
                          >
                            Verified
                          </p>{" "}
                          <p
                            className="text-2xl font-bold text-[#E8EEF2] font-mono"
                            data-testid="text-result-cert-id"
                          >
                            {heroSearchResult.certificateId}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex flex-wrap gap-2">
                        {" "}
                        <Button
                          variant="outline"
                          onClick={downloadHeroCertificate}
                          className="border-[#64FFDA]/30 text-[#64FFDA]"
                          data-testid="button-download-certificate"
                        >
                          {" "}
                          <Download className="w-4 h-4 mr-2" /> Download Certificate
                        </Button>{" "}
                        <Button
                          variant="outline"
                          onClick={() =>
                            downloadVerificationPackage(heroSearchResult.certificateId)
                          }
                          className="border-[#F7931A]/30 text-[#F7931A]"
                          data-testid="button-download-package"
                        >
                          {" "}
                          <Package className="w-4 h-4 mr-2" /> Download Verification Package
                        </Button>{" "}
                        <Button
                          variant="outline"
                          onClick={() => copyToClipboard(getShareableLink())}
                          className="border-[#2D3F54] text-[#A0B1C0]"
                          data-testid="button-share-verification"
                        >
                          {" "}
                          {copiedText === getShareableLink() ? (
                            <Check className="w-4 h-4 mr-2 text-emerald-400" />
                          ) : (
                            <Share2 className="w-4 h-4 mr-2" />
                          )}
                          {copiedText === getShareableLink() ? "Link Copied" : "Share Link"}
                        </Button>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="grid md:grid-cols-3 gap-4">
                      {" "}
                      <Card className="bg-[#0d1117] border-[#2D3F54]">
                        {" "}
                        <CardHeader className="pb-2">
                          {" "}
                          <CardTitle className="text-sm text-[#A0B1C0] flex items-center gap-2">
                            {" "}
                            <Lock className="w-4 h-4 text-[#64FFDA]" /> Chain of Custody
                          </CardTitle>{" "}
                        </CardHeader>{" "}
                        <CardContent className="space-y-3">
                          {" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Document Hash</p>{" "}
                            <p
                              className="text-xs font-mono text-[#E8EEF2] break-all"
                              data-testid="text-result-doc-hash"
                            >
                              {heroSearchResult.documentHash}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Merkle Root</p>{" "}
                            <p
                              className="text-xs font-mono text-[#E8EEF2] break-all"
                              data-testid="text-result-merkle-root"
                            >
                              {heroSearchResult.merkleRoot}
                            </p>{" "}
                          </div>{" "}
                          {heroSearchResult.proofPath && heroSearchResult.proofPath.length > 0 && (
                            <div>
                              {" "}
                              <p className="text-xs text-[#A0B1C0]/70 mb-1">
                                Proof Path ({heroSearchResult.proofPath.length} steps)
                              </p>{" "}
                              <div className="space-y-1" data-testid="list-proof-path">
                                {" "}
                                {heroSearchResult.proofPath.map((step, i) => (
                                  <div key={i} className="flex items-center gap-2 text-xs">
                                    {" "}
                                    <Badge
                                      variant="outline"
                                      className="border-[#2D3F54] text-[#A0B1C0] text-[10px] px-1.5"
                                    >
                                      {" "}
                                      {step.position}
                                    </Badge>{" "}
                                    <span className="font-mono text-[#A0B1C0] truncate">
                                      {step.hash.slice(0, 24)}...
                                    </span>{" "}
                                  </div>
                                ))}
                              </div>{" "}
                            </div>
                          )}
                        </CardContent>{" "}
                      </Card>{" "}
                      <Card className="bg-[#0d1117] border-[#2D3F54]">
                        {" "}
                        <CardHeader className="pb-2">
                          {" "}
                          <CardTitle className="text-sm text-[#A0B1C0] flex items-center gap-2">
                            {" "}
                            <SiBitcoin className="w-4 h-4 text-[#F7931A]" /> Bitcoin Proof
                          </CardTitle>{" "}
                        </CardHeader>{" "}
                        <CardContent className="space-y-3">
                          {" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Transaction Hash</p>{" "}
                            {heroSearchResult.transactionHash ? (
                              <a
                                href={`https://mempool.space/tx/${heroSearchResult.transactionHash}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-mono text-[#F7931A] break-all flex items-start gap-1 hover:underline"
                                data-testid="link-result-tx-hash"
                              >
                                {" "}
                                {heroSearchResult.transactionHash}
                                <ExternalLink className="w-3 h-3 flex-shrink-0 mt-0.5" />{" "}
                              </a>
                            ) : (
                              <p
                                className="text-xs font-mono text-[#E8EEF2] break-all"
                                data-testid="text-result-tx-hash"
                              >
                                N/A
                              </p>
                            )}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Block Height</p>{" "}
                            <p
                              className="text-sm font-mono text-[#E8EEF2]"
                              data-testid="text-result-block"
                            >
                              {heroSearchResult.blockNumber || "N/A"}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Network</p>{" "}
                            <p className="text-sm text-[#E8EEF2]" data-testid="text-result-network">
                              Bitcoin
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Anchor Timestamp</p>{" "}
                            <p
                              className="text-sm text-[#E8EEF2]"
                              data-testid="text-result-anchor-time"
                            >
                              {" "}
                              {heroSearchResult.anchoredAt
                                ? new Date(heroSearchResult.anchoredAt).toLocaleString()
                                : "N/A"}
                            </p>{" "}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>{" "}
                      <Card className="bg-[#0d1117] border-[#2D3F54]">
                        {" "}
                        <CardHeader className="pb-2">
                          {" "}
                          <CardTitle className="text-sm text-[#A0B1C0] flex items-center gap-2">
                            {" "}
                            <FileCheck className="w-4 h-4 text-[#64FFDA]" /> Document Details
                          </CardTitle>{" "}
                        </CardHeader>{" "}
                        <CardContent className="space-y-3">
                          {" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Document Title</p>{" "}
                            <p
                              className="text-sm text-[#E8EEF2]"
                              data-testid="text-result-doc-title"
                            >
                              {heroSearchResult.documentTitle || "N/A"}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Document Type</p>{" "}
                            <p
                              className="text-sm text-[#E8EEF2]"
                              data-testid="text-result-doc-type"
                            >
                              {" "}
                              {(heroSearchResult as any).documentType || "Compliance Evidence"}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Hash Algorithm</p>{" "}
                            <p className="text-sm text-[#E8EEF2]" data-testid="text-result-algo">
                              {heroSearchResult.hashAlgorithm || "sha256"}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Anchored Date</p>{" "}
                            <p
                              className="text-sm text-[#E8EEF2]"
                              data-testid="text-result-anchored-date"
                            >
                              {" "}
                              {heroSearchResult.anchoredAt
                                ? new Date(heroSearchResult.anchoredAt).toLocaleDateString()
                                : "N/A"}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Issued</p>{" "}
                            <p className="text-sm text-[#E8EEF2]" data-testid="text-result-issued">
                              {" "}
                              {heroSearchResult.issuedAt
                                ? new Date(heroSearchResult.issuedAt).toLocaleDateString()
                                : "N/A"}
                            </p>{" "}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>{" "}
                    </div>{" "}
                    <div
                      className="flex items-center gap-2 p-3 rounded-lg bg-[#0d1117] border border-[#2D3F54]"
                      data-testid="text-shareable-link"
                    >
                      {" "}
                      <Link2 className="w-4 h-4 text-[#A0B1C0] flex-shrink-0" />{" "}
                      <span className="text-xs text-[#A0B1C0]">Shareable verification link:</span>{" "}
                      <code className="text-xs font-mono text-[#64FFDA] truncate flex-1">
                        {getShareableLink()}
                      </code>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => copyToClipboard(getShareableLink())}
                        className="flex-shrink-0"
                        data-testid="button-copy-share-link"
                        aria-label="Copy shareable verification link"
                      >
                        {" "}
                        {copiedText === getShareableLink() ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3 text-[#A0B1C0]" />
                        )}
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              )}
            </div>{" "}
          </section>
        )}
        {/* How It Works */}
        <section
          className="py-12 px-4 sm:px-6 border-b border-[#2D3F54]"
          data-testid="section-how-it-works"
        >
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] text-center mb-8">
              How It Works
            </h2>{" "}
            <div className="grid md:grid-cols-3 gap-6">
              {" "}
              <div className="text-center" data-testid="step-submit-hash">
                {" "}
                <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                  {" "}
                  <Hash className="w-7 h-7 text-emerald-400" />{" "}
                </div>{" "}
                <div className="text-xs text-emerald-400 font-medium uppercase tracking-wide mb-1">
                  Step 1
                </div>{" "}
                <h3 className="text-lg font-semibold text-[#E8EEF2] mb-2">Submit Hash</h3>{" "}
                <p className="text-sm text-[#A0B1C0]">
                  Enter the evidence hash or certificate ID in the search bar above
                </p>{" "}
              </div>{" "}
              <div className="text-center" data-testid="step-verify-merkle">
                {" "}
                <div className="w-14 h-14 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mx-auto mb-4">
                  {" "}
                  <Shield className="w-7 h-7 text-blue-400" />{" "}
                </div>{" "}
                <div className="text-xs text-blue-400 font-medium uppercase tracking-wide mb-1">
                  Step 2
                </div>{" "}
                <h3 className="text-lg font-semibold text-[#E8EEF2] mb-2">Verify Merkle Path</h3>{" "}
                <p className="text-sm text-[#A0B1C0]">
                  Walk the tenant proof path and meta-proof path to reconstruct the anchored root
                </p>{" "}
              </div>{" "}
              <div className="text-center" data-testid="step-bitcoin-confirm">
                {" "}
                <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-4">
                  {" "}
                  <SiBitcoin className="w-7 h-7 text-[#F7931A]" />{" "}
                </div>{" "}
                <div className="text-xs text-[#F7931A] font-medium uppercase tracking-wide mb-1">
                  Step 3
                </div>{" "}
                <h3 className="text-lg font-semibold text-[#E8EEF2] mb-2">Bitcoin Confirmation</h3>{" "}
                <p className="text-sm text-[#A0B1C0]">
                  Confirm the root in the Bitcoin OP_RETURN data via mempool.space
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Bitcoin Stats Dashboard */}
        <section className="py-12 px-4 sm:px-6">
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {" "}
              {[
                {
                  label: "Merkle Trees",
                  value: stats?.totalTrees ?? 0,
                  testId: "stat-trees",
                  desc: "Batched evidence groups",
                },
                {
                  label: "Proofs",
                  value: stats?.totalProofs ?? 0,
                  testId: "stat-proofs",
                  desc: "Individual verifiable items",
                },
                {
                  label: "Certificates",
                  value: stats?.totalCertificates ?? 0,
                  testId: "stat-certificates",
                  desc: "Issued verification certs",
                },
                {
                  label: "BTC Anchors",
                  value: bitcoinStats?.totalAnchors ?? 0,
                  testId: "stat-btc-anchors",
                  desc: "Bitcoin transactions",
                },
                {
                  label: "Evidence Anchored",
                  value: bitcoinStats?.totalEvidenceItems ?? 0,
                  testId: "stat-evidence-anchored",
                  desc: "Items with BTC proof",
                },
              ].map((stat) => (
                <Card key={stat.testId} className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardContent className="pt-6 text-center">
                    {" "}
                    <div
                      className="text-3xl font-bold text-[#64FFDA] mb-1"
                      data-testid={stat.testId}
                    >
                      {" "}
                      {statsLoading || btcStatsLoading ? "..." : stat.value.toLocaleString()}
                    </div>{" "}
                    <div className="text-sm text-[#E8EEF2] font-medium">{stat.label}</div>{" "}
                    <div className="text-xs text-[#A0B1C0] mt-0.5">{stat.desc}</div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
            {bitcoinStats?.lastAnchor && (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                {" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardContent className="pt-4 flex items-center gap-3">
                    {" "}
                    <Clock className="w-5 h-5 text-[#F7931A] flex-shrink-0" />{" "}
                    <div>
                      {" "}
                      <p className="text-xs text-[#A0B1C0]">Last Bitcoin Anchor</p>{" "}
                      <p
                        className="text-sm text-[#E8EEF2] font-medium"
                        data-testid="text-last-btc-anchor"
                      >
                        {" "}
                        {new Date(bitcoinStats.lastAnchor.timestamp).toLocaleString()}
                      </p>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardContent className="pt-4 flex items-center gap-3">
                    {" "}
                    <Blocks className="w-5 h-5 text-[#F7931A] flex-shrink-0" />{" "}
                    <div>
                      {" "}
                      <p className="text-xs text-[#A0B1C0]">Last Block Height</p>{" "}
                      <p
                        className="text-sm text-[#E8EEF2] font-medium"
                        data-testid="text-last-block-height"
                      >
                        {" "}
                        #{bitcoinStats.lastAnchor.blockHeight.toLocaleString()}
                      </p>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardContent className="pt-4 flex items-center gap-3">
                    {" "}
                    <Activity className="w-5 h-5 text-[#F7931A] flex-shrink-0" />{" "}
                    <div>
                      {" "}
                      <p className="text-xs text-[#A0B1C0]">Anchoring Cadence</p>{" "}
                      <p
                        className="text-sm text-[#E8EEF2] font-medium"
                        data-testid="text-anchor-cadence"
                      >
                        {" "}
                        Daily batching &middot; {bitcoinStats.pendingCount} pending
                      </p>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>
            )}
          </div>{" "}
        </section>{" "}
        {/* Auditor Guide */}
        <section
          className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]"
          data-testid="section-auditor-guide"
        >
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <BookOpen className="w-6 h-6 text-[#64FFDA]" />{" "}
                <h2 className="text-2xl font-bold text-[#E8EEF2]">
                  {" "}
                  For Auditors: How to Use This Portal
                </h2>{" "}
              </div>{" "}
              <a
                href="/auditor-guide"
                className="text-sm text-[#64FFDA] flex items-center gap-1 hover:underline"
                data-testid="link-auditor-guide"
              >
                {" "}
                Full Auditor Verification Guide
                <ExternalLink className="w-3 h-3" />{" "}
              </a>{" "}
            </div>{" "}
            <Card className="bg-[#1A2332] border-[#2D3F54] mb-8">
              {" "}
              <CardContent className="pt-6">
                {" "}
                <div className="space-y-4 text-sm text-[#A0B1C0]">
                  {" "}
                  <p
                    className="text-[#E8EEF2] font-medium text-base"
                    data-testid="text-guide-intro"
                  >
                    {" "}
                    This portal enables you to independently verify that Halogate's compliance
                    evidence has not been altered since it was cryptographically anchored on the
                    Bitcoin blockchain. No login is required. No data is sent to Halogate during
                    verification. You do not need to trust Halogate at any point in this process.
                  </p>{" "}
                  <div className="grid md:grid-cols-2 gap-6 mt-6">
                    {" "}
                    <div className="space-y-3">
                      {" "}
                      <h3 className="text-[#E8EEF2] font-medium flex items-center gap-2">
                        {" "}
                        <Info className="w-4 h-4 text-[#64FFDA]" /> What You Can Verify
                      </h3>{" "}
                      <ul className="space-y-2 list-none">
                        {" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <ArrowRight className="w-3 h-3 text-[#64FFDA] mt-1 flex-shrink-0" />{" "}
                          <span>
                            That a specific compliance document (policy, control, DPIA, risk
                            assessment) existed in its current form at a specific point in time
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <ArrowRight className="w-3 h-3 text-[#64FFDA] mt-1 flex-shrink-0" />{" "}
                          <span>
                            That the document was part of an evidence batch anchored to the Bitcoin
                            blockchain via OP_RETURN
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <ArrowRight className="w-3 h-3 text-[#64FFDA] mt-1 flex-shrink-0" />{" "}
                          <span>
                            That no document has been added, removed, or modified within an anchored
                            batch after the fact
                          </span>{" "}
                        </li>{" "}
                      </ul>{" "}
                    </div>{" "}
                    <div className="space-y-3">
                      {" "}
                      <h3 className="text-[#E8EEF2] font-medium flex items-center gap-2">
                        {" "}
                        <Info className="w-4 h-4 text-[#64FFDA]" /> Prerequisite Knowledge
                      </h3>{" "}
                      <ul className="space-y-2 list-none">
                        {" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <ArrowRight className="w-3 h-3 text-[#64FFDA] mt-1 flex-shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">SHA-256</strong> is a one-way
                            cryptographic hash. If a single byte of a document changes, the hash is
                            completely different.
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <ArrowRight className="w-3 h-3 text-[#64FFDA] mt-1 flex-shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">Merkle Trees</strong> bundle many
                            document hashes into a single root hash. A proof path lets you confirm
                            any leaf is in the tree without seeing all other leaves.
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <ArrowRight className="w-3 h-3 text-[#64FFDA] mt-1 flex-shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">Bitcoin OP_RETURN</strong> records
                            arbitrary data in a Bitcoin transaction. Once confirmed with sufficient
                            depth, it is practically immutable.
                          </span>{" "}
                        </li>{" "}
                      </ul>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <h3 className="text-xl font-bold text-[#E8EEF2] mb-6 text-center">
              {" "}
              Three-Step Verification Process
            </h3>{" "}
            <div className="grid md:grid-cols-3 gap-6">
              {" "}
              {verificationSteps.map((step) => (
                <Card
                  key={step.step}
                  className="bg-[#1A2332] border-[#2D3F54]"
                  data-testid={`card-step-${step.step}`}
                >
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-center gap-3 mb-2">
                      {" "}
                      <div className="w-8 h-8 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-sm font-bold">
                        {" "}
                        {step.step}
                      </div>{" "}
                      <step.icon className="w-5 h-5 text-[#64FFDA]" />{" "}
                    </div>{" "}
                    <CardTitle className="text-[#E8EEF2] text-lg">{step.title}</CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-2">
                    {" "}
                    <p className="text-sm text-[#A0B1C0]">{step.description}</p>{" "}
                    <p className="text-xs text-[#A0B1C0]/70">{step.howTo}</p>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Verification Tools */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <Tabs defaultValue="certificate" className="space-y-6">
              {" "}
              <TabsList
                className="bg-[#1A2332] border border-[#2D3F54]"
                data-testid="tabs-verification"
              >
                {" "}
                <TabsTrigger value="certificate" data-testid="tab-certificate">
                  {" "}
                  <Search className="w-4 h-4 mr-2" /> Certificate ID
                </TabsTrigger>{" "}
                <TabsTrigger value="hash" data-testid="tab-hash">
                  {" "}
                  <Hash className="w-4 h-4 mr-2" /> Document Hash
                </TabsTrigger>{" "}
                <TabsTrigger value="proof" data-testid="tab-proof">
                  {" "}
                  <FileCheck className="w-4 h-4 mr-2" /> Manual Proof
                </TabsTrigger>{" "}
                <TabsTrigger value="package" data-testid="tab-package">
                  {" "}
                  <Package className="w-4 h-4 mr-2" /> Verify Package
                </TabsTrigger>{" "}
              </TabsList>{" "}
              {/* Verify by Certificate ID */}
              <TabsContent value="certificate">
                {" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                      {" "}
                      <Search className="w-5 h-5 text-[#64FFDA]" /> Verify by Certificate ID
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div
                      id="cert-instructions"
                      className="p-3 rounded-lg bg-[#0d1117]/50 border border-[#2D3F54]/50 text-xs text-[#A0B1C0] space-y-1"
                      data-testid="text-cert-instructions"
                    >
                      {" "}
                      <p className="text-[#E8EEF2] font-medium text-sm">Instructions</p>{" "}
                      <p>
                        If you have received a Halogate verification certificate (format:
                        HG-CERT-xxx or HG-BTC-xxx), enter it below to retrieve the full
                        cryptographic proof record. The certificate contains the document hash,
                        Merkle proof path, and Bitcoin transaction details needed for independent
                        verification.
                      </p>{" "}
                      <p>
                        After lookup, you can download the certificate as a JSON file and verify it
                        offline, or download the full Verification Package for end-to-end Bitcoin
                        proof chain verification.
                      </p>{" "}
                    </div>{" "}
                    <div className="flex gap-3">
                      {" "}
                      <Input
                        placeholder="HG-CERT-xxx or HG-BTC-xxx"
                        value={certificateId}
                        onChange={(e) => setCertificateId(e.target.value)}
                        className="bg-[#0d1117] border-[#2D3F54] text-[#E8EEF2] placeholder:text-[#A0B1C0]/50"
                        data-testid="input-certificate-id"
                        onKeyDown={(e) => e.key === "Enter" && lookupCertificate()}
                        aria-label="Certificate ID"
                        aria-describedby="cert-instructions"
                      />{" "}
                      <Button
                        onClick={lookupCertificate}
                        disabled={certLoading || !certificateId.trim()}
                        className="bg-[#64FFDA] text-[#0d1117] hover:bg-[#64FFDA]/80"
                        data-testid="button-lookup-certificate"
                      >
                        {" "}
                        {certLoading ? "Looking up..." : "Lookup"}
                      </Button>{" "}
                    </div>{" "}
                    {certError && (
                      <div
                        className="flex items-center gap-2 text-red-400 text-sm"
                        data-testid="text-cert-error"
                        role="alert"
                        aria-live="assertive"
                      >
                        {" "}
                        <XCircle className="w-4 h-4" /> {certError}
                      </div>
                    )}
                    {certificate && (
                      <div className="space-y-4" data-testid="certificate-details">
                        {" "}
                        <div className="flex items-center gap-2 text-emerald-400">
                          {" "}
                          <CheckCircle2 className="w-5 h-5" />{" "}
                          <span className="font-medium">Certificate Found</span>{" "}
                        </div>{" "}
                        <div className="grid gap-3 p-4 rounded-lg bg-[#0d1117] border border-[#2D3F54]">
                          {" "}
                          <DetailRow
                            label="Certificate ID"
                            value={certificate.certificateId}
                            testId="text-cert-id"
                          />{" "}
                          <DetailRow
                            label="Document Title"
                            value={certificate.documentTitle || "N/A"}
                            testId="text-cert-title"
                          />{" "}
                          <DetailRow
                            label="Document Hash"
                            value={certificate.documentHash}
                            testId="text-cert-hash"
                            mono
                          />{" "}
                          <DetailRow
                            label="Merkle Root"
                            value={certificate.merkleRoot}
                            testId="text-cert-root"
                            mono
                          />{" "}
                          <DetailRow label="Network" value="Bitcoin" testId="text-cert-chain" />{" "}
                          <DetailRow
                            label="Transaction Hash"
                            value={certificate.transactionHash}
                            testId="text-cert-tx"
                            mono
                          />{" "}
                          <DetailRow
                            label="Block Height"
                            value={String(certificate.blockNumber)}
                            testId="text-cert-block"
                          />{" "}
                          <DetailRow
                            label="Hash Algorithm"
                            value={certificate.hashAlgorithm || "sha256"}
                            testId="text-cert-algo"
                          />{" "}
                          <DetailRow
                            label="Anchored At"
                            value={
                              certificate.anchoredAt
                                ? new Date(certificate.anchoredAt).toLocaleString()
                                : "N/A"
                            }
                            testId="text-cert-anchored"
                          />{" "}
                          <DetailRow
                            label="Issued At"
                            value={
                              certificate.issuedAt
                                ? new Date(certificate.issuedAt).toLocaleString()
                                : "N/A"
                            }
                            testId="text-cert-issued"
                          />{" "}
                        </div>{" "}
                        {certificate.transactionHash && (
                          <a
                            href={`https://mempool.space/tx/${certificate.transactionHash}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 text-sm text-[#F7931A] hover:underline"
                            data-testid="link-cert-explorer"
                          >
                            {" "}
                            <SiBitcoin className="w-4 h-4" /> View on mempool.space
                            <ExternalLink className="w-3 h-3" />{" "}
                          </a>
                        )}
                        <div className="flex flex-wrap gap-2">
                          {" "}
                          <Button
                            variant="outline"
                            onClick={downloadCertificateJson}
                            className="border-[#64FFDA]/30 text-[#64FFDA]"
                            data-testid="button-download-certificate"
                          >
                            {" "}
                            <Download className="w-4 h-4 mr-2" /> Download Certificate (JSON)
                          </Button>{" "}
                          <Button
                            variant="outline"
                            onClick={() => downloadVerificationPackage(certificate.certificateId)}
                            className="border-[#F7931A]/30 text-[#F7931A]"
                            data-testid="button-download-verification-package"
                          >
                            {" "}
                            <Package className="w-4 h-4 mr-2" /> Download Verification Package
                          </Button>{" "}
                        </div>{" "}
                      </div>
                    )}
                  </CardContent>{" "}
                </Card>{" "}
              </TabsContent>{" "}
              {/* Verify by Document Hash */}
              <TabsContent value="hash">
                {" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                      {" "}
                      <Hash className="w-5 h-5 text-[#64FFDA]" /> Verify by Document Hash
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div
                      className="p-3 rounded-lg bg-[#0d1117]/50 border border-[#2D3F54]/50 text-xs text-[#A0B1C0] space-y-1"
                      data-testid="text-hash-instructions"
                    >
                      {" "}
                      <p className="text-[#E8EEF2] font-medium text-sm">Instructions</p>{" "}
                      <p>
                        Drag and drop (or click to select) the compliance document you want to
                        verify. Your file is{" "}
                        <strong className="text-[#E8EEF2]">never uploaded</strong> to any server.
                        The SHA-256 hash is computed entirely within your browser using the Web
                        Crypto API.
                      </p>{" "}
                      <p>
                        Once computed, scroll down to the{" "}
                        <strong className="text-[#E8EEF2]">Merkle Trees</strong> section and expand
                        the relevant tree to find a matching document hash. A match confirms the
                        document is included in the anchored evidence set and has not been altered.
                      </p>{" "}
                    </div>{" "}
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label="Upload file for hash verification"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          document.getElementById("file-upload-input")?.click();
                        }
                      }}
                      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                        dragOver
                          ? "border-[#64FFDA] bg-[#64FFDA]/10"
                          : "border-[#2D3F54] hover:border-[#64FFDA]/50"
                      }`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOver(true);
                      }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={handleFileDrop}
                      onClick={() => document.getElementById("file-upload-input")?.click()}
                      data-testid="dropzone-file-upload"
                    >
                      {" "}
                      <FileCheck className="w-10 h-10 text-[#A0B1C0] mx-auto mb-3" />{" "}
                      <p className="text-[#A0B1C0] mb-1">
                        {" "}
                        {hashingFile
                          ? "Computing SHA-256 hash..."
                          : "Drag & drop a file here, or click to select"}
                      </p>{" "}
                      <p className="text-xs text-[#A0B1C0]/60">
                        {" "}
                        The file never leaves your browser. Hash is computed client-side using Web
                        Crypto API.
                      </p>{" "}
                      <input
                        id="file-upload-input"
                        type="file"
                        className="hidden"
                        onChange={handleFileSelect}
                        data-testid="input-file-upload"
                      />{" "}
                    </div>{" "}
                    {fileHash && !fileHash.startsWith("Error") && (
                      <div className="space-y-2" data-testid="hash-result">
                        {" "}
                        <div className="text-sm text-[#A0B1C0]">SHA-256 Hash:</div>{" "}
                        <code
                          className="block p-3 rounded bg-[#0d1117] border border-[#2D3F54] text-[#64FFDA] text-xs font-mono break-all"
                          data-testid="text-computed-hash"
                        >
                          {" "}
                          {fileHash}
                        </code>{" "}
                        <p className="text-xs text-[#A0B1C0]/60">
                          {" "}
                          Compare this hash against leaf hashes in the Merkle Trees section below to
                          find matching proofs.
                        </p>{" "}
                      </div>
                    )}
                    {fileHash && fileHash.startsWith("Error") && (
                      <div className="flex items-center gap-2 text-red-400 text-sm">
                        {" "}
                        <XCircle className="w-4 h-4" /> {fileHash}
                      </div>
                    )}
                  </CardContent>{" "}
                </Card>{" "}
              </TabsContent>{" "}
              {/* Manual Proof Verification */}
              <TabsContent value="proof">
                {" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                      {" "}
                      <FileCheck className="w-5 h-5 text-[#64FFDA]" /> Manual Proof Verification
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div
                      className="p-3 rounded-lg bg-[#0d1117]/50 border border-[#2D3F54]/50 text-xs text-[#A0B1C0] space-y-1"
                      data-testid="text-proof-instructions"
                    >
                      {" "}
                      <p className="text-[#E8EEF2] font-medium text-sm">Instructions</p>{" "}
                      <p>
                        lets you manually verify a Merkle inclusion proof. You need three pieces of
                        data, all of which are included in a downloaded certificate JSON file:
                      </p>{" "}
                      <ol className="list-decimal list-inside space-y-1 mt-1">
                        {" "}
                        <li>
                          <strong className="text-[#E8EEF2]">Document Hash</strong> - The SHA-256
                          hash of the document (the "leaf" in the Merkle tree)
                        </li>{" "}
                        <li>
                          <strong className="text-[#E8EEF2]">Proof Path</strong> - A JSON array of
                          sibling hashes and their positions. Each entry has a{" "}
                          <code className="text-[#64FFDA]">hash</code> and{" "}
                          <code className="text-[#64FFDA]">position</code> ("left" or "right") field
                        </li>{" "}
                        <li>
                          <strong className="text-[#E8EEF2]">Merkle Root</strong> - The expected
                          root hash (tenant root or meta-root anchored on Bitcoin)
                        </li>{" "}
                      </ol>{" "}
                      <p className="mt-1">
                        The portal will recompute the Merkle root by hashing the document hash with
                        each sibling in sequence. If the computed root matches the expected root,
                        the proof is valid. For full end-to-end verification including meta-proof
                        and Bitcoin anchor, use the "Verify Package" tab.
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <label htmlFor="leaf-hash" className="block text-sm text-[#A0B1C0] mb-1">
                        Document Hash (SHA-256)
                      </label>{" "}
                      <Input
                        id="leaf-hash"
                        placeholder="0x..."
                        value={leafHash}
                        onChange={(e) => setLeafHash(e.target.value)}
                        className="bg-[#0d1117] border-[#2D3F54] text-[#E8EEF2] font-mono text-sm"
                        data-testid="input-leaf-hash"
                      />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <label htmlFor="proof-path" className="block text-sm text-[#A0B1C0] mb-1">
                        Proof Path (JSON Array)
                      </label>{" "}
                      <Input
                        id="proof-path"
                        placeholder='[{"hash":"abc...","position":"right"},{"hash":"def...","position":"left"}]'
                        value={proofPathJson}
                        onChange={(e) => setProofPathJson(e.target.value)}
                        className="bg-[#0d1117] border-[#2D3F54] text-[#E8EEF2] font-mono text-sm"
                        data-testid="input-proof-path"
                      />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <label htmlFor="merkle-root" className="block text-sm text-[#A0B1C0] mb-1">
                        Merkle Root
                      </label>{" "}
                      <Input
                        id="merkle-root"
                        placeholder="0x..."
                        value={merkleRoot}
                        onChange={(e) => setMerkleRoot(e.target.value)}
                        className="bg-[#0d1117] border-[#2D3F54] text-[#E8EEF2] font-mono text-sm"
                        data-testid="input-merkle-root"
                      />{" "}
                    </div>{" "}
                    <Button
                      onClick={() => verifyProofMutation.mutate()}
                      disabled={
                        verifyProofMutation.isPending || !leafHash || !proofPathJson || !merkleRoot
                      }
                      className="bg-[#64FFDA] text-[#0d1117] hover:bg-[#64FFDA]/80"
                      data-testid="button-verify-proof"
                    >
                      {" "}
                      {verifyProofMutation.isPending ? "Verifying..." : "Verify Proof"}
                    </Button>{" "}
                    {proofResult && (
                      <div
                        className={`flex items-center gap-2 text-sm ${proofResult.valid ? "text-emerald-400" : "text-red-400"}`}
                        data-testid="text-proof-result"
                        role="status"
                        aria-live="polite"
                      >
                        {" "}
                        {proofResult.valid ? (
                          <>
                            {" "}
                            <CheckCircle2 className="w-5 h-5" />{" "}
                            <span className="font-medium">Proof is VALID</span>{" "}
                          </>
                        ) : (
                          <>
                            {" "}
                            <XCircle className="w-5 h-5" />{" "}
                            <span className="font-medium">Proof is INVALID</span>{" "}
                          </>
                        )}
                      </div>
                    )}
                    {proofError && (
                      <div
                        className="flex items-center gap-2 text-red-400 text-sm"
                        data-testid="text-proof-error"
                        role="alert"
                        aria-live="assertive"
                      >
                        {" "}
                        <XCircle className="w-4 h-4" /> {proofError}
                      </div>
                    )}
                  </CardContent>{" "}
                </Card>{" "}
              </TabsContent>{" "}
              {/* Verify Full Package (meta-proof chain: document -> tenant root -> meta root -> Bitcoin) */}
              <TabsContent value="package">
                {" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                      {" "}
                      <Package className="w-5 h-5 text-[#F7931A]" /> Verify Full Proof Chain
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div
                      className="p-3 rounded-lg bg-[#0d1117]/50 border border-[#2D3F54]/50 text-xs text-[#A0B1C0] space-y-1"
                      data-testid="text-package-instructions"
                    >
                      {" "}
                      <p className="text-[#E8EEF2] font-medium text-sm">Instructions</p>{" "}
                      <p>
                        Paste a complete Verification Package JSON to validate the entire proof
                        chain end-to-end:
                      </p>{" "}
                      <ol className="list-decimal list-inside space-y-1 mt-1">
                        {" "}
                        <li>
                          <strong className="text-[#E8EEF2]">Document Hash</strong> walks through
                          the <strong className="text-[#E8EEF2]">tenant proof path</strong> to the
                          tenant Merkle root
                        </li>{" "}
                        <li>
                          <strong className="text-[#E8EEF2]">Tenant root</strong> walks through the{" "}
                          <strong className="text-[#E8EEF2]">meta proof path</strong> to the
                          meta-root
                        </li>{" "}
                        <li>
                          <strong className="text-[#E8EEF2]">Meta-root</strong> is compared against
                          the <strong className="text-[#E8EEF2]">Bitcoin OP_RETURN</strong> data
                        </li>{" "}
                        <li>
                          <strong className="text-[#E8EEF2]">Bitcoin transaction</strong> is
                          referenced for independent confirmation on mempool.space
                        </li>{" "}
                      </ol>{" "}
                      <p className="mt-1">
                        You can obtain a Verification Package by downloading it from a certificate
                        lookup above, or from the Evidence Anchoring dashboard in your Halogate
                        portal.
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <label htmlFor="package-json" className="block text-sm text-[#A0B1C0] mb-1">
                        Verification Package (JSON)
                      </label>{" "}
                      <Textarea
                        id="package-json"
                        placeholder='{"version":"2.0","platform":"Halogate","documentHash":"...","tenantProof":{...},"metaProof":{...},"bitcoinAnchor":{...}}'
                        value={packageJson}
                        onChange={(e) => setPackageJson(e.target.value)}
                        className="bg-[#0d1117] border-[#2D3F54] text-[#E8EEF2] font-mono text-xs min-h-[120px]"
                        data-testid="input-package-json"
                      />{" "}
                    </div>{" "}
                    <Button
                      onClick={() => verifyPackageMutation.mutate()}
                      disabled={verifyPackageMutation.isPending || !packageJson.trim()}
                      className="bg-[#F7931A] text-white"
                      data-testid="button-verify-package"
                    >
                      {" "}
                      {verifyPackageMutation.isPending ? (
                        <>
                          {" "}
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying...
                        </>
                      ) : (
                        <>
                          {" "}
                          <SiBitcoin className="w-4 h-4 mr-2" /> Verify Full Chain
                        </>
                      )}
                    </Button>{" "}
                    {packageResult && (
                      <div className="space-y-3" data-testid="package-verification-result">
                        {" "}
                        <div
                          className={`flex items-center gap-2 text-base font-medium ${packageResult.valid ? "text-emerald-400" : "text-red-400"}`}
                          role="status"
                          aria-live="polite"
                        >
                          {" "}
                          {packageResult.valid ? (
                            <>
                              {" "}
                              <CheckCircle2 className="w-6 h-6" /> Full proof chain is VALID
                            </>
                          ) : (
                            <>
                              {" "}
                              <XCircle className="w-6 h-6" /> Proof chain verification FAILED
                            </>
                          )}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          {packageResult.steps.map((step, i) => (
                            <div
                              key={i}
                              className={`flex items-start gap-3 p-3 rounded-lg border ${step.passed ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/20"}`}
                              data-testid={`package-step-${i}`}
                            >
                              {" "}
                              {step.passed ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                              ) : (
                                <XCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                              )}
                              <div>
                                {" "}
                                <p
                                  className={`text-sm font-medium ${step.passed ? "text-emerald-400" : "text-red-400"}`}
                                >
                                  {step.step}
                                </p>{" "}
                                <p className="text-xs text-[#A0B1C0] mt-0.5">{step.detail}</p>{" "}
                              </div>{" "}
                            </div>
                          ))}
                        </div>{" "}
                      </div>
                    )}
                    {packageError && (
                      <div
                        className="flex items-center gap-2 text-red-400 text-sm"
                        data-testid="text-package-error"
                        role="alert"
                        aria-live="assertive"
                      >
                        {" "}
                        <XCircle className="w-4 h-4" /> {packageError}
                      </div>
                    )}
                  </CardContent>{" "}
                </Card>{" "}
              </TabsContent>{" "}
            </Tabs>{" "}
          </div>{" "}
        </section>{" "}
        {/* Bitcoin Anchor History */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6 flex items-center gap-2">
              {" "}
              <SiBitcoin className="w-6 h-6 text-[#F7931A]" /> Bitcoin Anchor History
            </h2>{" "}
            <div
              className="p-3 rounded-lg bg-[#1A2332] border border-[#2D3F54] text-xs text-[#A0B1C0] mb-6 space-y-1"
              data-testid="text-anchors-guide"
            >
              {" "}
              <p className="text-[#E8EEF2] font-medium text-sm">What are these anchors?</p>{" "}
              <p>
                Each row below represents a Bitcoin transaction that permanently records a Merkle
                root via OP_RETURN. Click any transaction ID to open it on mempool.space, where you
                can independently confirm the transaction exists, view the block height and
                timestamp, and verify the embedded OP_RETURN data contains the anchored root.
                Halogate batches evidence daily and anchors the combined meta-root to Bitcoin.
              </p>{" "}
            </div>{" "}
            {btcAnchorsLoading ? (
              <div className="text-[#A0B1C0] text-center py-8" role="status" aria-live="polite">
                Loading Bitcoin anchors...
              </div>
            ) : btcAnchors.length > 0 ? (
              <div className="overflow-x-auto">
                {" "}
                <table className="w-full text-left" data-testid="table-btc-anchors">
                  {" "}
                  <thead>
                    {" "}
                    <tr className="border-b border-[#2D3F54] text-[#A0B1C0] text-sm">
                      {" "}
                      <th className="py-3 px-4">Type</th>{" "}
                      <th className="py-3 px-4">Bitcoin TxID</th>{" "}
                      <th className="py-3 px-4">Block Height</th>{" "}
                      <th className="py-3 px-4">Confirmations</th>{" "}
                      <th className="py-3 px-4">Leaves</th> <th className="py-3 px-4">Cadence</th>{" "}
                      <th className="py-3 px-4">Status</th> <th className="py-3 px-4">Date</th>{" "}
                    </tr>{" "}
                  </thead>{" "}
                  <tbody>
                    {" "}
                    {btcAnchors.map((anchor) => (
                      <tr
                        key={anchor.id}
                        className="border-b border-[#2D3F54]/50 hover:bg-[#1A2332]/50"
                        data-testid={`row-btc-anchor-${anchor.id}`}
                      >
                        {" "}
                        <td className="py-3 px-4">
                          {" "}
                          <Badge
                            variant="outline"
                            className={`border-[#2D3F54] text-xs ${anchor.anchorType === "meta_root" ? "text-[#F7931A]" : "text-[#A0B1C0]"}`}
                          >
                            {" "}
                            {anchor.anchorType === "meta_root" ? "Meta Root" : "Tenant Root"}
                          </Badge>{" "}
                        </td>{" "}
                        <td className="py-3 px-4">
                          {" "}
                          {anchor.bitcoinTxId ? (
                            <a
                              href={`https://mempool.space/tx/${anchor.bitcoinTxId}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#F7931A] text-xs font-mono flex items-center gap-1 hover:underline"
                              data-testid={`link-btc-tx-${anchor.id}`}
                            >
                              {" "}
                              {anchor.bitcoinTxId.slice(0, 16)}...
                              <ExternalLink className="w-3 h-3" />{" "}
                            </a>
                          ) : (
                            <span className="text-xs text-[#A0B1C0]/50">Pending</span>
                          )}
                        </td>{" "}
                        <td className="py-3 px-4 text-sm font-mono text-[#A0B1C0]">
                          {" "}
                          {anchor.bitcoinBlockHeight
                            ? `#${anchor.bitcoinBlockHeight.toLocaleString()}`
                            : "N/A"}
                        </td>{" "}
                        <td className="py-3 px-4">
                          {" "}
                          <Badge
                            variant="outline"
                            className={`text-xs ${anchor.confirmations >= 6 ? "border-emerald-500/30 text-emerald-400" : "border-amber-500/30 text-amber-400"}`}
                          >
                            {" "}
                            {anchor.confirmations}
                          </Badge>{" "}
                        </td>{" "}
                        <td className="py-3 px-4 text-sm text-[#A0B1C0]">{anchor.leafCount}</td>{" "}
                        <td className="py-3 px-4 text-sm text-[#A0B1C0] capitalize">
                          {anchor.anchorCadence || "daily"}
                        </td>{" "}
                        <td className="py-3 px-4">
                          {" "}
                          <Badge
                            variant="outline"
                            className={`text-xs ${
                              anchor.status === "confirmed"
                                ? "border-emerald-500/30 text-emerald-400"
                                : anchor.status === "pending"
                                  ? "border-amber-500/30 text-amber-400"
                                  : "border-red-500/30 text-red-400"
                            }`}
                          >
                            {" "}
                            {anchor.status}
                          </Badge>{" "}
                        </td>{" "}
                        <td className="py-3 px-4 text-sm text-[#A0B1C0]">
                          {" "}
                          {anchor.createdAt
                            ? new Date(anchor.createdAt).toLocaleDateString()
                            : "N/A"}
                        </td>{" "}
                      </tr>
                    ))}
                  </tbody>{" "}
                </table>{" "}
              </div>
            ) : (
              <div className="text-[#A0B1C0] text-center py-8">No Bitcoin anchors found</div>
            )}
          </div>{" "}
        </section>{" "}
        {/* Merkle Trees Overview */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6 flex items-center gap-2">
              {" "}
              <Shield className="w-6 h-6 text-[#64FFDA]" /> Merkle Trees
            </h2>{" "}
            <div
              className="p-3 rounded-lg bg-[#1A2332] border border-[#2D3F54] text-xs text-[#A0B1C0] mb-6 space-y-1"
              data-testid="text-trees-guide"
            >
              {" "}
              <p className="text-[#E8EEF2] font-medium text-sm">How to use the Merkle Trees</p>{" "}
              <p>
                Each tree below represents a batch of compliance evidence that has been
                cryptographically bundled. The tenant Merkle root from each tree is further
                aggregated into a meta-tree whose root is anchored on Bitcoin. Click a tree to
                expand it and view the individual document hashes (leaves).
              </p>{" "}
              <p>
                To verify a document: compute its SHA-256 hash using the "Document Hash" tool above,
                then find the matching hash in the relevant tree below. A match confirms the
                document is included in the anchored evidence set and has not been altered.
              </p>{" "}
            </div>{" "}
            {treesLoading ? (
              <div className="text-[#A0B1C0] text-center py-8">Loading trees...</div>
            ) : trees && trees.length > 0 ? (
              <div className="space-y-3" data-testid="list-merkle-trees">
                {" "}
                {trees.map((tree) => (
                  <Card
                    key={tree.id}
                    className="bg-[#1A2332] border-[#2D3F54]"
                    data-testid={`card-tree-${tree.id}`}
                  >
                    {" "}
                    <CardContent className="p-0">
                      {" "}
                      <button
                        className="w-full flex items-center justify-between gap-4 p-4 text-left hover:bg-[#0d1117]/30 transition-colors"
                        onClick={() => toggleTreeExpand(tree.id)}
                        data-testid={`button-expand-tree-${tree.id}`}
                      >
                        {" "}
                        <div className="flex items-center gap-3 min-w-0">
                          {" "}
                          {expandedTreeId === tree.id ? (
                            <ChevronDown className="w-4 h-4 text-[#64FFDA] flex-shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-[#A0B1C0] flex-shrink-0" />
                          )}
                          <div className="min-w-0">
                            {" "}
                            <div className="flex flex-wrap items-center gap-2">
                              {" "}
                              <Badge
                                variant="outline"
                                className="border-[#2D3F54] text-[#A0B1C0] text-xs"
                              >
                                {" "}
                                {tree.treeType}
                              </Badge>{" "}
                              <span className="text-sm text-[#E8EEF2]">
                                {tree.leafCount} leaves
                              </span>{" "}
                              <Badge
                                variant="outline"
                                className="border-[#F7931A]/30 text-[#F7931A] text-xs"
                              >
                                {" "}
                                <SiBitcoin className="w-2.5 h-2.5 mr-1" /> Bitcoin
                              </Badge>{" "}
                            </div>{" "}
                            <div
                              className="text-xs font-mono text-[#A0B1C0] mt-1 truncate"
                              data-testid={`text-tree-root-${tree.id}`}
                            >
                              {" "}
                              Root: {tree.merkleRoot}
                            </div>{" "}
                          </div>{" "}
                        </div>{" "}
                        <span className="text-xs text-[#A0B1C0] flex-shrink-0">
                          {" "}
                          {tree.anchoredAt ? new Date(tree.anchoredAt).toLocaleDateString() : ""}
                        </span>{" "}
                      </button>{" "}
                      {expandedTreeId === tree.id && (
                        <div
                          className="border-t border-[#2D3F54] p-4 space-y-2"
                          data-testid={`proofs-tree-${tree.id}`}
                        >
                          {" "}
                          {treeDetails[tree.id]?.proofs?.length ? (
                            <>
                              {" "}
                              {treeDetails[tree.id].proofs.length > 50 && (
                                <div className="text-xs text-[#A0B1C0]/70 mb-2">
                                  {" "}
                                  Showing first 50 of {treeDetails[tree.id].proofs.length} proofs
                                </div>
                              )}
                              {treeDetails[tree.id].proofs.slice(0, 50).map((proof) => (
                                <div
                                  key={proof.id}
                                  className="p-3 rounded bg-[#0d1117] border border-[#2D3F54] text-xs"
                                  data-testid={`proof-${proof.id}`}
                                >
                                  {" "}
                                  <div className="flex flex-wrap items-center gap-2 mb-1">
                                    {" "}
                                    <Badge
                                      variant="outline"
                                      className="border-[#2D3F54] text-[#A0B1C0]"
                                    >
                                      {" "}
                                      Leaf #{proof.leafIndex}
                                    </Badge>{" "}
                                    {proof.documentType && (
                                      <Badge
                                        variant="outline"
                                        className="border-[#2D3F54] text-[#A0B1C0]"
                                      >
                                        {" "}
                                        {proof.documentType}
                                      </Badge>
                                    )}
                                  </div>{" "}
                                  <div className="font-mono text-[#A0B1C0] break-all">
                                    {" "}
                                    Hash: {proof.documentHash}
                                  </div>{" "}
                                  {proof.documentTitle && (
                                    <div className="text-[#A0B1C0]/70 mt-1">
                                      {proof.documentTitle}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </>
                          ) : (
                            <div className="text-[#A0B1C0] text-sm text-center py-2">
                              {" "}
                              {treeDetails[tree.id]
                                ? "No proofs in this tree"
                                : "Loading proofs..."}
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>{" "}
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-[#A0B1C0] text-center py-8">No Merkle trees found</div>
            )}
          </div>{" "}
        </section>{" "}
        {/* Offline Verification Section */}
        <section
          className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]"
          data-testid="section-offline-verification"
        >
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <div className="flex items-center gap-3 mb-6">
              {" "}
              <Terminal className="w-6 h-6 text-[#64FFDA]" />{" "}
              <h2 className="text-2xl font-bold text-[#E8EEF2]"> Offline Verification</h2>{" "}
            </div>{" "}
            <Card className="bg-[#1A2332] border-[#2D3F54]">
              {" "}
              <CardContent className="pt-6 space-y-4">
                {" "}
                <p className="text-sm text-[#A0B1C0]" data-testid="text-offline-intro">
                  {" "}
                  For maximum independence, you can verify evidence without using this portal at
                  all. Halogate provides a standalone verification script that runs on your own
                  machine with only Node.js (v18+) installed. No internet connection to Halogate is
                  required. The script validates the full proof chain: document hash to tenant root
                  to meta-root to Bitcoin OP_RETURN.
                </p>{" "}
                <div className="space-y-3">
                  {" "}
                  <h3 className="text-[#E8EEF2] font-medium text-sm">
                    How to use the offline script
                  </h3>{" "}
                  <div className="space-y-4">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="w-6 h-6 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-xs font-bold flex-shrink-0 mt-0.5">
                        1
                      </div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        {" "}
                        <p className="text-[#E8EEF2] font-medium mb-1">
                          Download the Verification Package
                        </p>{" "}
                        <p>
                          Use the "Certificate ID" tab above to look up a certificate, then click
                          "Download Verification Package" to save the full proof chain JSON. This
                          package contains the document hash, tenant proof path, meta proof path,
                          and Bitcoin anchor details.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="w-6 h-6 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-xs font-bold flex-shrink-0 mt-0.5">
                        2
                      </div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        {" "}
                        <p className="text-[#E8EEF2] font-medium mb-1">
                          Obtain the verification script
                        </p>{" "}
                        <p>
                          Request{" "}
                          <code className="text-[#64FFDA] bg-[#0d1117] px-1.5 py-0.5 rounded text-xs">
                            verify-evidence.cjs
                          </code>{" "}
                          from your Halogate contact. The script is a single file with zero external
                          dependencies.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="w-6 h-6 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-xs font-bold flex-shrink-0 mt-0.5">
                        3
                      </div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        {" "}
                        <p className="text-[#E8EEF2] font-medium mb-1">Run the verification</p>{" "}
                        <p>Open a terminal and run one of the following commands:</p>{" "}
                        <div className="mt-2 space-y-2">
                          {" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">
                              Verify a full verification package (recommended):
                            </p>{" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <code className="block flex-1 p-2 rounded bg-[#0d1117] border border-[#2D3F54] text-[#64FFDA] text-xs font-mono">
                                {" "}
                                node verify-evidence.cjs --package verification-package.json
                              </code>{" "}
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-[#A0B1C0] flex-shrink-0"
                                onClick={() =>
                                  copyToClipboard(
                                    "node verify-evidence.cjs --package verification-package.json",
                                  )
                                }
                                data-testid="button-copy-cmd-pkg"
                                aria-label="Copy package verification command"
                              >
                                {" "}
                                {copiedText ===
                                "node verify-evidence.cjs --package verification-package.json" ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </Button>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">
                              Verify a certificate file:
                            </p>{" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <code className="block flex-1 p-2 rounded bg-[#0d1117] border border-[#2D3F54] text-[#64FFDA] text-xs font-mono">
                                {" "}
                                node verify-evidence.cjs --certificate certificate.json
                              </code>{" "}
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-[#A0B1C0] flex-shrink-0"
                                onClick={() =>
                                  copyToClipboard(
                                    "node verify-evidence.cjs --certificate certificate.json",
                                  )
                                }
                                data-testid="button-copy-cmd-cert"
                                aria-label="Copy certificate verification command"
                              >
                                {" "}
                                {copiedText ===
                                "node verify-evidence.cjs --certificate certificate.json" ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </Button>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">
                              Verify a document file against a proof:
                            </p>{" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <code className="block flex-1 p-2 rounded bg-[#0d1117] border border-[#2D3F54] text-[#64FFDA] text-xs font-mono">
                                {" "}
                                node verify-evidence.cjs --file document.pdf --proof proof.json
                              </code>{" "}
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-[#A0B1C0] flex-shrink-0"
                                onClick={() =>
                                  copyToClipboard(
                                    "node verify-evidence.cjs --file document.pdf --proof proof.json",
                                  )
                                }
                                data-testid="button-copy-cmd-file"
                                aria-label="Copy file verification command"
                              >
                                {" "}
                                {copiedText ===
                                "node verify-evidence.cjs --file document.pdf --proof proof.json" ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </Button>{" "}
                            </div>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="w-6 h-6 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-xs font-bold flex-shrink-0 mt-0.5">
                        4
                      </div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        {" "}
                        <p className="text-[#E8EEF2] font-medium mb-1">
                          Confirm on Bitcoin independently
                        </p>{" "}
                        <p>
                          The script output will include a mempool.space URL. Open it in your
                          browser to confirm the Bitcoin transaction exists. Check that the
                          OP_RETURN data in the transaction contains the meta-root hash that the
                          script computed. This is the final, trustless confirmation that your
                          evidence was anchored to the Bitcoin blockchain at the stated block
                          height.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div
                  className="p-3 rounded-lg bg-[#0d1117] border border-[#2D3F54] text-xs text-[#A0B1C0] mt-4"
                  data-testid="text-offline-note"
                >
                  {" "}
                  <p>
                    <strong className="text-[#E8EEF2]">Note for auditors:</strong> The verification
                    script performs standard SHA-256 hashing and binary Merkle tree traversal to
                    validate the proof chain from document hash through tenant root and meta-root to
                    the Bitcoin OP_RETURN anchor. The script makes no network calls to Halogate
                    servers. The only external reference is the mempool.space URL for on-chain
                    confirmation, which you navigate to manually. For a complete guide, visit the{" "}
                    <a href="/auditor-guide" className="text-[#64FFDA] hover:underline">
                      Auditor Verification Guide
                    </a>
                    .
                  </p>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        {/* Footer */}
        <footer
          className="py-12 px-4 sm:px-6 border-t border-[#2D3F54] bg-[#0a0e14]"
          data-testid="footer-verification"
        >
          {" "}
          <div className="max-w-4xl mx-auto text-center">
            {" "}
            <div className="flex items-center justify-center gap-3 mb-4">
              {" "}
              <ShieldCheck className="w-6 h-6 text-[#64FFDA]" />{" "}
              <span className="text-lg font-bold text-[#E8EEF2]">Halogate</span>{" "}
            </div>{" "}
            <p className="text-sm text-[#A0B1C0] mb-2" data-testid="text-footer-tagline">
              {" "}
              Tamper-evident compliance evidence — cryptographically verifiable by any auditor
            </p>{" "}
            <p className="text-xs text-[#A0B1C0]/50">
              {" "}
              All verification data is publicly accessible. No login required. No data is
              transmitted during client-side hash computation. Evidence integrity anchored via
              Bitcoin OP_RETURN.
            </p>{" "}
          </div>{" "}
        </footer>{" "}
      </div>{" "}
    </PublicLayout>
  );
}

function DetailRow({
  label,
  value,
  testId,
  mono,
}: {
  label: string;
  value: string;
  testId: string;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1">
      {" "}
      <span className="text-sm text-[#A0B1C0] sm:w-40 flex-shrink-0">{label}:</span>{" "}
      <span
        className={`text-sm text-[#E8EEF2] break-all ${mono ? "font-mono text-xs" : ""}`}
        data-testid={testId}
      >
        {" "}
        {value || "N/A"}
      </span>{" "}
    </div>
  );
}
