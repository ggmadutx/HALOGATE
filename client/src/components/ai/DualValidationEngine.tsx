import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ShieldCheck,
  ShieldAlert,
  Bot,
  Swords,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileJson,
  Clock,
  Cpu,
  Eye,
} from "lucide-react";

interface ValidationStage {
  stage: "schema" | "adversarial";
  status: "pass" | "fail" | "warning";
  detail: string;
  duration_ms: number;
}

interface ValidationEvent {
  id: string;
  action: string;
  originAgent: string;
  capability: string;
  timestamp: string;
  schemaValidation: ValidationStage;
  adversarialReview: ValidationStage;
  overallStatus: "validated" | "rejected" | "flagged";
  schemaName: string;
  mandatoryFields: { field: string; present: boolean }[];
  adversarialFindings: string[];
  framework: string;
}

const VALIDATION_EVENTS: ValidationEvent[] = [
  {
    id: "dv-001",
    action: "DSAR Response Generation — Data Subject Access Request",
    originAgent: "DSAR Automation Agent v2.4",
    capability: "DSAR Management",
    timestamp: "2026-03-30T14:55:00Z",
    schemaValidation: {
      stage: "schema",
      status: "pass",
      detail:
        "All 7 mandatory GDPR DSAR fields present. JSON schema `dsar-response-v3.json` validated — categories of data, retention periods, third-party recipients, data origin, automated decision-making disclosure, rectification rights, and complaint authority.",
      duration_ms: 12,
    },
    adversarialReview: {
      stage: "adversarial",
      status: "pass",
      detail:
        "No regulatory conflicts found. Adversarial Agent tested 14 attack vectors: missing fields, contradictory retention periods, incomplete recipient lists, and cross-framework conflicts with POPIA §23. All passed.",
      duration_ms: 340,
    },
    overallStatus: "validated",
    schemaName: "dsar-response-v3.json",
    mandatoryFields: [
      { field: "categories_of_data", present: true },
      { field: "retention_periods", present: true },
      { field: "third_party_recipients", present: true },
      { field: "data_origin_source", present: true },
      { field: "automated_decision_disclosure", present: true },
      { field: "rectification_rights", present: true },
      { field: "complaint_authority", present: true },
    ],
    adversarialFindings: [],
    framework: "GDPR Art. 15 + POPIA §23",
  },
  {
    id: "dv-002",
    action: "Policy Draft — Incident Response Notification Plan",
    originAgent: "Policy Synthesis Agent v1.8",
    capability: "Policy Management",
    timestamp: "2026-03-30T14:30:00Z",
    schemaValidation: {
      stage: "schema",
      status: "pass",
      detail:
        "Schema `incident-response-policy-v2.json` validated. All required sections present: scope, roles, escalation matrix, notification timeline, regulatory contacts, evidence preservation steps.",
      duration_ms: 8,
    },
    adversarialReview: {
      stage: "adversarial",
      status: "warning",
      detail:
        "Adversarial Agent found 1 conflict: notification timeline states '72 hours' for all authorities, but DORA Art.19 requires 'without undue delay' for ICT-related incidents to competent authorities (may require <24h for major incidents). Recommendation: differentiate notification timelines by incident type.",
      duration_ms: 520,
    },
    overallStatus: "flagged",
    schemaName: "incident-response-policy-v2.json",
    mandatoryFields: [
      { field: "scope_definition", present: true },
      { field: "roles_responsibilities", present: true },
      { field: "escalation_matrix", present: true },
      { field: "notification_timeline", present: true },
      { field: "regulatory_contacts", present: true },
      { field: "evidence_preservation", present: true },
    ],
    adversarialFindings: [
      "DORA Art.19 requires differentiated notification timelines for ICT incidents vs. general data breaches. Current draft uses blanket 72h for all authorities.",
    ],
    framework: "GDPR Art. 33 + DORA Art. 19",
  },
  {
    id: "dv-003",
    action: "Evidence Package — Encryption at Rest Verification",
    originAgent: "Evidence Sourcing Agent v3.1",
    capability: "Evidence Management",
    timestamp: "2026-03-30T13:15:00Z",
    schemaValidation: {
      stage: "schema",
      status: "fail",
      detail:
        "Schema `evidence-package-v4.json` validation failed. Missing required field: `key_rotation_schedule`. Evidence package documents AES-256 encryption but does not include key management lifecycle evidence required by ISO 27001 A.8.24.",
      duration_ms: 6,
    },
    adversarialReview: {
      stage: "adversarial",
      status: "fail",
      detail:
        "Adversarial Agent identified critical gap: encryption evidence references AWS KMS but key rotation policy document is absent from evidence library. Without key rotation evidence, MiCA Art.11 safekeeping requirements cannot be satisfied. Additionally, no FIPS 140-2 validation certificate was provided.",
      duration_ms: 280,
    },
    overallStatus: "rejected",
    schemaName: "evidence-package-v4.json",
    mandatoryFields: [
      { field: "encryption_algorithm", present: true },
      { field: "key_length", present: true },
      { field: "scope_of_encryption", present: true },
      { field: "key_rotation_schedule", present: false },
      { field: "key_management_policy", present: false },
      { field: "validation_certificate", present: false },
    ],
    adversarialFindings: [
      "Key rotation policy document missing from evidence library",
      "No FIPS 140-2 validation certificate provided for AWS KMS",
      "MiCA Art.11 safekeeping requirements unsatisfied without key management lifecycle",
    ],
    framework: "ISO 27001 A.8.24 + MiCA Art. 11",
  },
  {
    id: "dv-004",
    action: "Control Auto-Mapping — NDPA §28 → Kenya DPA §31",
    originAgent: "Auto-Mapping Agent v2.0",
    capability: "Framework Mapping",
    timestamp: "2026-03-30T12:40:00Z",
    schemaValidation: {
      stage: "schema",
      status: "pass",
      detail:
        "Schema `control-mapping-v2.json` validated. Source control, target control, semantic similarity score, evidence references, and overlap justification all present.",
      duration_ms: 4,
    },
    adversarialReview: {
      stage: "adversarial",
      status: "pass",
      detail:
        "Mapping is semantically valid. Adversarial Agent cross-referenced both statutes: NDPA §28 (data protection impact assessment) aligns with Kenya DPA §31 (data protection impact assessment obligations). Overlap score 94.2% confirmed. No conflicting obligations identified.",
      duration_ms: 190,
    },
    overallStatus: "validated",
    schemaName: "control-mapping-v2.json",
    mandatoryFields: [
      { field: "source_control_ref", present: true },
      { field: "target_control_ref", present: true },
      { field: "similarity_score", present: true },
      { field: "evidence_references", present: true },
      { field: "overlap_justification", present: true },
    ],
    adversarialFindings: [],
    framework: "NDPA §28 + Kenya DPA §31",
  },
  {
    id: "dv-005",
    action: "Risk Assessment — Third-Party Cloud Provider Due Diligence",
    originAgent: "Vendor Risk Agent v1.5",
    capability: "Vendor Management",
    timestamp: "2026-03-30T11:20:00Z",
    schemaValidation: {
      stage: "schema",
      status: "pass",
      detail:
        "Schema `vendor-risk-assessment-v3.json` validated. Sub-processor identification, data transfer mechanisms, SCC compliance, and exit strategy all documented.",
      duration_ms: 9,
    },
    adversarialReview: {
      stage: "adversarial",
      status: "warning",
      detail:
        "Adversarial Agent found partial gap: vendor's SOC 2 Type II report expires in 45 days. Assessment does not flag upcoming recertification requirement. DORA Art.28 requires continuous monitoring of ICT third-party providers — an expiring certification should trigger a renewal alert.",
      duration_ms: 410,
    },
    overallStatus: "flagged",
    schemaName: "vendor-risk-assessment-v3.json",
    mandatoryFields: [
      { field: "sub_processor_list", present: true },
      { field: "data_transfer_mechanism", present: true },
      { field: "scc_compliance", present: true },
      { field: "exit_strategy", present: true },
      { field: "certification_status", present: true },
    ],
    adversarialFindings: [
      "SOC 2 Type II report expires in 45 days — no renewal alert configured per DORA Art.28 continuous monitoring requirement",
    ],
    framework: "GDPR Art. 28 + DORA Art. 28",
  },
];

const statusIcon = (s: "pass" | "fail" | "warning") =>
  s === "pass" ? (
    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
  ) : s === "fail" ? (
    <XCircle className="h-4 w-4 text-red-500" />
  ) : (
    <AlertTriangle className="h-4 w-4 text-amber-500" />
  );

const overallBadge = (s: "validated" | "rejected" | "flagged") => {
  const m: Record<
    string,
    { label: string; variant: "default" | "destructive" | "outline" | "secondary"; cls: string }
  > = {
    validated: {
      label: "Validated",
      variant: "default",
      cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
    },
    rejected: {
      label: "Rejected",
      variant: "destructive",
      cls: "bg-red-500/10 text-red-600 border-red-500/30",
    },
    flagged: {
      label: "Flagged for Review",
      variant: "outline",
      cls: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    },
  };
  const c = m[s];
  return (
    <Badge variant={c.variant} className={c.cls} data-testid={`badge-status-${s}`}>
      {c.label}
    </Badge>
  );
};

export function DualValidationEngineCard() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [resolvedItems, setResolvedItems] = useState<Set<string>>(new Set());

  const validated = VALIDATION_EVENTS.filter((e) => e.overallStatus === "validated").length;
  const flagged = VALIDATION_EVENTS.filter((e) => e.overallStatus === "flagged").length;
  const rejected = VALIDATION_EVENTS.filter((e) => e.overallStatus === "rejected").length;
  const passRate = Math.round((validated / VALIDATION_EVENTS.length) * 100);

  return (
    <Card data-testid="card-dual-validation">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <Swords className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Dual-Staged Validation Engine</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                Every AI output passes Schema Enforcement + Adversarial Agent review before reaching
                production
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 gap-1"
            >
              <CheckCircle2 className="h-3 w-3" /> {validated} Validated
            </Badge>
            <Badge
              variant="outline"
              className="bg-amber-500/10 text-amber-600 border-amber-500/30 gap-1"
            >
              <AlertTriangle className="h-3 w-3" /> {flagged} Flagged
            </Badge>
            <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/30 gap-1">
              <XCircle className="h-3 w-3" /> {rejected} Rejected
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-schema-gate"
          >
            <FileJson className="h-5 w-5 text-blue-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Stage 1: Schema Gate</p>
            <p className="text-lg font-bold">
              {VALIDATION_EVENTS.filter((e) => e.schemaValidation.status === "pass").length}/
              {VALIDATION_EVENTS.length}
            </p>
            <p className="text-xs text-muted-foreground">schemas validated</p>
          </div>
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-adversarial-gate"
          >
            <Swords className="h-5 w-5 text-violet-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Stage 2: Adversarial Agent</p>
            <p className="text-lg font-bold">
              {VALIDATION_EVENTS.filter((e) => e.adversarialReview.status === "pass").length}/
              {VALIDATION_EVENTS.length}
            </p>
            <p className="text-xs text-muted-foreground">zero conflicts found</p>
          </div>
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-pass-rate"
          >
            <ShieldCheck className="h-5 w-5 text-emerald-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Overall Pass Rate</p>
            <p className="text-lg font-bold">{passRate}%</p>
            <Progress value={passRate} className="mt-1 h-1.5" />
          </div>
        </div>

        <div
          className="rounded-lg border bg-blue-500/5 p-3 flex items-start gap-2"
          data-testid="banner-dual-validation"
        >
          <ShieldAlert className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              No data reaches Mission Control or the Evidence Hub without passing both gates.
            </span>{" "}
            Stage 1 enforces strict JSON schema for each regulatory requirement. Stage 2 deploys an
            adversarial "Auditor Agent" whose sole purpose is to find flaws, conflicts, and gaps in
            the primary agent's work.
          </p>
        </div>

        <div className="space-y-2">
          {VALIDATION_EVENTS.map((ev) => {
            const isExpanded = expanded === ev.id;
            const isResolved = resolvedItems.has(ev.id);
            return (
              <div
                key={ev.id}
                className="rounded-lg border bg-card"
                data-testid={`validation-event-${ev.id}`}
              >
                <button
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : ev.id)}
                  data-testid={`button-expand-${ev.id}`}
                >
                  <div className="flex items-center gap-1.5">
                    {statusIcon(ev.schemaValidation.status)}
                    {statusIcon(ev.adversarialReview.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{ev.action}</p>
                    <p className="text-xs text-muted-foreground">
                      {ev.originAgent} · {ev.capability}
                    </p>
                  </div>
                  {isResolved ? (
                    <Badge
                      variant="outline"
                      className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]"
                    >
                      Resolved
                    </Badge>
                  ) : (
                    overallBadge(ev.overallStatus)
                  )}
                  <Badge variant="outline" className="text-[10px] shrink-0">
                    {ev.framework}
                  </Badge>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t p-3 space-y-3 bg-muted/10">
                    <div
                      className="rounded-lg border-l-4 border-l-blue-500 bg-blue-500/5 p-3"
                      data-testid={`stage1-${ev.id}`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <FileJson className="h-4 w-4 text-blue-500" />
                        <span className="text-xs font-semibold text-blue-600">
                          Stage 1: Schema Enforcement
                        </span>
                        {statusIcon(ev.schemaValidation.status)}
                        <span className="text-[10px] text-muted-foreground ml-auto">
                          {ev.schemaValidation.duration_ms}ms
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {ev.schemaValidation.detail}
                      </p>
                      <div className="text-xs font-mono text-muted-foreground">
                        Schema: <span className="text-foreground">{ev.schemaName}</span>
                      </div>
                      <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-1">
                        {ev.mandatoryFields.map((f) => (
                          <div key={f.field} className="flex items-center gap-1 text-[10px]">
                            {f.present ? (
                              <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                            ) : (
                              <XCircle className="h-3 w-3 text-red-500" />
                            )}
                            <span
                              className={
                                f.present ? "text-muted-foreground" : "text-red-600 font-medium"
                              }
                            >
                              {f.field}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div
                      className="rounded-lg border-l-4 border-l-violet-500 bg-violet-500/5 p-3"
                      data-testid={`stage2-${ev.id}`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Swords className="h-4 w-4 text-violet-500" />
                        <span className="text-xs font-semibold text-violet-600">
                          Stage 2: Adversarial Agent Review
                        </span>
                        {statusIcon(ev.adversarialReview.status)}
                        <span className="text-[10px] text-muted-foreground ml-auto">
                          {ev.adversarialReview.duration_ms}ms
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {ev.adversarialReview.detail}
                      </p>
                      {ev.adversarialFindings.length > 0 && (
                        <div className="space-y-1 mt-2">
                          <p className="text-[10px] font-semibold text-red-600">
                            Adversarial Findings:
                          </p>
                          {ev.adversarialFindings.map((f, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-1.5 text-[10px] text-red-600/80"
                            >
                              <AlertTriangle className="h-3 w-3 shrink-0 mt-0.5" />
                              <span>{f}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {ev.adversarialFindings.length === 0 && (
                        <div className="flex items-center gap-1.5 text-[10px] text-emerald-600">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>No regulatory conflicts or gaps detected by adversarial agent</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{new Date(ev.timestamp).toLocaleString()}</span>
                        <Cpu className="h-3 w-3 ml-2" />
                        <span>
                          Total:{" "}
                          {ev.schemaValidation.duration_ms + ev.adversarialReview.duration_ms}ms
                        </span>
                      </div>
                      {(ev.overallStatus === "flagged" || ev.overallStatus === "rejected") &&
                        !isResolved && (
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs gap-1"
                              onClick={() => setResolvedItems((prev) => new Set([...prev, ev.id]))}
                              data-testid={`button-resolve-${ev.id}`}
                            >
                              <Eye className="h-3 w-3" /> Acknowledge & Resolve
                            </Button>
                            <Button
                              size="sm"
                              variant="default"
                              className="h-7 text-xs gap-1"
                              onClick={() => setResolvedItems((prev) => new Set([...prev, ev.id]))}
                              data-testid={`button-revalidate-${ev.id}`}
                            >
                              <Bot className="h-3 w-3" /> Re-Validate
                            </Button>
                          </div>
                        )}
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
