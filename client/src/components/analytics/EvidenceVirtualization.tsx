import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Layers,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Globe,
  FileText,
  RefreshCw,
  Eye,
  Link2,
  Database,
} from "lucide-react";

interface RegulatoryView {
  framework: string;
  jurisdiction: string;
  controlRef: string;
  validationStatus: "valid" | "needs-revalidation" | "invalid";
  lastValidated: string;
  requirements: string[];
  coverageNote: string;
}

interface VirtualEvidence {
  id: string;
  evidenceName: string;
  sourceType: string;
  description: string;
  singleSourceHash: string;
  uploadedAt: string;
  regulatoryViews: RegulatoryView[];
  totalFrameworks: number;
  validFrameworks: number;
  lastRevalidation: string;
}

const VIRTUAL_EVIDENCE: VirtualEvidence[] = [
  {
    id: "ve-001",
    evidenceName: "Encryption at Rest Configuration — AWS KMS Policy",
    sourceType: "Infrastructure Config",
    description:
      "AES-256 encryption configuration with 90-day key rotation policy applied to all customer data stores.",
    singleSourceHash: "sha256:a3f8c91d2e4b7f6a",
    uploadedAt: "2026-02-15T10:00:00Z",
    regulatoryViews: [
      {
        framework: "GDPR",
        jurisdiction: "EU",
        controlRef: "Art. 32(1)(a) — Encryption",
        validationStatus: "valid",
        lastValidated: "2026-03-30T14:00:00Z",
        requirements: ["Encryption of personal data", "Appropriate technical measures"],
        coverageNote:
          "AES-256 satisfies Art. 32 encryption requirement. Key rotation policy documented.",
      },
      {
        framework: "POPIA",
        jurisdiction: "South Africa",
        controlRef: "§19 — Security Safeguards",
        validationStatus: "valid",
        lastValidated: "2026-03-30T14:00:00Z",
        requirements: ["Appropriate technical measures", "Prevent unauthorized access"],
        coverageNote:
          "Same encryption config satisfies POPIA §19. No South Africa-specific encryption requirements beyond Art. 32 equivalence.",
      },
      {
        framework: "NDPA",
        jurisdiction: "Nigeria",
        controlRef: "§28 — Data Protection",
        validationStatus: "valid",
        lastValidated: "2026-03-30T14:00:00Z",
        requirements: ["Technical measures to protect data"],
        coverageNote:
          "NDPA §28 data protection measures satisfied by AES-256 encryption. Nigerian NITDA guidelines aligned.",
      },
      {
        framework: "Kenya DPA",
        jurisdiction: "Kenya",
        controlRef: "§41 — Security Measures",
        validationStatus: "valid",
        lastValidated: "2026-03-30T14:00:00Z",
        requirements: ["Security measures for personal data"],
        coverageNote:
          "Kenya DPA §41 security measures satisfied. Office of the Data Protection Commissioner guidelines followed.",
      },
      {
        framework: "ISO 27001",
        jurisdiction: "International",
        controlRef: "A.8.24 — Use of Cryptography",
        validationStatus: "valid",
        lastValidated: "2026-03-30T14:00:00Z",
        requirements: ["Cryptographic controls policy", "Key management lifecycle"],
        coverageNote:
          "ISO A.8.24 fully satisfied. Key rotation schedule and cryptographic policy cross-referenced.",
      },
      {
        framework: "MiCA",
        jurisdiction: "EU",
        controlRef: "Art. 11 — Safekeeping",
        validationStatus: "needs-revalidation",
        lastValidated: "2026-03-15T09:00:00Z",
        requirements: ["Cryptographic key safekeeping", "Segregation of client assets"],
        coverageNote:
          "MiCA Art.11 requires FIPS 140-2 validated modules. AWS KMS is FIPS 140-2 Level 2 validated — need to attach FIPS certificate as supplementary evidence.",
      },
    ],
    totalFrameworks: 6,
    validFrameworks: 5,
    lastRevalidation: "2026-03-30T14:00:00Z",
  },
  {
    id: "ve-002",
    evidenceName: "Data Processing Agreement — CloudPro SaaS (Sub-Processor)",
    sourceType: "Legal Document",
    description:
      "Standard Contractual Clauses (SCCs) with CloudPro SaaS covering EU-to-US data transfers, sub-processor notification, and data deletion obligations.",
    singleSourceHash: "sha256:b4e9d02f3c5a8e1b",
    uploadedAt: "2026-01-20T08:00:00Z",
    regulatoryViews: [
      {
        framework: "GDPR",
        jurisdiction: "EU",
        controlRef: "Art. 28 — Processor",
        validationStatus: "valid",
        lastValidated: "2026-03-28T11:00:00Z",
        requirements: [
          "Written contract with processor",
          "Sub-processor authorization",
          "Data deletion on termination",
        ],
        coverageNote:
          "DPA includes all Art. 28 mandatory clauses. SCCs module 2 (C2P) attached. 30-day sub-processor notification included.",
      },
      {
        framework: "POPIA",
        jurisdiction: "South Africa",
        controlRef: "§20-21 — Operators",
        validationStatus: "valid",
        lastValidated: "2026-03-28T11:00:00Z",
        requirements: ["Written mandate for processing", "Security measures obligation"],
        coverageNote:
          "DPA operator clauses satisfy POPIA §20-21. South African Information Regulator guidelines aligned.",
      },
      {
        framework: "NDPA",
        jurisdiction: "Nigeria",
        controlRef: "§30 — Sub-Processing",
        validationStatus: "needs-revalidation",
        lastValidated: "2026-02-28T10:00:00Z",
        requirements: [
          "Controller authorization for sub-processing",
          "Data localization assessment",
        ],
        coverageNote:
          "NITDA issued updated data transfer guidelines on 2026-03-15. DPA needs review against new Nigeria-specific data localization requirements.",
      },
      {
        framework: "Kenya DPA",
        jurisdiction: "Kenya",
        controlRef: "§42 — Processor Obligations",
        validationStatus: "valid",
        lastValidated: "2026-03-28T11:00:00Z",
        requirements: ["Processor acts on controller instructions", "Confidentiality obligations"],
        coverageNote:
          "DPA satisfies Kenya DPA §42 processor obligations. ODPC registration confirmed.",
      },
      {
        framework: "DORA",
        jurisdiction: "EU",
        controlRef: "Art. 28-30 — ICT Third-Party Risk",
        validationStatus: "valid",
        lastValidated: "2026-03-28T11:00:00Z",
        requirements: ["ICT service agreement requirements", "Exit strategy", "Audit rights"],
        coverageNote:
          "DPA includes DORA Art.30 ICT service requirements — exit strategy, audit rights, data portability, and performance monitoring clauses.",
      },
    ],
    totalFrameworks: 5,
    validFrameworks: 4,
    lastRevalidation: "2026-03-28T11:00:00Z",
  },
  {
    id: "ve-003",
    evidenceName: "Employee Security Awareness Training — Completion Records",
    sourceType: "Training Records",
    description:
      "Q1 2026 security awareness training completion records covering phishing, social engineering, data handling, and incident reporting.",
    singleSourceHash: "sha256:c5f0e13a4d6b9f2c",
    uploadedAt: "2026-03-25T16:00:00Z",
    regulatoryViews: [
      {
        framework: "ISO 27001",
        jurisdiction: "International",
        controlRef: "A.6.3 — Awareness Training",
        validationStatus: "valid",
        lastValidated: "2026-03-25T16:30:00Z",
        requirements: ["Regular security awareness training", "Training records maintained"],
        coverageNote:
          "100% completion rate for Q1 2026. Training content covers all ISO A.6.3 topics. Records retained per A.5.33.",
      },
      {
        framework: "GDPR",
        jurisdiction: "EU",
        controlRef: "Art. 39(1)(b) — DPO Monitoring",
        validationStatus: "valid",
        lastValidated: "2026-03-25T16:30:00Z",
        requirements: ["Staff awareness of data protection obligations"],
        coverageNote:
          "Training includes GDPR-specific modules on data subject rights, lawful basis, and breach notification procedures.",
      },
      {
        framework: "DORA",
        jurisdiction: "EU",
        controlRef: "Art. 13(6) — ICT Security Training",
        validationStatus: "valid",
        lastValidated: "2026-03-25T16:30:00Z",
        requirements: [
          "Mandatory ICT security training for all staff",
          "Regular updates on ICT threats",
        ],
        coverageNote:
          "DORA Art.13(6) ICT security training module included. Covers ICT incident reporting procedures and digital operational resilience concepts.",
      },
      {
        framework: "POPIA",
        jurisdiction: "South Africa",
        controlRef: "§19 — Security Safeguards",
        validationStatus: "valid",
        lastValidated: "2026-03-25T16:30:00Z",
        requirements: ["Appropriate organizational measures"],
        coverageNote:
          "Training qualifies as organizational security measure under POPIA §19. South Africa-specific data handling module included.",
      },
    ],
    totalFrameworks: 4,
    validFrameworks: 4,
    lastRevalidation: "2026-03-25T16:30:00Z",
  },
];

const viewStatusBadge = (s: "valid" | "needs-revalidation" | "invalid") => {
  const m: Record<string, { label: string; cls: string }> = {
    valid: { label: "Valid", cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" },
    "needs-revalidation": {
      label: "Needs Revalidation",
      cls: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    },
    invalid: { label: "Invalid", cls: "bg-red-500/10 text-red-600 border-red-500/30" },
  };
  const c = m[s];
  return (
    <Badge variant="outline" className={`${c.cls} text-[10px]`}>
      {c.label}
    </Badge>
  );
};

export function EvidenceVirtualizationCard() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [revalidated, setRevalidated] = useState<Set<string>>(new Set());

  const totalViews = VIRTUAL_EVIDENCE.reduce((s, e) => s + e.totalFrameworks, 0);
  const validViews = VIRTUAL_EVIDENCE.reduce((s, e) => s + e.validFrameworks, 0) + revalidated.size;
  const needsRevalidation =
    VIRTUAL_EVIDENCE.reduce(
      (s, e) =>
        s + e.regulatoryViews.filter((v) => v.validationStatus === "needs-revalidation").length,
      0,
    ) - revalidated.size;

  return (
    <Card data-testid="card-evidence-virtualization">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-violet-500/10">
              <Layers className="h-5 w-5 text-violet-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Evidence Virtualization</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                Single Source of Truth with multiple Regulatory Views — one evidence artifact, many
                jurisdiction interpretations
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-violet-500/10 text-violet-600 border-violet-500/30 gap-1 text-[10px]"
            >
              <Database className="h-3 w-3" /> {VIRTUAL_EVIDENCE.length} Virtual Evidence
            </Badge>
            <Badge
              variant="outline"
              className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 gap-1 text-[10px]"
            >
              <CheckCircle2 className="h-3 w-3" /> {validViews}/{totalViews} Views Valid
            </Badge>
            {needsRevalidation > 0 && (
              <Badge
                variant="outline"
                className="bg-amber-500/10 text-amber-600 border-amber-500/30 gap-1 text-[10px]"
              >
                <AlertTriangle className="h-3 w-3" /> {needsRevalidation} Need Revalidation
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="rounded-lg border bg-violet-500/5 p-3 flex items-start gap-2"
          data-testid="banner-evidence-virtualization"
        >
          <Globe className="h-4 w-4 text-violet-500 mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Object-Level Framework Mapping:</span>{" "}
            Instead of duplicating evidence for each jurisdiction, evidence is stored as a Single
            Source of Truth with multiple Regulatory Views. When a jurisdiction updates its
            requirements, the Jurisdiction Mesh logic re-validates existing virtual evidence against
            the new rule — no re-upload needed.
          </p>
        </div>

        <div className="space-y-2">
          {VIRTUAL_EVIDENCE.map((ev) => {
            const isExpanded = expanded === ev.id;
            return (
              <div
                key={ev.id}
                className="rounded-lg border bg-card"
                data-testid={`virtual-evidence-${ev.id}`}
              >
                <button
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : ev.id)}
                  data-testid={`button-expand-${ev.id}`}
                >
                  <FileText className="h-4 w-4 text-violet-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{ev.evidenceName}</p>
                    <p className="text-xs text-muted-foreground">
                      {ev.sourceType} · {ev.validFrameworks}/{ev.totalFrameworks} views valid
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {ev.regulatoryViews.map((v) => (
                      <Badge key={v.framework} variant="outline" className="text-[9px] px-1.5 py-0">
                        <Globe className="h-2.5 w-2.5 mr-0.5" />
                        {v.jurisdiction}
                      </Badge>
                    ))}
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t p-3 space-y-3 bg-muted/10">
                    <div className="rounded-lg border bg-muted/30 p-2.5">
                      <p className="text-[11px] text-muted-foreground">{ev.description}</p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                        <span className="font-mono">Hash: {ev.singleSourceHash}</span>
                        <span>Uploaded: {new Date(ev.uploadedAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                        Regulatory Views
                      </p>
                      {ev.regulatoryViews.map((view) => {
                        const viewKey = `${ev.id}-${view.framework}`;
                        const isRevalidated = revalidated.has(viewKey);
                        return (
                          <div
                            key={view.framework}
                            className={`rounded-lg border p-2.5 ${view.validationStatus === "needs-revalidation" && !isRevalidated ? "border-amber-500/30 bg-amber-500/5" : "bg-card"}`}
                            data-testid={`view-${ev.id}-${view.framework.toLowerCase().replace(/\s+/g, "-")}`}
                          >
                            <div className="flex items-center gap-2">
                              <Globe className="h-3.5 w-3.5 text-violet-500" />
                              <span className="text-xs font-medium">{view.framework}</span>
                              <Badge variant="outline" className="text-[9px] px-1.5">
                                {view.jurisdiction}
                              </Badge>
                              <span className="text-[10px] text-muted-foreground ml-auto">
                                {view.controlRef}
                              </span>
                              {isRevalidated ? (
                                <Badge
                                  variant="outline"
                                  className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]"
                                >
                                  Re-Validated
                                </Badge>
                              ) : (
                                viewStatusBadge(view.validationStatus)
                              )}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1.5 pl-6">
                              {view.coverageNote}
                            </p>
                            <div className="flex flex-wrap gap-1 mt-1.5 pl-6">
                              {view.requirements.map((req, i) => (
                                <Badge key={i} variant="outline" className="text-[9px] bg-muted/50">
                                  {req}
                                </Badge>
                              ))}
                            </div>
                            {view.validationStatus === "needs-revalidation" && !isRevalidated && (
                              <div className="mt-2 pl-6">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-6 text-[10px] gap-1"
                                  onClick={() =>
                                    setRevalidated((prev) => new Set([...prev, viewKey]))
                                  }
                                  data-testid={`button-revalidate-${ev.id}-${view.framework.toLowerCase()}`}
                                >
                                  <RefreshCw className="h-3 w-3" /> Re-Validate Against Updated
                                  Rules
                                </Button>
                              </div>
                            )}
                          </div>
                        );
                      })}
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
