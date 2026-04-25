import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Bot,
  Clock,
  BookOpen,
  UserCheck,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Download,
  Link2,
  Fingerprint,
  Hash,
} from "lucide-react";

interface ProvenanceRecord {
  id: string;
  action: string;
  origin_agent_id: string;
  agent_version: string;
  model_name: string;
  validation_timestamp: string;
  bitcoin_anchor_timestamp: string | null;
  timestamp_match: boolean;
  logic_reference: { article: string; framework: string; clause: string; description: string };
  human_override_log: {
    overridden: boolean;
    overrider: string | null;
    override_timestamp: string | null;
    reason: string | null;
  };
  integrity_hash: string;
  capability: string;
  exportable: boolean;
}

const PROVENANCE_RECORDS: ProvenanceRecord[] = [
  {
    id: "prov-001",
    action: "PII Classification — SSN Field Encryption Verification",
    origin_agent_id: "halogate-agent-data-discovery-v2.4.1",
    agent_version: "2.4.1",
    model_name: "Halo-Classify-7B",
    validation_timestamp: "2026-03-30T14:22:00.342Z",
    bitcoin_anchor_timestamp: "2026-03-30T14:22:00.342Z",
    timestamp_match: true,
    logic_reference: {
      article: "Art. 32",
      framework: "GDPR",
      clause: "32(1)(a)",
      description: "Pseudonymisation and encryption of personal data",
    },
    human_override_log: {
      overridden: false,
      overrider: null,
      override_timestamp: null,
      reason: null,
    },
    integrity_hash: "sha256:a3f8c91d2e4b7f6a0c1d3e5f7a9b2c4d6e8f0a1b3c5d7e9f0a2b4c6d8e0f1a2",
    capability: "Data Discovery",
    exportable: true,
  },
  {
    id: "prov-002",
    action: "Policy Draft — Sub-Processor Notification Clause",
    origin_agent_id: "halogate-agent-policy-synthesis-v1.8.3",
    agent_version: "1.8.3",
    model_name: "Halo-Draft-13B",
    validation_timestamp: "2026-03-30T13:45:12.891Z",
    bitcoin_anchor_timestamp: null,
    timestamp_match: false,
    logic_reference: {
      article: "Art. 28",
      framework: "GDPR",
      clause: "28(2)",
      description: "Prior specific or general written authorisation for sub-processors",
    },
    human_override_log: {
      overridden: true,
      overrider: "Sarah Chen (DPO)",
      override_timestamp: "2026-03-30T14:01:45.000Z",
      reason:
        "Added DORA Art.30 ICT sub-contracting notification requirement that was missing from AI draft. Extended notification period from 30 to 14 days for ICT-critical sub-processors per DORA guidance.",
    },
    integrity_hash: "sha256:b4e9d02f3c5a8e1b2d4f6a8c0e2d4f6a8b0c2d4e6f8a0b2c4d6e8f0a2b4c6d",
    capability: "Policy Management",
    exportable: true,
  },
  {
    id: "prov-003",
    action: "Control Mapping — ISO 27001 A.8.24 → MiCA Art.11",
    origin_agent_id: "halogate-agent-auto-mapping-v2.0.0",
    agent_version: "2.0.0",
    model_name: "Halo-Map-7B",
    validation_timestamp: "2026-03-30T12:10:33.127Z",
    bitcoin_anchor_timestamp: "2026-03-30T12:10:33.127Z",
    timestamp_match: true,
    logic_reference: {
      article: "A.8.24",
      framework: "ISO 27001",
      clause: "Annex A.8.24",
      description: "Use of cryptography — key management and cryptographic controls",
    },
    human_override_log: {
      overridden: false,
      overrider: null,
      override_timestamp: null,
      reason: null,
    },
    integrity_hash: "sha256:c5f0e13a4d6b9f2c3e5a7b9d1f3a5c7e9b1d3f5a7c9e1b3d5f7a9c1e3b5d7f",
    capability: "Framework Mapping",
    exportable: true,
  },
  {
    id: "prov-004",
    action: "DSAR Response — Data Subject Request #DS-2026-0147",
    origin_agent_id: "halogate-agent-dsar-automation-v2.4.0",
    agent_version: "2.4.0",
    model_name: "Halo-DSAR-7B",
    validation_timestamp: "2026-03-30T11:30:45.612Z",
    bitcoin_anchor_timestamp: "2026-03-30T11:30:45.612Z",
    timestamp_match: true,
    logic_reference: {
      article: "Art. 15",
      framework: "GDPR",
      clause: "15(1)",
      description: "Right of access by the data subject",
    },
    human_override_log: {
      overridden: true,
      overrider: "James Okafor (CISO)",
      override_timestamp: "2026-03-30T11:42:00.000Z",
      reason:
        "Redacted internal system architecture details from data export that were inadvertently included by the automation. Not required under Art. 15 and classified as confidential infrastructure information.",
    },
    integrity_hash: "sha256:d6a1f24b5e7c0a3d4f6b8d0e2a4c6e8f0b2d4f6a8c0e2b4d6f8a0c2e4b6d8f",
    capability: "DSAR Management",
    exportable: true,
  },
  {
    id: "prov-005",
    action: "Risk Assessment — Vendor Due Diligence Report",
    origin_agent_id: "halogate-agent-vendor-risk-v1.5.2",
    agent_version: "1.5.2",
    model_name: "Halo-Risk-7B",
    validation_timestamp: "2026-03-30T10:15:22.894Z",
    bitcoin_anchor_timestamp: "2026-03-30T10:15:22.894Z",
    timestamp_match: true,
    logic_reference: {
      article: "Art. 28",
      framework: "DORA",
      clause: "28(1)(a)",
      description: "ICT third-party risk — proportionality and risk-based approach",
    },
    human_override_log: {
      overridden: false,
      overrider: null,
      override_timestamp: null,
      reason: null,
    },
    integrity_hash: "sha256:e7b2a35c6f8d1b4e5a7c9e1b3d5f7a9c1e3b5d7f9a1c3e5b7d9f1a3c5e7b9d",
    capability: "Vendor Management",
    exportable: true,
  },
];

export function ProvenanceMetadataCard() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const withOverrides = PROVENANCE_RECORDS.filter((r) => r.human_override_log.overridden).length;
  const anchored = PROVENANCE_RECORDS.filter((r) => r.timestamp_match).length;

  return (
    <Card data-testid="card-provenance-metadata">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-teal-500/10">
              <FileText className="h-5 w-5 text-teal-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Provenance Metadata Standard</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                Self-contained audit packages attached to every automated action —
                regulator-exportable
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-teal-500/10 text-teal-600 border-teal-500/30 gap-1 text-[10px]"
            >
              <Fingerprint className="h-3 w-3" /> {PROVENANCE_RECORDS.length} Records
            </Badge>
            <Badge
              variant="outline"
              className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 gap-1 text-[10px]"
            >
              <CheckCircle2 className="h-3 w-3" /> {anchored} Anchored
            </Badge>
            <Badge
              variant="outline"
              className="bg-amber-500/10 text-amber-600 border-amber-500/30 gap-1 text-[10px]"
            >
              <UserCheck className="h-3 w-3" /> {withOverrides} Human Overrides
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border bg-teal-500/5 p-3" data-testid="banner-provenance">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">EU AI Act Art. 12 — Record-Keeping:</span>{" "}
            Every AI action carries a self-contained provenance record with 4 mandatory metadata
            fields: <code className="text-[10px] bg-muted px-1 rounded">origin_agent_id</code>,{" "}
            <code className="text-[10px] bg-muted px-1 rounded">validation_timestamp</code>,{" "}
            <code className="text-[10px] bg-muted px-1 rounded">logic_reference</code>, and{" "}
            <code className="text-[10px] bg-muted px-1 rounded">human_override_log</code>. These
            packages can be exported directly to regulators as JSON evidence.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            {
              label: "origin_agent_id",
              desc: "AI model & version",
              icon: Bot,
              color: "text-blue-500",
            },
            {
              label: "validation_timestamp",
              desc: "Exact ms verification",
              icon: Clock,
              color: "text-violet-500",
            },
            {
              label: "logic_reference",
              desc: "Article/Clause source",
              icon: BookOpen,
              color: "text-amber-500",
            },
            {
              label: "human_override_log",
              desc: "Manual adjustments",
              icon: UserCheck,
              color: "text-emerald-500",
            },
          ].map((f) => (
            <div
              key={f.label}
              className="rounded-lg border p-2 bg-muted/30 text-center"
              data-testid={`field-${f.label}`}
            >
              <f.icon className={`h-4 w-4 ${f.color} mx-auto mb-1`} />
              <p className="text-[10px] font-mono font-medium">{f.label}</p>
              <p className="text-[10px] text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          {PROVENANCE_RECORDS.map((rec) => {
            const isExpanded = expanded === rec.id;
            return (
              <div
                key={rec.id}
                className="rounded-lg border bg-card"
                data-testid={`provenance-record-${rec.id}`}
              >
                <button
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : rec.id)}
                  data-testid={`button-expand-${rec.id}`}
                >
                  <Bot className="h-4 w-4 text-blue-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{rec.action}</p>
                    <p className="text-xs text-muted-foreground">{rec.origin_agent_id}</p>
                  </div>
                  {rec.timestamp_match ? (
                    <Badge
                      variant="outline"
                      className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px] gap-1"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Anchored
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-[10px] gap-1"
                    >
                      <AlertTriangle className="h-3 w-3" /> Pending Anchor
                    </Badge>
                  )}
                  {rec.human_override_log.overridden && (
                    <Badge
                      variant="outline"
                      className="bg-violet-500/10 text-violet-600 border-violet-500/30 text-[10px] gap-1"
                    >
                      <UserCheck className="h-3 w-3" /> Overridden
                    </Badge>
                  )}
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
                        className="rounded-lg border-l-4 border-l-blue-500 bg-blue-500/5 p-3"
                        data-testid={`metadata-agent-${rec.id}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Bot className="h-4 w-4 text-blue-500" />
                          <span className="text-xs font-semibold text-blue-600">
                            origin_agent_id
                          </span>
                        </div>
                        <div className="space-y-1 text-[11px]">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Agent ID:</span>
                            <span className="font-mono">{rec.origin_agent_id}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Version:</span>
                            <span>{rec.agent_version}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Model:</span>
                            <span>{rec.model_name}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Capability:</span>
                            <span>{rec.capability}</span>
                          </div>
                        </div>
                      </div>

                      <div
                        className="rounded-lg border-l-4 border-l-violet-500 bg-violet-500/5 p-3"
                        data-testid={`metadata-timestamp-${rec.id}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="h-4 w-4 text-violet-500" />
                          <span className="text-xs font-semibold text-violet-600">
                            validation_timestamp
                          </span>
                        </div>
                        <div className="space-y-1 text-[11px]">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Validated:</span>
                            <span className="font-mono">{rec.validation_timestamp}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Bitcoin Anchor:</span>
                            <span className="font-mono">
                              {rec.bitcoin_anchor_timestamp || "Pending"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Timestamp Match:</span>
                            {rec.timestamp_match ? (
                              <span className="text-emerald-600 flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" /> Verified
                              </span>
                            ) : (
                              <span className="text-amber-600 flex items-center gap-1">
                                <AlertTriangle className="h-3 w-3" /> Unverified
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div
                        className="rounded-lg border-l-4 border-l-amber-500 bg-amber-500/5 p-3"
                        data-testid={`metadata-logic-${rec.id}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <BookOpen className="h-4 w-4 text-amber-500" />
                          <span className="text-xs font-semibold text-amber-600">
                            logic_reference
                          </span>
                        </div>
                        <div className="space-y-1 text-[11px]">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Framework:</span>
                            <span className="font-medium">{rec.logic_reference.framework}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Article:</span>
                            <span>{rec.logic_reference.article}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Clause:</span>
                            <span>{rec.logic_reference.clause}</span>
                          </div>
                          <p className="text-muted-foreground mt-1 italic">
                            "{rec.logic_reference.description}"
                          </p>
                        </div>
                      </div>

                      <div
                        className={`rounded-lg border-l-4 ${rec.human_override_log.overridden ? "border-l-emerald-500 bg-emerald-500/5" : "border-l-gray-400 bg-muted/30"} p-3`}
                        data-testid={`metadata-override-${rec.id}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <UserCheck
                            className={`h-4 w-4 ${rec.human_override_log.overridden ? "text-emerald-500" : "text-gray-400"}`}
                          />
                          <span
                            className={`text-xs font-semibold ${rec.human_override_log.overridden ? "text-emerald-600" : "text-gray-500"}`}
                          >
                            human_override_log
                          </span>
                        </div>
                        {rec.human_override_log.overridden ? (
                          <div className="space-y-1 text-[11px]">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Overrider:</span>
                              <span className="font-medium">
                                {rec.human_override_log.overrider}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Timestamp:</span>
                              <span className="font-mono">
                                {rec.human_override_log.override_timestamp}
                              </span>
                            </div>
                            <p className="text-muted-foreground mt-1">
                              <span className="font-medium text-foreground">Reason:</span>{" "}
                              {rec.human_override_log.reason}
                            </p>
                          </div>
                        ) : (
                          <p className="text-[11px] text-muted-foreground">
                            No human override — AI output accepted as-is after dual-stage
                            validation.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="rounded-lg border bg-muted/30 p-2 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[10px]">
                        <Hash className="h-3 w-3 text-muted-foreground" />
                        <span className="text-muted-foreground">Integrity Hash:</span>
                        <code className="font-mono text-foreground">
                          {rec.integrity_hash.substring(0, 24)}...
                        </code>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-[10px] gap-1 px-2"
                          onClick={() => handleCopy(JSON.stringify(rec, null, 2), rec.id)}
                          data-testid={`button-copy-${rec.id}`}
                        >
                          <Copy className="h-3 w-3" /> {copied === rec.id ? "Copied!" : "Copy JSON"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-[10px] gap-1 px-2"
                          data-testid={`button-export-${rec.id}`}
                        >
                          <Download className="h-3 w-3" /> Export Package
                        </Button>
                      </div>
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
