import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Link2,
  ShieldCheck,
  Bot,
  UserCheck,
  ChevronDown,
  ChevronUp,
  Hash,
  Clock,
  Lock,
  FileCheck,
  Fingerprint,
  CheckCircle2,
} from "lucide-react";

interface MultiSigProof {
  id: string;
  evidence: string;
  framework: string;
  status: "dual-witnessed" | "ai-only" | "pending-human";
  aiWitness: {
    agent: string;
    dataHash: string;
    categorizationLogic: string;
    timestamp: string;
  };
  humanWitness: {
    approver: string | null;
    signature: string | null;
    timestamp: string | null;
  };
  anchorStatus: "confirmed" | "pending" | "unanchored";
  bitcoinTxId: string | null;
  blockHeight: number | null;
  confirmations: number;
  merkleRoot: string | null;
}

const MULTI_SIG_PROOFS: MultiSigProof[] = [
  {
    id: "ms-001",
    evidence: "AWS S3 Encryption Audit — All 47 buckets SSE-KMS verified",
    framework: "DORA Art.9 + ISO 27001 A.8.24",
    status: "dual-witnessed",
    aiWitness: {
      agent: "Evidence Sourcing Agent",
      dataHash: "a3f8c2d1e9b7...4f6a",
      categorizationLogic:
        "AWS Config API → bucket-level encryption check → SSE-KMS key ARN validation → compliance status derivation",
      timestamp: "2026-03-30T10:15:22Z",
    },
    humanWitness: {
      approver: "James Okafor (CISO)",
      signature: "0x7b3e9f2c...8d4a",
      timestamp: "2026-03-30T10:18:44Z",
    },
    anchorStatus: "confirmed",
    bitcoinTxId: "f8a3b2c1d9e7...6f4c",
    blockHeight: 892341,
    confirmations: 14,
    merkleRoot: "9c4e7f2b...3a8d",
  },
  {
    id: "ms-002",
    evidence: "GDPR Art.30 ROPA — 12 processing activities fully documented",
    framework: "GDPR Art.30 + Kenya DPA S.25",
    status: "dual-witnessed",
    aiWitness: {
      agent: "Data Discovery Agent",
      dataHash: "b7d4e1f3c8a2...9e5b",
      categorizationLogic:
        "Data inventory scan → processing purpose extraction → legal basis matching → ROPA completeness scoring",
      timestamp: "2026-03-30T09:30:11Z",
    },
    humanWitness: {
      approver: "Sarah Chen (DPO)",
      signature: "0x4c8d2f7a...1e6b",
      timestamp: "2026-03-30T09:35:28Z",
    },
    anchorStatus: "confirmed",
    bitcoinTxId: "c2e7b4a1f9d3...8a6e",
    blockHeight: 892338,
    confirmations: 17,
    merkleRoot: "7e2f4b8c...5d1a",
  },
  {
    id: "ms-003",
    evidence: "MiCA Art.68 Client Asset Segregation — Wallet isolation verified",
    framework: "MiCA Art.68 + Art.70",
    status: "dual-witnessed",
    aiWitness: {
      agent: "Evidence Sourcing Agent",
      dataHash: "d9f2c7a4e1b8...3c6d",
      categorizationLogic:
        "Custody API → wallet address segregation check → on-chain balance verification → client fund isolation proof",
      timestamp: "2026-03-30T08:45:33Z",
    },
    humanWitness: {
      approver: "Amara Diallo (Compliance Lead)",
      signature: "0x9a3f7e1b...4c8d",
      timestamp: "2026-03-30T08:52:19Z",
    },
    anchorStatus: "confirmed",
    bitcoinTxId: "a1b4c7d9e2f8...5a3c",
    blockHeight: 892335,
    confirmations: 20,
    merkleRoot: "3b8d5f1a...9e7c",
  },
  {
    id: "ms-004",
    evidence: "ISO 27001 A.6.1 Access Control Review — RBAC audit for 156 users",
    framework: "ISO 27001 A.6.1 + DORA Art.9",
    status: "pending-human",
    aiWitness: {
      agent: "Evidence Sourcing Agent",
      dataHash: "e4b8c1d7f9a2...6e3f",
      categorizationLogic:
        "HRIS API → role mapping → privilege escalation check → least-privilege validation → orphan account detection",
      timestamp: "2026-03-30T14:10:45Z",
    },
    humanWitness: {
      approver: null,
      signature: null,
      timestamp: null,
    },
    anchorStatus: "unanchored",
    bitcoinTxId: null,
    blockHeight: null,
    confirmations: 0,
    merkleRoot: null,
  },
  {
    id: "ms-005",
    evidence: "POPIA S.19 Security Safeguards — Penetration test results anchored",
    framework: "POPIA S.19 + ISO 27001 A.8.8",
    status: "dual-witnessed",
    aiWitness: {
      agent: "Evidence Sourcing Agent",
      dataHash: "f7a3c9d2e8b1...4f7a",
      categorizationLogic:
        "Pentest report PDF → finding extraction → severity classification → remediation timeline validation",
      timestamp: "2026-03-29T16:20:00Z",
    },
    humanWitness: {
      approver: "James Okafor (CISO)",
      signature: "0x2d7f4a8c...9e1b",
      timestamp: "2026-03-29T16:28:33Z",
    },
    anchorStatus: "confirmed",
    bitcoinTxId: "b9d4e7f1a3c8...2b5a",
    blockHeight: 892290,
    confirmations: 65,
    merkleRoot: "1a5c8d3f...7b2e",
  },
];

export function MultiSigAnchoringCard() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const dualWitnessed = MULTI_SIG_PROOFS.filter((p) => p.status === "dual-witnessed").length;
  const pendingHuman = MULTI_SIG_PROOFS.filter((p) => p.status === "pending-human").length;
  const confirmed = MULTI_SIG_PROOFS.filter((p) => p.anchorStatus === "confirmed").length;

  return (
    <Card data-testid="card-multi-sig">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
              <Fingerprint className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">Multi-Sig Evidence Anchoring</CardTitle>
                <Badge variant="secondary" className="text-[10px] font-normal opacity-60">
                  Demo Data
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Dual-witness proofs — AI data + Human validation, cryptographically bound
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400"
              data-testid="badge-dual-witnessed"
            >
              {dualWitnessed} Dual-Witnessed
            </Badge>
            <Badge
              variant="outline"
              className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
            >
              {confirmed} Anchored
            </Badge>
            {pendingHuman > 0 && (
              <Badge
                variant="outline"
                className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400"
              >
                {pendingHuman} Awaiting Sign
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="p-3 rounded-lg bg-orange-50/50 dark:bg-orange-900/10 border border-orange-200/50 dark:border-orange-800/30 mb-4">
          <div className="flex items-center gap-2 mb-1">
            <Lock className="h-4 w-4 text-orange-600" />
            <span className="text-xs font-semibold text-orange-800 dark:text-orange-300">
              Chain of Truth
            </span>
          </div>
          <p className="text-[11px] text-orange-700 dark:text-orange-400">
            Every anchored proof contains three cryptographic elements: the raw data hash (AI
            collected), the AI's categorization logic, and the timestamped cryptographic signature
            of the Human Professional who validated it. This creates a dual-witness proof that is
            legally defensible in any jurisdiction.
          </p>
        </div>

        {MULTI_SIG_PROOFS.map((proof) => {
          const isExpanded = expandedId === proof.id;
          return (
            <div
              key={proof.id}
              className="border rounded-lg overflow-hidden"
              data-testid={`multisig-proof-${proof.id}`}
            >
              <button
                className="w-full flex items-center justify-between p-3 hover:bg-muted/50 transition-colors text-left"
                onClick={() => setExpandedId(isExpanded ? null : proof.id)}
                data-testid={`button-expand-multisig-${proof.id}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center gap-1">
                    <Bot
                      className={`h-4 w-4 ${proof.aiWitness ? "text-emerald-600" : "text-muted-foreground"}`}
                    />
                    <span className="text-[10px] text-muted-foreground">+</span>
                    <UserCheck
                      className={`h-4 w-4 ${proof.humanWitness.approver ? "text-emerald-600" : "text-amber-500"}`}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{proof.evidence}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        {proof.framework}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge
                    className={`text-[10px] ${
                      proof.status === "dual-witnessed"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                    }`}
                  >
                    {proof.status === "dual-witnessed"
                      ? "Dual-Witnessed"
                      : "Awaiting Human Signature"}
                  </Badge>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div
                  className="border-t bg-muted/30 p-4 space-y-4"
                  data-testid={`multisig-detail-${proof.id}`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 rounded-md bg-blue-50/70 dark:bg-blue-900/10 border border-blue-200/50 dark:border-blue-800/30">
                      <div className="flex items-center gap-2 mb-2">
                        <Bot className="h-4 w-4 text-blue-600" />
                        <span className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                          AI Witness
                        </span>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 ml-auto" />
                      </div>
                      <div className="space-y-1.5 text-xs">
                        <div>
                          <span className="text-muted-foreground">Agent: </span>
                          <span className="font-medium">{proof.aiWitness.agent}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Data Hash: </span>
                          <code className="text-[10px] font-mono bg-blue-100 dark:bg-blue-900/30 px-1 py-0.5 rounded">
                            {proof.aiWitness.dataHash}
                          </code>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Logic: </span>
                          <span className="text-[11px]">{proof.aiWitness.categorizationLogic}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Timestamp: </span>
                          <span>{new Date(proof.aiWitness.timestamp).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`p-3 rounded-md border ${
                        proof.humanWitness.approver
                          ? "bg-emerald-50/70 dark:bg-emerald-900/10 border-emerald-200/50 dark:border-emerald-800/30"
                          : "bg-amber-50/70 dark:bg-amber-900/10 border-amber-200/50 dark:border-amber-800/30"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <UserCheck
                          className={`h-4 w-4 ${proof.humanWitness.approver ? "text-emerald-600" : "text-amber-500"}`}
                        />
                        <span
                          className={`text-xs font-semibold ${proof.humanWitness.approver ? "text-emerald-800 dark:text-emerald-300" : "text-amber-800 dark:text-amber-300"}`}
                        >
                          Human Witness
                        </span>
                        {proof.humanWitness.approver ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 ml-auto" />
                        ) : (
                          <Clock className="h-3.5 w-3.5 text-amber-500 ml-auto" />
                        )}
                      </div>
                      {proof.humanWitness.approver ? (
                        <div className="space-y-1.5 text-xs">
                          <div>
                            <span className="text-muted-foreground">Approver: </span>
                            <span className="font-medium">{proof.humanWitness.approver}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Signature: </span>
                            <code className="text-[10px] font-mono bg-emerald-100 dark:bg-emerald-900/30 px-1 py-0.5 rounded">
                              {proof.humanWitness.signature}
                            </code>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Signed: </span>
                            <span>{new Date(proof.humanWitness.timestamp!).toLocaleString()}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-xs text-amber-600 dark:text-amber-400">
                            Awaiting professional sign-off
                          </p>
                          <Button
                            size="sm"
                            className="h-7 text-xs w-full"
                            data-testid={`button-sign-${proof.id}`}
                          >
                            <Fingerprint className="h-3 w-3 mr-1" /> Sign & Witness
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {proof.anchorStatus === "confirmed" && (
                    <div className="p-3 rounded-md bg-gradient-to-r from-emerald-50/80 to-teal-50/80 dark:from-emerald-900/10 dark:to-teal-900/10 border border-emerald-200/60 dark:border-emerald-800/30">
                      <div className="flex items-center gap-2 mb-2">
                        <Link2 className="h-4 w-4 text-emerald-600" />
                        <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                          Bitcoin Anchor
                        </span>
                        <Badge className="ml-auto bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 text-[10px]">
                          {proof.confirmations} confirmations
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-muted-foreground">TX ID: </span>
                          <code className="text-[10px] font-mono">{proof.bitcoinTxId}</code>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Block: </span>
                          <span className="font-medium">
                            #{proof.blockHeight?.toLocaleString()}
                          </span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-muted-foreground">Merkle Root: </span>
                          <code className="text-[10px] font-mono">{proof.merkleRoot}</code>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        <div className="p-2 rounded-md bg-muted/50 text-[10px] text-muted-foreground text-center mt-2">
          All proofs contain: Raw Data Hash (AI) + Categorization Logic (AI) + Timestamped
          Cryptographic Signature (Human) = Legally Bulletproof Dual-Witness Evidence
        </div>
      </CardContent>
    </Card>
  );
}
