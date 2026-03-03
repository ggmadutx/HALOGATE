import { useState, useCallback, useEffect } from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
} from "lucide-react";

interface VerificationStats {
  totalTrees: number;
  totalProofs: number;
  totalCertificates: number;
  totalAnchors: number;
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

export default function AuditorVerificationPortal() {
  const breadcrumbs = [{ label: "Auditor Verification Portal" }];

  useEffect(() => {
    document.title = "Independent Verification Portal | Halogate";
    const metaDescription = document.querySelector('meta[name="description"]');
    const content = "Independently verify Halogate's blockchain-anchored compliance evidence. Zero-trust verification of SHA-256 hashes, Merkle proofs, and on-chain anchors.";
    if (metaDescription) {
      metaDescription.setAttribute("content", content);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = content;
      document.head.appendChild(meta);
    }
  }, []);

  const { data: stats, isLoading: statsLoading } = useQuery<VerificationStats>({
    queryKey: ["/api/public/verification/stats"],
  });

  const { data: anchors, isLoading: anchorsLoading } = useQuery<Anchor[]>({
    queryKey: ["/api/public/verification/anchors"],
  });

  const { data: trees, isLoading: treesLoading } = useQuery<MerkleTree[]>({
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
      const res = await fetch(`/api/public/verification/verify/${encodeURIComponent(certificateId.trim())}`, { credentials: "include" });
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
        const res = await fetch(`/api/public/verification/verify/${encodeURIComponent(query)}`, { credentials: "include" });
        if (!res.ok) {
          setHeroSearchError("Certificate not found. Verify the certificate ID is correct.");
          return;
        }
        const data = await res.json();
        setHeroSearchResult(data);
        return;
      }

      const searchRes = await fetch(`/api/public/verification/search?q=${encodeURIComponent(query)}`, { credentials: "include" });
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

      const certRes = await fetch(`/api/public/verification/verify/${encodeURIComponent(query)}`, { credentials: "include" });
      if (certRes.ok) {
        const data = await certRes.json();
        setHeroSearchResult(data);
        return;
      }

      setHeroSearchError("No matching certificate found. Try a certificate ID (HG-CERT-xxx), document hash, or transaction hash.");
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
    const blob = new Blob([JSON.stringify(heroSearchResult, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${heroSearchResult.certificateId || "certificate"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [heroSearchResult]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (id) {
      setHeroSearchQuery(id);
      setTimeout(() => {
        setHeroSearchLoading(true);
        setHeroSearchError("");
        fetch(`/api/public/verification/verify/${encodeURIComponent(id)}`, { credentials: "include" })
          .then(res => {
            if (!res.ok) {
              setHeroSearchError("Certificate not found");
              return null;
            }
            return res.json();
          })
          .then(data => { if (data) setHeroSearchResult(data); })
          .catch(() => setHeroSearchError("Failed to verify"))
          .finally(() => setHeroSearchLoading(false));
      }, 100);
    }
  }, []);

  const computeFileHash = useCallback(async (file: File) => {
    setHashingFile(true);
    setFileHash("");
    try {
      const hashBuffer = await crypto.subtle.digest('SHA-256', new Uint8Array(await file.arrayBuffer()));
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      setFileHash(hash);
    } catch {
      setFileHash("Error computing hash");
    } finally {
      setHashingFile(false);
    }
  }, []);

  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) computeFileHash(file);
  }, [computeFileHash]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) computeFileHash(file);
  }, [computeFileHash]);

  const verifyProofMutation = useMutation({
    mutationFn: async () => {
      let parsedPath: ProofStep[];
      try {
        parsedPath = JSON.parse(proofPathJson);
        if (!Array.isArray(parsedPath) || !parsedPath.every(p => p.hash && p.position)) {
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

  const toggleTreeExpand = useCallback(async (treeId: number) => {
    if (expandedTreeId === treeId) {
      setExpandedTreeId(null);
      return;
    }
    setExpandedTreeId(treeId);
    if (!treeDetails[treeId]) {
      try {
        const res = await fetch(`/api/public/verification/trees/${treeId}`, { credentials: "include" });
        if (res.ok) {
          const detail = await res.json();
          setTreeDetails(prev => ({ ...prev, [treeId]: detail }));
        }
      } catch {}
    }
  }, [expandedTreeId, treeDetails]);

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
      description: "Compute the SHA-256 hash of your document and compare it against the document hash stored in the Merkle tree.",
      howTo: "Use the 'Document Hash' tab below: drag and drop any compliance document. The SHA-256 hash is computed entirely in your browser and never transmitted. Compare the result against the hashes listed in the Merkle Trees section.",
      icon: Hash,
    },
    {
      step: 2,
      title: "Merkle Inclusion",
      description: "Verify the proof path from the document hash to the Merkle root, confirming the document is part of the anchored batch.",
      howTo: "Use the 'Manual Proof' tab: paste the document hash, proof path (from the downloaded certificate JSON), and the expected Merkle root. The portal will recompute the root from the proof path and tell you if it matches.",
      icon: FileCheck,
    },
    {
      step: 3,
      title: "On-Chain Confirmation",
      description: "Check the Merkle root against the blockchain transaction using a public block explorer. No trust required.",
      howTo: "Click any transaction hash link in the 'Blockchain Anchors' table below to open the transaction on Etherscan or BaseScan. Confirm the Merkle root appears in the transaction data and note the block timestamp.",
      icon: Link2,
    },
  ];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      <div className="min-h-screen bg-[#0d1117]">
        {/* Hero Section */}
        <section className="relative py-24 px-4 sm:px-6 border-b border-[#2D3F54] overflow-hidden" aria-label="Evidence verification search">
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-900/10 via-transparent to-transparent pointer-events-none" />
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500/20 to-[#64FFDA]/10 border border-[#64FFDA]/30 flex items-center justify-center" data-testid="icon-halogate-shield">
                <ShieldCheck className="w-8 h-8 text-[#64FFDA]" />
              </div>
            </div>
            <Badge className="mb-6 bg-[#64FFDA]/20 text-[#64FFDA] border-[#64FFDA]/30 text-xs uppercase tracking-wide" data-testid="badge-portal-hero">
              Zero-Trust Verification
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-[#E8EEF2] mb-4" data-testid="text-hero-title">
              Independent Evidence Verification
            </h1>
            <p className="text-xl text-[#A0B1C0] mb-10 max-w-3xl mx-auto" data-testid="text-hero-subtitle">
              Verify the authenticity and integrity of blockchain-anchored compliance evidence
            </p>

            <div className="max-w-2xl mx-auto mb-8">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A0B1C0]/50" />
                  <Input
                    placeholder="Enter certificate ID, document hash, or transaction hash..."
                    value={heroSearchQuery}
                    onChange={(e) => setHeroSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && heroSearch()}
                    className="h-12 pl-12 bg-[#1A2332] border-[#2D3F54] text-[#E8EEF2] placeholder:text-[#A0B1C0]/40 text-base"
                    data-testid="input-verify-search"
                    aria-label="Search by certificate ID, document hash, or transaction hash"
                  />
                </div>
                <Button
                  onClick={heroSearch}
                  disabled={heroSearchLoading || !heroSearchQuery.trim()}
                  className="h-12 px-6 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white border-emerald-500"
                  data-testid="button-verify-submit"
                >
                  {heroSearchLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify"}
                </Button>
              </div>
              <p className="text-xs text-[#A0B1C0]/60 mt-2">
                Example: HG-CERT-xxx or a SHA-256 hash
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                <Shield className="w-3 h-3 mr-1" />
                Cryptographic Proof
              </Badge>
              <Badge variant="outline" className="border-blue-500/30 text-blue-400">
                <Hash className="w-3 h-3 mr-1" />
                SHA-256 Hashes
              </Badge>
              <Badge variant="outline" className="border-purple-500/30 text-purple-400">
                <Link2 className="w-3 h-3 mr-1" />
                On-Chain Anchors
              </Badge>
            </div>
          </div>
        </section>

        {/* Hero Search Results */}
        {(heroSearchResult || heroSearchError) && (
          <section className="py-8 px-4 sm:px-6" data-testid="section-hero-results">
            <div className="max-w-4xl mx-auto">
              {heroSearchError && (
                <Card className="bg-[#1A2332] border-red-500/30" role="alert" aria-live="assertive">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3 text-red-400" data-testid="text-hero-search-error">
                      <XCircle className="w-8 h-8 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-base">Verification Failed</p>
                        <p className="text-sm text-red-400/80 mt-1">{heroSearchError}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
              {heroSearchResult && (
                <Card className="bg-[#1A2332] border-emerald-500/30" data-testid="card-verification-result" role="status" aria-live="polite">
                  <CardContent className="pt-6 space-y-6">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                        </div>
                        <div>
                          <p className="text-emerald-400 font-bold text-lg" data-testid="text-verification-status">Verified</p>
                          <p className="text-2xl font-bold text-[#E8EEF2] font-mono" data-testid="text-result-cert-id">{heroSearchResult.certificateId}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          onClick={downloadHeroCertificate}
                          className="border-[#64FFDA]/30 text-[#64FFDA]"
                          data-testid="button-download-certificate"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download Certificate
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => copyToClipboard(getShareableLink())}
                          className="border-[#2D3F54] text-[#A0B1C0]"
                          data-testid="button-share-verification"
                        >
                          {copiedText === getShareableLink() ? <Check className="w-4 h-4 mr-2 text-emerald-400" /> : <Share2 className="w-4 h-4 mr-2" />}
                          {copiedText === getShareableLink() ? "Link Copied" : "Share Link"}
                        </Button>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <Card className="bg-[#0d1117] border-[#2D3F54]">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm text-[#A0B1C0] flex items-center gap-2">
                            <Lock className="w-4 h-4 text-[#64FFDA]" />
                            Chain of Custody
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Document Hash</p>
                            <p className="text-xs font-mono text-[#E8EEF2] break-all" data-testid="text-result-doc-hash">{heroSearchResult.documentHash}</p>
                          </div>
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Merkle Root</p>
                            <p className="text-xs font-mono text-[#E8EEF2] break-all" data-testid="text-result-merkle-root">{heroSearchResult.merkleRoot}</p>
                          </div>
                          {heroSearchResult.proofPath && heroSearchResult.proofPath.length > 0 && (
                            <div>
                              <p className="text-xs text-[#A0B1C0]/70 mb-1">Proof Path ({heroSearchResult.proofPath.length} steps)</p>
                              <div className="space-y-1" data-testid="list-proof-path">
                                {heroSearchResult.proofPath.map((step, i) => (
                                  <div key={i} className="flex items-center gap-2 text-xs">
                                    <Badge variant="outline" className="border-[#2D3F54] text-[#A0B1C0] text-[10px] px-1.5">
                                      {step.position}
                                    </Badge>
                                    <span className="font-mono text-[#A0B1C0] truncate">{step.hash.slice(0, 24)}...</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      <Card className="bg-[#0d1117] border-[#2D3F54]">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm text-[#A0B1C0] flex items-center gap-2">
                            <Blocks className="w-4 h-4 text-[#64FFDA]" />
                            Blockchain Proof
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Transaction Hash</p>
                            {heroSearchResult.explorerUrl ? (
                              <a
                                href={heroSearchResult.explorerUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-mono text-[#64FFDA] break-all flex items-start gap-1 hover:underline"
                                data-testid="link-result-tx-hash"
                              >
                                {heroSearchResult.transactionHash}
                                <ExternalLink className="w-3 h-3 flex-shrink-0 mt-0.5" />
                              </a>
                            ) : (
                              <p className="text-xs font-mono text-[#E8EEF2] break-all" data-testid="text-result-tx-hash">{heroSearchResult.transactionHash || "N/A"}</p>
                            )}
                          </div>
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Block Number</p>
                            <p className="text-sm font-mono text-[#E8EEF2]" data-testid="text-result-block">{heroSearchResult.blockNumber || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Network</p>
                            <p className="text-sm text-[#E8EEF2]" data-testid="text-result-network">{heroSearchResult.chain || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Anchor Timestamp</p>
                            <p className="text-sm text-[#E8EEF2]" data-testid="text-result-anchor-time">
                              {heroSearchResult.anchoredAt ? new Date(heroSearchResult.anchoredAt).toLocaleString() : "N/A"}
                            </p>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-[#0d1117] border-[#2D3F54]">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm text-[#A0B1C0] flex items-center gap-2">
                            <FileCheck className="w-4 h-4 text-[#64FFDA]" />
                            Document Details
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Document Title</p>
                            <p className="text-sm text-[#E8EEF2]" data-testid="text-result-doc-title">{heroSearchResult.documentTitle || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Document Type</p>
                            <p className="text-sm text-[#E8EEF2]" data-testid="text-result-doc-type">
                              {(heroSearchResult as any).documentType || "Compliance Evidence"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Hash Algorithm</p>
                            <p className="text-sm text-[#E8EEF2]" data-testid="text-result-algo">{heroSearchResult.hashAlgorithm || "sha256"}</p>
                          </div>
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Anchored Date</p>
                            <p className="text-sm text-[#E8EEF2]" data-testid="text-result-anchored-date">
                              {heroSearchResult.anchoredAt ? new Date(heroSearchResult.anchoredAt).toLocaleDateString() : "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Issued</p>
                            <p className="text-sm text-[#E8EEF2]" data-testid="text-result-issued">
                              {heroSearchResult.issuedAt ? new Date(heroSearchResult.issuedAt).toLocaleDateString() : "N/A"}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    <div className="flex items-center gap-2 p-3 rounded-lg bg-[#0d1117] border border-[#2D3F54]" data-testid="text-shareable-link">
                      <Link2 className="w-4 h-4 text-[#A0B1C0] flex-shrink-0" />
                      <span className="text-xs text-[#A0B1C0]">Shareable verification link:</span>
                      <code className="text-xs font-mono text-[#64FFDA] truncate flex-1">{getShareableLink()}</code>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => copyToClipboard(getShareableLink())}
                        className="flex-shrink-0"
                        data-testid="button-copy-share-link"
                        aria-label="Copy shareable verification link"
                      >
                        {copiedText === getShareableLink() ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-[#A0B1C0]" />}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </section>
        )}

        {/* How It Works */}
        <section className="py-12 px-4 sm:px-6 border-b border-[#2D3F54]" data-testid="section-how-it-works">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-[#E8EEF2] text-center mb-8">How It Works</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center" data-testid="step-submit-hash">
                <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                  <Hash className="w-7 h-7 text-emerald-400" />
                </div>
                <div className="text-xs text-emerald-400 font-medium uppercase tracking-wide mb-1">Step 1</div>
                <h3 className="text-lg font-semibold text-[#E8EEF2] mb-2">Submit Hash</h3>
                <p className="text-sm text-[#A0B1C0]">Enter the evidence hash or certificate ID in the search bar above</p>
              </div>
              <div className="text-center" data-testid="step-verify-on-chain">
                <div className="w-14 h-14 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mx-auto mb-4">
                  <Blocks className="w-7 h-7 text-blue-400" />
                </div>
                <div className="text-xs text-blue-400 font-medium uppercase tracking-wide mb-1">Step 2</div>
                <h3 className="text-lg font-semibold text-[#E8EEF2] mb-2">Verify on Chain</h3>
                <p className="text-sm text-[#A0B1C0]">We check the blockchain for the anchored proof and validate the Merkle path</p>
              </div>
              <div className="text-center" data-testid="step-view-results">
                <div className="w-14 h-14 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-4">
                  <Eye className="w-7 h-7 text-purple-400" />
                </div>
                <div className="text-xs text-purple-400 font-medium uppercase tracking-wide mb-1">Step 3</div>
                <h3 className="text-lg font-semibold text-[#E8EEF2] mb-2">View Results</h3>
                <p className="text-sm text-[#A0B1C0]">See the complete chain of custody and integrity proof with blockchain confirmation</p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Dashboard */}
        <section className="py-12 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Merkle Trees", value: stats?.totalTrees ?? 0, testId: "stat-trees", desc: "Batched evidence groups" },
                { label: "Proofs", value: stats?.totalProofs ?? 0, testId: "stat-proofs", desc: "Individual verifiable items" },
                { label: "Certificates", value: stats?.totalCertificates ?? 0, testId: "stat-certificates", desc: "Issued verification certs" },
                { label: "On-Chain Anchors", value: stats?.totalAnchors ?? 0, testId: "stat-anchors", desc: "Blockchain transactions" },
              ].map((stat) => (
                <Card key={stat.testId} className="bg-[#1A2332] border-[#2D3F54]">
                  <CardContent className="pt-6 text-center">
                    <div className="text-3xl font-bold text-[#64FFDA] mb-1" data-testid={stat.testId}>
                      {statsLoading ? "..." : stat.value.toLocaleString()}
                    </div>
                    <div className="text-sm text-[#E8EEF2] font-medium">{stat.label}</div>
                    <div className="text-xs text-[#A0B1C0] mt-0.5">{stat.desc}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Auditor Guide */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]" data-testid="section-auditor-guide">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <BookOpen className="w-6 h-6 text-[#64FFDA]" />
              <h2 className="text-2xl font-bold text-[#E8EEF2]">
                For Auditors: How to Use This Portal
              </h2>
            </div>
            <Card className="bg-[#1A2332] border-[#2D3F54] mb-8">
              <CardContent className="pt-6">
                <div className="space-y-4 text-sm text-[#A0B1C0]">
                  <p className="text-[#E8EEF2] font-medium text-base" data-testid="text-guide-intro">
                    This portal enables you to independently verify that Halogate's compliance evidence has not been altered since it was cryptographically anchored on public blockchains. No login is required. No data is sent to Halogate during verification. You do not need to trust Halogate at any point in this process.
                  </p>
                  <div className="grid md:grid-cols-2 gap-6 mt-6">
                    <div className="space-y-3">
                      <h3 className="text-[#E8EEF2] font-medium flex items-center gap-2">
                        <Info className="w-4 h-4 text-[#64FFDA]" />
                        What You Can Verify
                      </h3>
                      <ul className="space-y-2 list-none">
                        <li className="flex items-start gap-2">
                          <ArrowRight className="w-3 h-3 text-[#64FFDA] mt-1 flex-shrink-0" />
                          <span>That a specific compliance document (policy, control, DPIA, risk assessment) existed in its current form at a specific point in time</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ArrowRight className="w-3 h-3 text-[#64FFDA] mt-1 flex-shrink-0" />
                          <span>That the document was part of an evidence batch anchored to a public blockchain (Ethereum Sepolia, Base Sepolia)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ArrowRight className="w-3 h-3 text-[#64FFDA] mt-1 flex-shrink-0" />
                          <span>That no document has been added, removed, or modified within an anchored batch after the fact</span>
                        </li>
                      </ul>
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-[#E8EEF2] font-medium flex items-center gap-2">
                        <Info className="w-4 h-4 text-[#64FFDA]" />
                        Prerequisite Knowledge
                      </h3>
                      <ul className="space-y-2 list-none">
                        <li className="flex items-start gap-2">
                          <ArrowRight className="w-3 h-3 text-[#64FFDA] mt-1 flex-shrink-0" />
                          <span><strong className="text-[#E8EEF2]">SHA-256</strong> is a one-way cryptographic hash. If a single byte of a document changes, the hash is completely different.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ArrowRight className="w-3 h-3 text-[#64FFDA] mt-1 flex-shrink-0" />
                          <span><strong className="text-[#E8EEF2]">Merkle Trees</strong> bundle many document hashes into a single root hash. A proof path lets you confirm any leaf is in the tree without seeing all other leaves.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <ArrowRight className="w-3 h-3 text-[#64FFDA] mt-1 flex-shrink-0" />
                          <span><strong className="text-[#E8EEF2]">On-Chain Anchoring</strong> records the Merkle root in a blockchain transaction. Once confirmed, it cannot be altered or deleted.</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h3 className="text-xl font-bold text-[#E8EEF2] mb-6 text-center">
              Three-Step Verification Process
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              {verificationSteps.map((step) => (
                <Card key={step.step} className="bg-[#1A2332] border-[#2D3F54]" data-testid={`card-step-${step.step}`}>
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-sm font-bold">
                        {step.step}
                      </div>
                      <step.icon className="w-5 h-5 text-[#64FFDA]" />
                    </div>
                    <CardTitle className="text-[#E8EEF2] text-lg">{step.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm text-[#A0B1C0]">{step.description}</p>
                    <p className="text-xs text-[#A0B1C0]/70">{step.howTo}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Verification Tools */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          <div className="max-w-5xl mx-auto">
            <Tabs defaultValue="certificate" className="space-y-6">
              <TabsList className="bg-[#1A2332] border border-[#2D3F54]" data-testid="tabs-verification">
                <TabsTrigger value="certificate" data-testid="tab-certificate">
                  <Search className="w-4 h-4 mr-2" />
                  Certificate ID
                </TabsTrigger>
                <TabsTrigger value="hash" data-testid="tab-hash">
                  <Hash className="w-4 h-4 mr-2" />
                  Document Hash
                </TabsTrigger>
                <TabsTrigger value="proof" data-testid="tab-proof">
                  <FileCheck className="w-4 h-4 mr-2" />
                  Manual Proof
                </TabsTrigger>
              </TabsList>

              {/* Verify by Certificate ID */}
              <TabsContent value="certificate">
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  <CardHeader>
                    <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                      <Search className="w-5 h-5 text-[#64FFDA]" />
                      Verify by Certificate ID
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div id="cert-instructions" className="p-3 rounded-lg bg-[#0d1117]/50 border border-[#2D3F54]/50 text-xs text-[#A0B1C0] space-y-1" data-testid="text-cert-instructions">
                      <p className="text-[#E8EEF2] font-medium text-sm">Instructions</p>
                      <p>If you have received a Halogate verification certificate (format: HG-CERT-xxx), enter it below to retrieve the full cryptographic proof record. The certificate contains the document hash, Merkle proof path, and blockchain transaction details needed for independent verification.</p>
                      <p>After lookup, you can download the certificate as a JSON file and verify it offline using our standalone verification script, or use the data to perform manual verification in Step 2 and Step 3.</p>
                    </div>
                    <div className="flex gap-3">
                      <Input
                        placeholder="HG-CERT-xxx"
                        value={certificateId}
                        onChange={(e) => setCertificateId(e.target.value)}
                        className="bg-[#0d1117] border-[#2D3F54] text-[#E8EEF2] placeholder:text-[#A0B1C0]/50"
                        data-testid="input-certificate-id"
                        onKeyDown={(e) => e.key === "Enter" && lookupCertificate()}
                        aria-label="Certificate ID"
                        aria-describedby="cert-instructions"
                      />
                      <Button
                        onClick={lookupCertificate}
                        disabled={certLoading || !certificateId.trim()}
                        className="bg-[#64FFDA] text-[#0d1117] hover:bg-[#64FFDA]/80"
                        data-testid="button-lookup-certificate"
                      >
                        {certLoading ? "Looking up..." : "Lookup"}
                      </Button>
                    </div>
                    {certError && (
                      <div className="flex items-center gap-2 text-red-400 text-sm" data-testid="text-cert-error" role="alert" aria-live="assertive">
                        <XCircle className="w-4 h-4" />
                        {certError}
                      </div>
                    )}
                    {certificate && (
                      <div className="space-y-4" data-testid="certificate-details">
                        <div className="flex items-center gap-2 text-emerald-400">
                          <CheckCircle2 className="w-5 h-5" />
                          <span className="font-medium">Certificate Found</span>
                        </div>
                        <div className="grid gap-3 p-4 rounded-lg bg-[#0d1117] border border-[#2D3F54]">
                          <DetailRow label="Certificate ID" value={certificate.certificateId} testId="text-cert-id" />
                          <DetailRow label="Document Title" value={certificate.documentTitle || "N/A"} testId="text-cert-title" />
                          <DetailRow label="Document Hash" value={certificate.documentHash} testId="text-cert-hash" mono />
                          <DetailRow label="Merkle Root" value={certificate.merkleRoot} testId="text-cert-root" mono />
                          <DetailRow label="Chain" value={certificate.chain} testId="text-cert-chain" />
                          <DetailRow label="Transaction Hash" value={certificate.transactionHash} testId="text-cert-tx" mono />
                          <DetailRow label="Block Number" value={String(certificate.blockNumber)} testId="text-cert-block" />
                          <DetailRow label="Hash Algorithm" value={certificate.hashAlgorithm || "sha256"} testId="text-cert-algo" />
                          <DetailRow label="Anchored At" value={certificate.anchoredAt ? new Date(certificate.anchoredAt).toLocaleString() : "N/A"} testId="text-cert-anchored" />
                          <DetailRow label="Issued At" value={certificate.issuedAt ? new Date(certificate.issuedAt).toLocaleString() : "N/A"} testId="text-cert-issued" />
                        </div>
                        <Button
                          variant="outline"
                          onClick={downloadCertificateJson}
                          className="border-[#64FFDA]/30 text-[#64FFDA]"
                          data-testid="button-download-certificate"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download Certificate (JSON)
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Verify by Document Hash */}
              <TabsContent value="hash">
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  <CardHeader>
                    <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                      <Hash className="w-5 h-5 text-[#64FFDA]" />
                      Verify by Document Hash
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-3 rounded-lg bg-[#0d1117]/50 border border-[#2D3F54]/50 text-xs text-[#A0B1C0] space-y-1" data-testid="text-hash-instructions">
                      <p className="text-[#E8EEF2] font-medium text-sm">Instructions</p>
                      <p>Drag and drop (or click to select) the compliance document you want to verify. Your file is <strong className="text-[#E8EEF2]">never uploaded</strong> to any server. The SHA-256 hash is computed entirely within your browser using the Web Crypto API.</p>
                      <p>Once computed, scroll down to the <strong className="text-[#E8EEF2]">Merkle Trees</strong> section and expand the relevant tree to find a matching document hash. If the hashes match, the document has not been altered since it was anchored.</p>
                    </div>
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label="Upload file for hash verification. Drag and drop or click to select."
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); document.getElementById("file-upload-input")?.click(); } }}
                      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                        dragOver
                          ? "border-[#64FFDA] bg-[#64FFDA]/10"
                          : "border-[#2D3F54] hover:border-[#64FFDA]/50"
                      }`}
                      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={handleFileDrop}
                      onClick={() => document.getElementById("file-upload-input")?.click()}
                      data-testid="dropzone-file-upload"
                    >
                      <FileCheck className="w-10 h-10 text-[#A0B1C0] mx-auto mb-3" />
                      <p className="text-[#A0B1C0] mb-1">
                        {hashingFile ? "Computing SHA-256 hash..." : "Drag & drop a file here, or click to select"}
                      </p>
                      <p className="text-xs text-[#A0B1C0]/60">
                        The file never leaves your browser. Hash is computed client-side using Web Crypto API.
                      </p>
                      <input
                        id="file-upload-input"
                        type="file"
                        className="hidden"
                        onChange={handleFileSelect}
                        data-testid="input-file-upload"
                      />
                    </div>
                    {fileHash && !fileHash.startsWith("Error") && (
                      <div className="space-y-2" data-testid="hash-result">
                        <div className="text-sm text-[#A0B1C0]">SHA-256 Hash:</div>
                        <code className="block p-3 rounded bg-[#0d1117] border border-[#2D3F54] text-[#64FFDA] text-xs font-mono break-all" data-testid="text-computed-hash">
                          {fileHash}
                        </code>
                        <p className="text-xs text-[#A0B1C0]/60">
                          Compare this hash against leaf hashes in the Merkle Trees section below to find matching proofs.
                        </p>
                      </div>
                    )}
                    {fileHash && fileHash.startsWith("Error") && (
                      <div className="flex items-center gap-2 text-red-400 text-sm">
                        <XCircle className="w-4 h-4" />
                        {fileHash}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Manual Proof Verification */}
              <TabsContent value="proof">
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  <CardHeader>
                    <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                      <FileCheck className="w-5 h-5 text-[#64FFDA]" />
                      Manual Proof Verification
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-3 rounded-lg bg-[#0d1117]/50 border border-[#2D3F54]/50 text-xs text-[#A0B1C0] space-y-1" data-testid="text-proof-instructions">
                      <p className="text-[#E8EEF2] font-medium text-sm">Instructions</p>
                      <p>This tool lets you manually verify a Merkle inclusion proof. You need three pieces of data, all of which are included in a downloaded certificate JSON file:</p>
                      <ol className="list-decimal list-inside space-y-1 mt-1">
                        <li><strong className="text-[#E8EEF2]">Document Hash</strong> - The SHA-256 hash of the document (the "leaf" in the Merkle tree)</li>
                        <li><strong className="text-[#E8EEF2]">Proof Path</strong> - A JSON array of sibling hashes and their positions. Each entry has a <code className="text-[#64FFDA]">hash</code> and <code className="text-[#64FFDA]">position</code> ("left" or "right") field</li>
                        <li><strong className="text-[#E8EEF2]">Merkle Root</strong> - The expected root hash anchored on-chain</li>
                      </ol>
                      <p className="mt-1">The portal will recompute the Merkle root by hashing the document hash with each sibling in sequence. If the computed root matches the expected root, the proof is valid.</p>
                    </div>
                    <div>
                      <label htmlFor="leaf-hash" className="block text-sm text-[#A0B1C0] mb-1">Document Hash (SHA-256)</label>
                      <Input
                        id="leaf-hash"
                        placeholder="0x..."
                        value={leafHash}
                        onChange={(e) => setLeafHash(e.target.value)}
                        className="bg-[#0d1117] border-[#2D3F54] text-[#E8EEF2] font-mono text-sm"
                        data-testid="input-leaf-hash"
                      />
                    </div>
                    <div>
                      <label htmlFor="proof-path" className="block text-sm text-[#A0B1C0] mb-1">Proof Path (JSON Array)</label>
                      <Input
                        id="proof-path"
                        placeholder='[{"hash":"abc...","position":"right"},{"hash":"def...","position":"left"}]'
                        value={proofPathJson}
                        onChange={(e) => setProofPathJson(e.target.value)}
                        className="bg-[#0d1117] border-[#2D3F54] text-[#E8EEF2] font-mono text-sm"
                        data-testid="input-proof-path"
                      />
                    </div>
                    <div>
                      <label htmlFor="merkle-root" className="block text-sm text-[#A0B1C0] mb-1">Merkle Root</label>
                      <Input
                        id="merkle-root"
                        placeholder="0x..."
                        value={merkleRoot}
                        onChange={(e) => setMerkleRoot(e.target.value)}
                        className="bg-[#0d1117] border-[#2D3F54] text-[#E8EEF2] font-mono text-sm"
                        data-testid="input-merkle-root"
                      />
                    </div>
                    <Button
                      onClick={() => verifyProofMutation.mutate()}
                      disabled={verifyProofMutation.isPending || !leafHash || !proofPathJson || !merkleRoot}
                      className="bg-[#64FFDA] text-[#0d1117] hover:bg-[#64FFDA]/80"
                      data-testid="button-verify-proof"
                    >
                      {verifyProofMutation.isPending ? "Verifying..." : "Verify Proof"}
                    </Button>
                    {proofResult && (
                      <div className={`flex items-center gap-2 text-sm ${proofResult.valid ? "text-emerald-400" : "text-red-400"}`} data-testid="text-proof-result" role="status" aria-live="polite">
                        {proofResult.valid ? (
                          <>
                            <CheckCircle2 className="w-5 h-5" />
                            <span className="font-medium">Proof is VALID</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-5 h-5" />
                            <span className="font-medium">Proof is INVALID</span>
                          </>
                        )}
                      </div>
                    )}
                    {proofError && (
                      <div className="flex items-center gap-2 text-red-400 text-sm" data-testid="text-proof-error" role="alert" aria-live="assertive">
                        <XCircle className="w-4 h-4" />
                        {proofError}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Blockchain Anchors Overview */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6 flex items-center gap-2">
              <Link2 className="w-6 h-6 text-[#64FFDA]" />
              Blockchain Anchors
            </h2>
            <div className="p-3 rounded-lg bg-[#1A2332] border border-[#2D3F54] text-xs text-[#A0B1C0] mb-6 space-y-1" data-testid="text-anchors-guide">
              <p className="text-[#E8EEF2] font-medium text-sm">What are these anchors?</p>
              <p>Each row below represents a blockchain transaction that permanently records a Merkle root on a public network. Click any transaction hash to open it on a public block explorer (Etherscan or BaseScan), where you can independently confirm the transaction exists, view the block timestamp, and verify the embedded data. The block number and date confirm exactly when each evidence batch was committed.</p>
            </div>
            {anchorsLoading ? (
              <div className="text-[#A0B1C0] text-center py-8" role="status" aria-live="polite">Loading anchors...</div>
            ) : anchors && anchors.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left" data-testid="table-anchors">
                  <thead>
                    <tr className="border-b border-[#2D3F54] text-[#A0B1C0] text-sm">
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Chain</th>
                      <th className="py-3 px-4">Transaction Hash</th>
                      <th className="py-3 px-4">Block</th>
                      <th className="py-3 px-4">Events</th>
                      <th className="py-3 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {anchors.map((anchor) => (
                      <tr key={anchor.id} className="border-b border-[#2D3F54]/50 hover:bg-[#1A2332]/50" data-testid={`row-anchor-${anchor.id}`}>
                        <td className="py-3 px-4">
                          <Badge variant="outline" className="border-[#2D3F54] text-[#A0B1C0] text-xs">
                            {anchor.anchor_type || anchor.anchorType || "N/A"}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-sm text-[#A0B1C0]">{anchor.chain || "N/A"}</td>
                        <td className="py-3 px-4">
                          {anchor.transaction_hash || anchor.transactionHash ? (
                            anchor.explorer_url || anchor.explorerUrl ? (
                              <a
                                href={anchor.explorer_url || anchor.explorerUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#64FFDA] text-xs font-mono flex items-center gap-1 hover:underline"
                                data-testid={`link-anchor-tx-${anchor.id}`}
                              >
                                {(anchor.transaction_hash || anchor.transactionHash || "").slice(0, 16)}...
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : (
                              <span className="text-xs font-mono text-[#A0B1C0]">
                                {(anchor.transaction_hash || anchor.transactionHash || "").slice(0, 16)}...
                              </span>
                            )
                          ) : (
                            <span className="text-xs text-[#A0B1C0]/50">N/A</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-sm text-[#A0B1C0]">{anchor.block_number || anchor.blockNumber || "N/A"}</td>
                        <td className="py-3 px-4 text-sm text-[#A0B1C0]">{anchor.events_count || anchor.eventsCount || 0}</td>
                        <td className="py-3 px-4 text-sm text-[#A0B1C0]">
                          {anchor.anchor_date || anchor.anchorDate || anchor.created_at
                            ? new Date(anchor.anchor_date || anchor.anchorDate || anchor.created_at).toLocaleDateString()
                            : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-[#A0B1C0] text-center py-8">No anchors found</div>
            )}
          </div>
        </section>

        {/* Merkle Trees Overview */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6 flex items-center gap-2">
              <Shield className="w-6 h-6 text-[#64FFDA]" />
              Merkle Trees
            </h2>
            <div className="p-3 rounded-lg bg-[#1A2332] border border-[#2D3F54] text-xs text-[#A0B1C0] mb-6 space-y-1" data-testid="text-trees-guide">
              <p className="text-[#E8EEF2] font-medium text-sm">How to use the Merkle Trees</p>
              <p>Each tree below represents a batch of compliance evidence that has been cryptographically bundled and anchored on-chain. Click a tree to expand it and view the individual document hashes (leaves). Each leaf hash corresponds to one compliance document, control, or assessment.</p>
              <p>To verify a document: compute its SHA-256 hash using the "Document Hash" tool above, then find the matching hash in the relevant tree below. A match confirms the document is included in the anchored evidence set and has not been altered.</p>
            </div>
            {treesLoading ? (
              <div className="text-[#A0B1C0] text-center py-8">Loading trees...</div>
            ) : trees && trees.length > 0 ? (
              <div className="space-y-3" data-testid="list-merkle-trees">
                {trees.map((tree) => (
                  <Card key={tree.id} className="bg-[#1A2332] border-[#2D3F54]" data-testid={`card-tree-${tree.id}`}>
                    <CardContent className="p-0">
                      <button
                        className="w-full flex items-center justify-between gap-4 p-4 text-left hover:bg-[#0d1117]/30 transition-colors"
                        onClick={() => toggleTreeExpand(tree.id)}
                        data-testid={`button-expand-tree-${tree.id}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {expandedTreeId === tree.id ? (
                            <ChevronDown className="w-4 h-4 text-[#64FFDA] flex-shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-[#A0B1C0] flex-shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="outline" className="border-[#2D3F54] text-[#A0B1C0] text-xs">
                                {tree.treeType}
                              </Badge>
                              <span className="text-sm text-[#E8EEF2]">{tree.leafCount} leaves</span>
                              <span className="text-xs text-[#A0B1C0]">{tree.chain}</span>
                            </div>
                            <div className="text-xs font-mono text-[#A0B1C0] mt-1 truncate" data-testid={`text-tree-root-${tree.id}`}>
                              Root: {tree.merkleRoot}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-[#A0B1C0] flex-shrink-0">
                          {tree.anchoredAt ? new Date(tree.anchoredAt).toLocaleDateString() : ""}
                        </span>
                      </button>
                      {expandedTreeId === tree.id && (
                        <div className="border-t border-[#2D3F54] p-4 space-y-2" data-testid={`proofs-tree-${tree.id}`}>
                          {treeDetails[tree.id]?.proofs?.length ? (
                            <>
                            {treeDetails[tree.id].proofs.length > 50 && (
                              <div className="text-xs text-[#A0B1C0]/70 mb-2">
                                Showing first 50 of {treeDetails[tree.id].proofs.length} proofs
                              </div>
                            )}
                            {treeDetails[tree.id].proofs.slice(0, 50).map((proof) => (
                              <div key={proof.id} className="p-3 rounded bg-[#0d1117] border border-[#2D3F54] text-xs" data-testid={`proof-${proof.id}`}>
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <Badge variant="outline" className="border-[#2D3F54] text-[#A0B1C0]">
                                    Leaf #{proof.leafIndex}
                                  </Badge>
                                  {proof.documentType && (
                                    <Badge variant="outline" className="border-[#2D3F54] text-[#A0B1C0]">
                                      {proof.documentType}
                                    </Badge>
                                  )}
                                </div>
                                <div className="font-mono text-[#A0B1C0] break-all">
                                  Hash: {proof.documentHash}
                                </div>
                                {proof.documentTitle && (
                                  <div className="text-[#A0B1C0]/70 mt-1">{proof.documentTitle}</div>
                                )}
                              </div>
                            ))}
                            </>
                          ) : (
                            <div className="text-[#A0B1C0] text-sm text-center py-2">
                              {treeDetails[tree.id] ? "No proofs in this tree" : "Loading proofs..."}
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-[#A0B1C0] text-center py-8">No Merkle trees found</div>
            )}
          </div>
        </section>
        {/* Offline Verification Section */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]" data-testid="section-offline-verification">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <Terminal className="w-6 h-6 text-[#64FFDA]" />
              <h2 className="text-2xl font-bold text-[#E8EEF2]">
                Offline Verification
              </h2>
            </div>
            <Card className="bg-[#1A2332] border-[#2D3F54]">
              <CardContent className="pt-6 space-y-4">
                <p className="text-sm text-[#A0B1C0]" data-testid="text-offline-intro">
                  For maximum independence, you can verify evidence without using this portal at all. Halogate provides a standalone verification script that runs on your own machine with only Node.js (v18+) installed. No internet connection to Halogate is required.
                </p>

                <div className="space-y-3">
                  <h3 className="text-[#E8EEF2] font-medium text-sm">How to use the offline script</h3>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-xs font-bold flex-shrink-0 mt-0.5">1</div>
                      <div className="text-sm text-[#A0B1C0]">
                        <p className="text-[#E8EEF2] font-medium mb-1">Download the certificate JSON</p>
                        <p>Use the "Certificate ID" tab above to look up a certificate, then click "Download Certificate (JSON)" to save the file. Alternatively, request the certificate file directly from your Halogate contact.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-xs font-bold flex-shrink-0 mt-0.5">2</div>
                      <div className="text-sm text-[#A0B1C0]">
                        <p className="text-[#E8EEF2] font-medium mb-1">Obtain the verification script</p>
                        <p>Request <code className="text-[#64FFDA] bg-[#0d1117] px-1.5 py-0.5 rounded text-xs">verify-evidence.cjs</code> from your Halogate contact. The script is a single file with zero external dependencies.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-xs font-bold flex-shrink-0 mt-0.5">3</div>
                      <div className="text-sm text-[#A0B1C0]">
                        <p className="text-[#E8EEF2] font-medium mb-1">Run the verification</p>
                        <p>Open a terminal and run one of the following commands:</p>
                        <div className="mt-2 space-y-2">
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Verify a certificate file:</p>
                            <div className="flex items-center gap-2">
                              <code className="block flex-1 p-2 rounded bg-[#0d1117] border border-[#2D3F54] text-[#64FFDA] text-xs font-mono">
                                node verify-evidence.cjs --certificate certificate.json
                              </code>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-[#A0B1C0] flex-shrink-0"
                                onClick={() => copyToClipboard("node verify-evidence.cjs --certificate certificate.json")}
                                data-testid="button-copy-cmd-cert"
                              >
                                {copiedText === "node verify-evidence.cjs --certificate certificate.json" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              </Button>
                            </div>
                          </div>
                          <div>
                            <p className="text-xs text-[#A0B1C0]/70 mb-1">Verify a document file against a proof:</p>
                            <div className="flex items-center gap-2">
                              <code className="block flex-1 p-2 rounded bg-[#0d1117] border border-[#2D3F54] text-[#64FFDA] text-xs font-mono">
                                node verify-evidence.cjs --file document.pdf --proof proof.json
                              </code>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-[#A0B1C0] flex-shrink-0"
                                onClick={() => copyToClipboard("node verify-evidence.cjs --file document.pdf --proof proof.json")}
                                data-testid="button-copy-cmd-file"
                              >
                                {copiedText === "node verify-evidence.cjs --file document.pdf --proof proof.json" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-xs font-bold flex-shrink-0 mt-0.5">4</div>
                      <div className="text-sm text-[#A0B1C0]">
                        <p className="text-[#E8EEF2] font-medium mb-1">Confirm on-chain independently</p>
                        <p>The script output will include a block explorer URL. Open it in your browser to confirm the transaction exists on the public blockchain. Check that the Merkle root in the transaction data matches what the script computed. This is the final, trustless confirmation.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#0d1117] border border-[#2D3F54] text-xs text-[#A0B1C0] mt-4" data-testid="text-offline-note">
                  <p><strong className="text-[#E8EEF2]">Note for auditors:</strong> The verification script contains the same Merkle proof verification algorithm used by this portal. You can inspect the source code to confirm it performs only standard SHA-256 hashing and binary tree traversal. The script makes no network calls to Halogate servers. The only external reference is the block explorer URL for on-chain confirmation, which you navigate to manually.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 px-4 sm:px-6 border-t border-[#2D3F54] bg-[#0a0e14]" data-testid="footer-verification">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <ShieldCheck className="w-6 h-6 text-[#64FFDA]" />
              <span className="text-lg font-bold text-[#E8EEF2]">Halogate</span>
            </div>
            <p className="text-sm text-[#A0B1C0] mb-2" data-testid="text-footer-tagline">
              Powered by cryptographic attestation and blockchain anchoring
            </p>
            <p className="text-xs text-[#A0B1C0]/50">
              All verification data is publicly accessible. No login required. No data is transmitted during client-side hash computation.
            </p>
          </div>
        </footer>
      </div>
    </PublicLayout>
  );
}

function DetailRow({ label, value, testId, mono }: { label: string; value: string; testId: string; mono?: boolean }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1">
      <span className="text-sm text-[#A0B1C0] sm:w-40 flex-shrink-0">{label}:</span>
      <span className={`text-sm text-[#E8EEF2] break-all ${mono ? "font-mono text-xs" : ""}`} data-testid={testId}>
        {value || "N/A"}
      </span>
    </div>
  );
}
