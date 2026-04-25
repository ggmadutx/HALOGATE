import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Fingerprint,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Shield,
  Eye,
  EyeOff,
  Lock,
  FileCheck,
  Clock,
  Share2,
  Verified,
} from "lucide-react";

interface ZKAttestation {
  id: string;
  controlStatement: string;
  framework: string;
  controlRef: string;
  proofType: "range" | "membership" | "equality" | "existence";
  whatIsProved: string;
  whatIsNotExposed: string[];
  verificationStatus: "verified" | "pending" | "expired";
  generatedAt: string;
  expiresAt: string;
  proofHash: string;
  verifierCount: number;
  sharedWith: string[];
}

const ZK_ATTESTATIONS: ZKAttestation[] = [
  {
    id: "zk-001",
    controlStatement:
      "All databases containing personal data are encrypted at rest with AES-256 or equivalent",
    framework: "ISO 27001",
    controlRef: "A.8.24 — Use of Cryptography",
    proofType: "membership",
    whatIsProved:
      "Every database in the inventory uses an encryption algorithm from the set {AES-256, AES-256-GCM, ChaCha20-Poly1305}. Key length ≥ 256 bits.",
    whatIsNotExposed: [
      "Database names or identifiers",
      "Cloud provider (AWS/GCP/Azure)",
      "Number of databases",
      "Key management system details",
      "Specific encryption configuration parameters",
    ],
    verificationStatus: "verified",
    generatedAt: "2026-03-28T10:00:00Z",
    expiresAt: "2026-06-28T10:00:00Z",
    proofHash: "zk-proof:0x8a3f2c9d4e1b7f5a6c0d8e2f4a7b9c1d3e5f7a8b0c2d4e6f",
    verifierCount: 7,
    sharedWith: ["TechCorp Inc. (Customer)", "FinServ Ltd. (Partner)", "EU Competent Authority"],
  },
  {
    id: "zk-002",
    controlStatement:
      "Employee security awareness training completion rate exceeds 95% in the current quarter",
    framework: "ISO 27001",
    controlRef: "A.6.3 — Awareness Training",
    proofType: "range",
    whatIsProved:
      "Training completion rate is within the range [95%, 100%]. All employees completed training within the required 30-day window.",
    whatIsNotExposed: [
      "Exact completion percentage",
      "Number of employees",
      "Individual training records",
      "Training content or curriculum",
      "Names of non-compliant employees (if any)",
    ],
    verificationStatus: "verified",
    generatedAt: "2026-03-25T14:00:00Z",
    expiresAt: "2026-06-25T14:00:00Z",
    proofHash: "zk-proof:0x1b4c7d0e3f6a9b2c5d8e1f4a7b0c3d6e9f2a5b8c1d4e7f0a",
    verifierCount: 4,
    sharedWith: ["AuditFirm GmbH (Auditor)", "TechCorp Inc. (Customer)"],
  },
  {
    id: "zk-003",
    controlStatement:
      "Data retention periods for all PII categories comply with applicable regulatory minimums and maximums",
    framework: "GDPR",
    controlRef: "Art. 5(1)(e) — Storage Limitation",
    proofType: "range",
    whatIsProved:
      "Every PII data category has a defined retention period that falls within the legally mandated range for its jurisdiction. No over-retention or under-retention exists.",
    whatIsNotExposed: [
      "Specific data categories held",
      "Exact retention periods",
      "Volume of data per category",
      "Storage locations",
      "Data processing purposes",
    ],
    verificationStatus: "verified",
    generatedAt: "2026-03-20T09:00:00Z",
    expiresAt: "2026-06-20T09:00:00Z",
    proofHash: "zk-proof:0x3e6f9a2b5c8d1e4f7a0b3c6d9e2f5a8b1c4d7e0f3a6b9c2d",
    verifierCount: 3,
    sharedWith: ["EU Data Protection Authority"],
  },
  {
    id: "zk-004",
    controlStatement:
      "All sub-processors have executed Data Processing Agreements with mandatory GDPR Art. 28 clauses",
    framework: "GDPR",
    controlRef: "Art. 28(3) — Processor Agreement",
    proofType: "existence",
    whatIsProved:
      "For every entity classified as a sub-processor, a signed DPA exists containing all Art. 28(3) mandatory clauses including: subject matter, duration, nature and purpose, data types, and controller obligations.",
    whatIsNotExposed: [
      "Sub-processor names or identities",
      "Number of sub-processors",
      "Contract terms or pricing",
      "Data types processed by each sub-processor",
      "Geographic locations of processing",
    ],
    verificationStatus: "verified",
    generatedAt: "2026-03-15T11:00:00Z",
    expiresAt: "2026-06-15T11:00:00Z",
    proofHash: "zk-proof:0x5a8b1c4d7e0f3a6b9c2d5e8f1a4b7c0d3e6f9a2b5c8d1e4f",
    verifierCount: 5,
    sharedWith: ["FinServ Ltd. (Partner)", "RegTech SA (Customer)", "AuditFirm GmbH (Auditor)"],
  },
  {
    id: "zk-005",
    controlStatement: "MFA is enforced on 100% of user accounts with access to production systems",
    framework: "DORA",
    controlRef: "Art. 9(4) — Access Control",
    proofType: "equality",
    whatIsProved:
      "The count of production-access accounts without MFA equals exactly zero. Every account type (human, service, API) has a second authentication factor registered and enforced.",
    whatIsNotExposed: [
      "Number of production accounts",
      "Account types or roles",
      "MFA method used (TOTP/FIDO2/SMS)",
      "Identity provider details",
      "Production system architecture",
    ],
    verificationStatus: "pending",
    generatedAt: "2026-03-30T08:00:00Z",
    expiresAt: "2026-06-30T08:00:00Z",
    proofHash: "zk-proof:0x7c0d3e6f9a2b5c8d1e4f7a0b3c6d9e2f5a8b1c4d7e0f3a6b",
    verifierCount: 0,
    sharedWith: [],
  },
];

const proofTypeLabel = (t: ZKAttestation["proofType"]) => {
  const m: Record<string, string> = {
    range: "Range Proof",
    membership: "Set Membership",
    equality: "Equality Proof",
    existence: "Existence Proof",
  };
  return m[t];
};

const statusConfig = (s: ZKAttestation["verificationStatus"]) => {
  const m: Record<string, { cls: string }> = {
    verified: { cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" },
    pending: { cls: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
    expired: { cls: "bg-red-500/10 text-red-600 border-red-500/30" },
  };
  return m[s];
};

export function ZKComplianceAttestationsCard() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [shared, setShared] = useState<Set<string>>(new Set());

  const verifiedCount = ZK_ATTESTATIONS.filter((a) => a.verificationStatus === "verified").length;
  const totalVerifiers = ZK_ATTESTATIONS.reduce((s, a) => s + a.verifierCount, 0);

  return (
    <Card data-testid="card-zk-attestations">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-violet-500/10">
              <Fingerprint className="h-5 w-5 text-violet-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">Zero-Knowledge Compliance Attestations</CardTitle>
                <Badge variant="secondary" className="text-[10px] font-normal opacity-60">
                  Demo Data
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                Privacy-preserving proofs — verify compliance with 100% certainty, zero exposure of
                trade secrets
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 gap-1 text-[10px]"
            >
              <Verified className="h-3 w-3" /> {verifiedCount} Verified
            </Badge>
            <Badge
              variant="outline"
              className="bg-violet-500/10 text-violet-600 border-violet-500/30 gap-1 text-[10px]"
            >
              <Share2 className="h-3 w-3" /> {totalVerifiers} Verifiers
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="rounded-lg border bg-violet-500/5 p-3 flex items-start gap-2"
          data-testid="banner-zk-attestations"
        >
          <Lock className="h-4 w-4 text-violet-500 mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              End the Security Questionnaire dance.
            </span>{" "}
            ZK Attestations generate cryptographic proofs that you meet specific controls (e.g.,
            "All DBs are encrypted") without exposing database names, providers, or configurations.
            Customers verify compliance in the Auditor Portal with 100% certainty, zero exposure.
          </p>
        </div>

        <div className="space-y-2">
          {ZK_ATTESTATIONS.map((attestation) => {
            const isExpanded = expanded === attestation.id;
            const sc = statusConfig(attestation.verificationStatus);
            return (
              <div
                key={attestation.id}
                className="rounded-lg border bg-card"
                data-testid={`attestation-${attestation.id}`}
              >
                <button
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : attestation.id)}
                  data-testid={`button-expand-${attestation.id}`}
                >
                  {attestation.verificationStatus === "verified" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Clock className="h-4 w-4 text-amber-500 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{attestation.controlStatement}</p>
                    <p className="text-xs text-muted-foreground">
                      {attestation.framework} · {attestation.controlRef}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {proofTypeLabel(attestation.proofType)}
                  </Badge>
                  <Badge variant="outline" className={`${sc.cls} text-[10px]`}>
                    {attestation.verificationStatus}
                  </Badge>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t p-3 space-y-3 bg-muted/10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div
                        className="rounded-lg border-l-4 border-l-emerald-500 bg-emerald-500/5 p-3"
                        data-testid={`proved-${attestation.id}`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <Eye className="h-4 w-4 text-emerald-500" />
                          <span className="text-xs font-semibold text-emerald-600">
                            What Is Proved (Public)
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {attestation.whatIsProved}
                        </p>
                      </div>
                      <div
                        className="rounded-lg border-l-4 border-l-red-500 bg-red-500/5 p-3"
                        data-testid={`not-exposed-${attestation.id}`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <EyeOff className="h-4 w-4 text-red-500" />
                          <span className="text-xs font-semibold text-red-600">
                            What Is NOT Exposed (Private)
                          </span>
                        </div>
                        <ul className="space-y-0.5">
                          {attestation.whatIsNotExposed.map((item, i) => (
                            <li
                              key={i}
                              className="text-[10px] text-muted-foreground flex items-center gap-1.5"
                            >
                              <Lock className="h-2.5 w-2.5 text-red-400 shrink-0" /> {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="rounded-lg border bg-muted/30 p-2.5 flex items-center gap-3 text-[10px]">
                      <span className="text-muted-foreground font-mono">
                        Proof: {attestation.proofHash.substring(0, 36)}...
                      </span>
                      <span className="text-muted-foreground">
                        Generated: {new Date(attestation.generatedAt).toLocaleDateString()}
                      </span>
                      <span className="text-muted-foreground">
                        Expires: {new Date(attestation.expiresAt).toLocaleDateString()}
                      </span>
                      <span className="ml-auto text-muted-foreground">
                        {attestation.verifierCount} verifier(s)
                      </span>
                    </div>

                    {attestation.sharedWith.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                          Shared With
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {attestation.sharedWith.map((entity) => (
                            <Badge
                              key={entity}
                              variant="outline"
                              className="text-[9px] bg-violet-500/5 gap-1"
                            >
                              <Share2 className="h-2.5 w-2.5" /> {entity}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        data-testid={`button-regenerate-${attestation.id}`}
                      >
                        <Fingerprint className="h-3 w-3" /> Regenerate Proof
                      </Button>
                      <Button
                        size="sm"
                        variant="default"
                        className="h-7 text-xs gap-1"
                        onClick={() => setShared((prev) => new Set([...prev, attestation.id]))}
                        data-testid={`button-share-${attestation.id}`}
                      >
                        <Share2 className="h-3 w-3" /> Share Attestation
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
