import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileCode,
  Bot,
  User,
  Bitcoin,
  Lock,
  Clock,
  ArrowRight,
  Fingerprint,
} from "lucide-react";

interface ValidationRecord {
  id: string;
  evidenceName: string;
  evidenceType: string;
  submittedAt: string;
  gateA: {
    status: "pass" | "fail" | "pending";
    schemaVersion: string;
    fieldsChecked: number;
    fieldsPassed: number;
    failureReason?: string;
  };
  gateB: {
    status: "pass" | "fail" | "pending";
    agentId: string;
    confidenceScore: number;
    regulatoryCitations: string[];
    findings: string;
  };
  gateC: {
    status: "pass" | "fail" | "pending";
    approver: string | null;
    approvedAt: string | null;
    notes: string | null;
  };
  overallStatus: "anchored" | "approved" | "reviewing" | "rejected" | "pending";
  bitcoinTxId: string | null;
  provenanceTrace: { step: string; timestamp: string; logicRef: string }[];
}

const VALIDATION_RECORDS: ValidationRecord[] = [
  {
    id: "vg-001",
    evidenceName: "AWS KMS Encryption Policy — Production Environment",
    evidenceType: "Infrastructure Configuration",
    submittedAt: "2026-03-30T10:00:00Z",
    gateA: { status: "pass", schemaVersion: "v3.2", fieldsChecked: 14, fieldsPassed: 14 },
    gateB: {
      status: "pass",
      agentId: "auditor-agent-7b",
      confidenceScore: 0.96,
      regulatoryCitations: ["GDPR Art. 32(1)(a)", "ISO 27001 A.8.24", "DORA Art. 9(4)(b)"],
      findings:
        "KMS configuration meets all encryption requirements. AES-256-GCM algorithm confirmed. Key rotation schedule (90 days) aligns with ISO A.8.24 policy document v2.1. No regulatory conflicts detected.",
    },
    gateC: {
      status: "pass",
      approver: "Sarah Chen (DPO)",
      approvedAt: "2026-03-30T11:15:00Z",
      notes: "Verified against latest AWS KMS documentation. Approved for anchoring.",
    },
    overallStatus: "anchored",
    bitcoinTxId: "7a2f...d8c1",
    provenanceTrace: [
      {
        step: "Gate A: Schema Validation",
        timestamp: "2026-03-30T10:01:12Z",
        logicRef: "schema/infra-config-v3.2.json",
      },
      {
        step: "Gate B: AI Peer Review",
        timestamp: "2026-03-30T10:03:45Z",
        logicRef: "agent/auditor-7b/review-prompt-v4",
      },
      {
        step: "Gate C: Professional Approval",
        timestamp: "2026-03-30T11:15:00Z",
        logicRef: "approval/dpo-sign-off",
      },
      {
        step: "Bitcoin Anchor",
        timestamp: "2026-03-30T11:16:30Z",
        logicRef: "anchor/btc-mainnet-op-return",
      },
    ],
  },
  {
    id: "vg-002",
    evidenceName: "DSAR Response Workflow — Automated Fulfillment Log",
    evidenceType: "Process Evidence",
    submittedAt: "2026-03-30T09:00:00Z",
    gateA: { status: "pass", schemaVersion: "v2.8", fieldsChecked: 11, fieldsPassed: 11 },
    gateB: {
      status: "pass",
      agentId: "auditor-agent-7b",
      confidenceScore: 0.91,
      regulatoryCitations: ["GDPR Art. 15-22", "POPIA §23-25", "NDPA §34"],
      findings:
        "DSAR response meets 30-day deadline (completed in 12 days). Data export includes all required categories. Identity verification performed. One minor finding: response letter does not explicitly cite POPIA §24 right to object — recommend addendum.",
    },
    gateC: { status: "pending", approver: null, approvedAt: null, notes: null },
    overallStatus: "reviewing",
    bitcoinTxId: null,
    provenanceTrace: [
      {
        step: "Gate A: Schema Validation",
        timestamp: "2026-03-30T09:01:05Z",
        logicRef: "schema/dsar-response-v2.8.json",
      },
      {
        step: "Gate B: AI Peer Review",
        timestamp: "2026-03-30T09:04:22Z",
        logicRef: "agent/auditor-7b/review-prompt-v4",
      },
    ],
  },
  {
    id: "vg-003",
    evidenceName: "Vendor Risk Assessment — CloudPro SaaS Sub-Processor",
    evidenceType: "Vendor Assessment",
    submittedAt: "2026-03-29T14:00:00Z",
    gateA: { status: "pass", schemaVersion: "v3.0", fieldsChecked: 18, fieldsPassed: 18 },
    gateB: {
      status: "fail",
      agentId: "auditor-agent-7b",
      confidenceScore: 0.67,
      regulatoryCitations: ["DORA Art. 28(2)", "GDPR Art. 28(3)(h)"],
      findings:
        "CRITICAL: Vendor assessment is missing DORA Art. 28(2) exit strategy documentation. The DPA references termination procedures but does not include a formal exit plan with data portability timelines and transition support obligations. Additionally, the sub-processor's SOC 2 Type II report expired 45 days ago.",
    },
    gateC: { status: "pending", approver: null, approvedAt: null, notes: null },
    overallStatus: "rejected",
    bitcoinTxId: null,
    provenanceTrace: [
      {
        step: "Gate A: Schema Validation",
        timestamp: "2026-03-29T14:01:30Z",
        logicRef: "schema/vendor-assessment-v3.0.json",
      },
      {
        step: "Gate B: AI Peer Review — FAILED",
        timestamp: "2026-03-29T14:05:18Z",
        logicRef: "agent/auditor-7b/review-prompt-v4",
      },
    ],
  },
  {
    id: "vg-004",
    evidenceName: "Employee Security Training — Q1 2026 Completion Records",
    evidenceType: "Training Records",
    submittedAt: "2026-03-28T16:00:00Z",
    gateA: { status: "pass", schemaVersion: "v2.5", fieldsChecked: 8, fieldsPassed: 8 },
    gateB: {
      status: "pass",
      agentId: "auditor-agent-7b",
      confidenceScore: 0.94,
      regulatoryCitations: ["ISO 27001 A.6.3", "DORA Art. 13(6)", "GDPR Art. 39(1)(b)"],
      findings:
        "Training completion records meet all requirements. 100% completion rate. Content covers ISO A.6.3 topics, DORA Art.13(6) ICT security modules, and GDPR-specific data protection modules. Assessment scores above minimum threshold.",
    },
    gateC: {
      status: "pass",
      approver: "James Okafor (CISO)",
      approvedAt: "2026-03-28T17:30:00Z",
      notes: "Training records verified. Q1 target met.",
    },
    overallStatus: "anchored",
    bitcoinTxId: "3b8e...f2a5",
    provenanceTrace: [
      {
        step: "Gate A: Schema Validation",
        timestamp: "2026-03-28T16:01:00Z",
        logicRef: "schema/training-records-v2.5.json",
      },
      {
        step: "Gate B: AI Peer Review",
        timestamp: "2026-03-28T16:03:45Z",
        logicRef: "agent/auditor-7b/review-prompt-v4",
      },
      {
        step: "Gate C: Professional Approval",
        timestamp: "2026-03-28T17:30:00Z",
        logicRef: "approval/ciso-sign-off",
      },
      {
        step: "Bitcoin Anchor",
        timestamp: "2026-03-28T17:31:15Z",
        logicRef: "anchor/btc-mainnet-op-return",
      },
    ],
  },
  {
    id: "vg-005",
    evidenceName: "Data Retention Policy — v4.1 Update",
    evidenceType: "Policy Document",
    submittedAt: "2026-03-30T08:00:00Z",
    gateA: {
      status: "fail",
      schemaVersion: "v3.1",
      fieldsChecked: 12,
      fieldsPassed: 10,
      failureReason:
        "Missing fields: 'retention_legal_basis_per_category' (required since schema v3.0), 'destruction_procedure_reference' (required since v3.1).",
    },
    gateB: {
      status: "pending",
      agentId: "auditor-agent-7b",
      confidenceScore: 0,
      regulatoryCitations: [],
      findings: "Blocked — Gate A schema validation must pass before AI peer review.",
    },
    gateC: { status: "pending", approver: null, approvedAt: null, notes: null },
    overallStatus: "pending",
    bitcoinTxId: null,
    provenanceTrace: [
      {
        step: "Gate A: Schema Validation — FAILED",
        timestamp: "2026-03-30T08:01:15Z",
        logicRef: "schema/policy-doc-v3.1.json",
      },
    ],
  },
];

const gateStatusBadge = (s: "pass" | "fail" | "pending") => {
  const m: Record<string, { cls: string; icon: typeof CheckCircle2 }> = {
    pass: { cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30", icon: CheckCircle2 },
    fail: { cls: "bg-red-500/10 text-red-600 border-red-500/30", icon: XCircle },
    pending: { cls: "bg-gray-500/10 text-gray-500 border-gray-500/30", icon: Clock },
  };
  return m[s];
};

const overallStatusConfig = (s: ValidationRecord["overallStatus"]) => {
  const m: Record<string, { label: string; cls: string }> = {
    anchored: {
      label: "Anchored ₿",
      cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
    },
    approved: { label: "Approved", cls: "bg-blue-500/10 text-blue-600 border-blue-500/30" },
    reviewing: { label: "In Review", cls: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
    rejected: { label: "Rejected", cls: "bg-red-500/10 text-red-600 border-red-500/30" },
    pending: { label: "Pending", cls: "bg-gray-500/10 text-gray-500 border-gray-500/30" },
  };
  return m[s];
};

export function ValidationGateCard() {
  const [expanded, setExpanded] = useState<string | null>(null);

  const anchoredCount = VALIDATION_RECORDS.filter((r) => r.overallStatus === "anchored").length;
  const reviewingCount = VALIDATION_RECORDS.filter((r) => r.overallStatus === "reviewing").length;
  const rejectedCount = VALIDATION_RECORDS.filter(
    (r) => r.overallStatus === "rejected" || r.overallStatus === "pending",
  ).length;

  return (
    <Card data-testid="card-validation-gate">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <ShieldCheck className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <CardTitle className="text-lg">
                ValidationGate — Three-Tier Evidence Pipeline
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                No evidence reaches Bitcoin anchor without passing all three gates: Schema Match →
                AI Peer Review → Professional Approval
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 gap-1 text-[10px]"
            >
              <Bitcoin className="h-3 w-3" /> {anchoredCount} Anchored
            </Badge>
            <Badge
              variant="outline"
              className="bg-amber-500/10 text-amber-600 border-amber-500/30 gap-1 text-[10px]"
            >
              <Clock className="h-3 w-3" /> {reviewingCount} In Review
            </Badge>
            {rejectedCount > 0 && (
              <Badge
                variant="outline"
                className="bg-red-500/10 text-red-600 border-red-500/30 gap-1 text-[10px]"
              >
                <XCircle className="h-3 w-3" /> {rejectedCount} Blocked
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border bg-blue-500/5 p-3" data-testid="banner-validation-gate">
          <div className="flex items-center gap-6 justify-center flex-wrap">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-full bg-blue-500/10">
                <FileCode className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <p className="text-[10px] font-semibold">Gate A</p>
                <p className="text-[9px] text-muted-foreground">Deterministic Schema</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-full bg-violet-500/10">
                <Bot className="h-4 w-4 text-violet-500" />
              </div>
              <div>
                <p className="text-[10px] font-semibold">Gate B</p>
                <p className="text-[9px] text-muted-foreground">AI Agent Peer Review</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-full bg-amber-500/10">
                <User className="h-4 w-4 text-amber-500" />
              </div>
              <div>
                <p className="text-[10px] font-semibold">Gate C</p>
                <p className="text-[9px] text-muted-foreground">Professional Approval</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-full bg-emerald-500/10">
                <Bitcoin className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <p className="text-[10px] font-semibold">Anchor</p>
                <p className="text-[9px] text-muted-foreground">Immutable Proof</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {VALIDATION_RECORDS.map((record) => {
            const isExpanded = expanded === record.id;
            const oc = overallStatusConfig(record.overallStatus);
            const gateAStatus = gateStatusBadge(record.gateA.status);
            const gateBStatus = gateStatusBadge(record.gateB.status);
            const gateCStatus = gateStatusBadge(record.gateC.status);
            return (
              <div
                key={record.id}
                className={`rounded-lg border bg-card ${record.overallStatus === "rejected" ? "border-red-500/30" : ""}`}
                data-testid={`validation-${record.id}`}
              >
                <button
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : record.id)}
                  data-testid={`button-expand-${record.id}`}
                >
                  <ShieldCheck
                    className={`h-4 w-4 shrink-0 ${record.overallStatus === "anchored" ? "text-emerald-500" : record.overallStatus === "rejected" || record.overallStatus === "pending" ? "text-red-500" : "text-amber-500"}`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{record.evidenceName}</p>
                    <p className="text-xs text-muted-foreground">{record.evidenceType}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {[record.gateA.status, record.gateB.status, record.gateC.status].map((s, i) => {
                      const gs = gateStatusBadge(s);
                      const GateIcon = gs.icon;
                      return (
                        <GateIcon
                          key={i}
                          className={`h-3.5 w-3.5 ${gs.cls.includes("emerald") ? "text-emerald-500" : gs.cls.includes("red") ? "text-red-500" : "text-gray-400"}`}
                        />
                      );
                    })}
                  </div>
                  <Badge variant="outline" className={`${oc.cls} text-[10px]`}>
                    {oc.label}
                  </Badge>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t p-3 space-y-3 bg-muted/10">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div
                        className={`rounded-lg border p-2.5 ${record.gateA.status === "fail" ? "border-red-500/30 bg-red-500/5" : record.gateA.status === "pass" ? "border-emerald-500/30 bg-emerald-500/5" : "bg-muted/30"}`}
                        data-testid={`gate-a-${record.id}`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <FileCode className="h-4 w-4 text-blue-500" />
                          <span className="text-xs font-semibold">
                            Gate A: Deterministic Schema
                          </span>
                          <Badge
                            variant="outline"
                            className={`${gateAStatus.cls} text-[9px] ml-auto`}
                          >
                            {record.gateA.status}
                          </Badge>
                        </div>
                        <p className="text-[10px] text-muted-foreground">
                          Schema {record.gateA.schemaVersion} · {record.gateA.fieldsPassed}/
                          {record.gateA.fieldsChecked} fields passed
                        </p>
                        <Progress
                          value={(record.gateA.fieldsPassed / record.gateA.fieldsChecked) * 100}
                          className="mt-1.5 h-1"
                        />
                        {record.gateA.failureReason && (
                          <p className="text-[10px] text-red-600 mt-1.5">
                            {record.gateA.failureReason}
                          </p>
                        )}
                      </div>

                      <div
                        className={`rounded-lg border p-2.5 ${record.gateB.status === "fail" ? "border-red-500/30 bg-red-500/5" : record.gateB.status === "pass" ? "border-emerald-500/30 bg-emerald-500/5" : "bg-muted/30"}`}
                        data-testid={`gate-b-${record.id}`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <Bot className="h-4 w-4 text-violet-500" />
                          <span className="text-xs font-semibold">Gate B: AI Peer Review</span>
                          <Badge
                            variant="outline"
                            className={`${gateBStatus.cls} text-[9px] ml-auto`}
                          >
                            {record.gateB.status}
                          </Badge>
                        </div>
                        <p className="text-[10px] text-muted-foreground">
                          Agent: {record.gateB.agentId} · Evidence Coverage:{" "}
                          {(record.gateB.confidenceScore * 100).toFixed(0)}%
                        </p>
                        {record.gateB.regulatoryCitations.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {record.gateB.regulatoryCitations.map((c) => (
                              <Badge key={c} variant="outline" className="text-[8px] px-1">
                                {c}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      <div
                        className={`rounded-lg border p-2.5 ${record.gateC.status === "pass" ? "border-emerald-500/30 bg-emerald-500/5" : "bg-muted/30"}`}
                        data-testid={`gate-c-${record.id}`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <User className="h-4 w-4 text-amber-500" />
                          <span className="text-xs font-semibold">
                            Gate C: Professional Approval
                          </span>
                          <Badge
                            variant="outline"
                            className={`${gateCStatus.cls} text-[9px] ml-auto`}
                          >
                            {record.gateC.status}
                          </Badge>
                        </div>
                        {record.gateC.approver ? (
                          <>
                            <p className="text-[10px] text-muted-foreground">
                              {record.gateC.approver}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {record.gateC.notes}
                            </p>
                          </>
                        ) : (
                          <p className="text-[10px] text-muted-foreground">
                            Awaiting professional sign-off
                          </p>
                        )}
                      </div>
                    </div>

                    {record.gateB.findings && record.gateB.status !== "pending" && (
                      <div
                        className={`rounded-lg border p-2.5 ${record.gateB.status === "fail" ? "border-red-500/30 bg-red-500/5" : "bg-violet-500/5"}`}
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <Bot className="h-3 w-3 text-violet-500" />
                          <span className="text-[10px] font-semibold text-violet-600">
                            AI Agent Findings
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">{record.gateB.findings}</p>
                      </div>
                    )}

                    <div>
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                        Audit Provenance Trace
                      </p>
                      <div className="space-y-1">
                        {record.provenanceTrace.map((step, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-[10px]">
                            <div
                              className={`h-2 w-2 rounded-full shrink-0 ${step.step.includes("FAILED") ? "bg-red-500" : "bg-emerald-500"}`}
                            />
                            <span className="text-muted-foreground">
                              {new Date(step.timestamp).toLocaleTimeString()}
                            </span>
                            <span className="font-medium">{step.step}</span>
                            <span className="text-muted-foreground font-mono ml-auto">
                              {step.logicRef}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {record.bitcoinTxId && (
                      <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-2 flex items-center gap-2">
                        <Bitcoin className="h-4 w-4 text-emerald-500" />
                        <span className="text-[10px] font-medium text-emerald-600">
                          Bitcoin Anchored
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono ml-auto">
                          TX: {record.bitcoinTxId}
                        </span>
                      </div>
                    )}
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
