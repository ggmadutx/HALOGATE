import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ShieldCheck,
  Lock,
  Bot,
  UserCheck,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Cpu,
  Scale,
} from "lucide-react";

interface VerificationEvent {
  id: string;
  action: string;
  agent: string;
  timestamp: string;
  layer1: { status: "pass" | "fail" | "warning"; rule: string; detail: string };
  layer2: {
    status: "pass" | "fail" | "warning";
    model: string;
    confidence: number;
    finding: string;
  };
  layer3: {
    status: "approved" | "rejected" | "pending";
    approver: string | null;
    timestamp: string | null;
  };
  finalStatus: "certified" | "rejected" | "pending-review";
  framework: string;
}

const VERIFICATION_EVENTS: VerificationEvent[] = [
  {
    id: "tlv-001",
    action: "PII Classification — Customer SSN field detected",
    agent: "Data Discovery Agent",
    timestamp: "2026-03-30T14:22:00Z",
    layer1: {
      status: "pass",
      rule: "RULE-ENC-001: If Data = SSN → Encryption = Mandatory",
      detail: "AES-256 encryption verified on column `customers.ssn_encrypted`",
    },
    layer2: {
      status: "pass",
      model: "Halo-Verify-7B",
      confidence: 98.4,
      finding:
        "Classification correct. Cross-referenced GDPR Art.9 special category rules — SSN is PII but not special category in EU context. US CCPA §1798.140(o)(1) confirms SSN as personal information.",
    },
    layer3: { status: "approved", approver: "Sarah Chen (DPO)", timestamp: "2026-03-30T14:25:12Z" },
    finalStatus: "certified",
    framework: "GDPR Art. 32 + CCPA §1798.150",
  },
  {
    id: "tlv-002",
    action: "Policy Draft — Sub-Processor Notification Clause",
    agent: "Policy Synthesis Agent",
    timestamp: "2026-03-30T13:45:00Z",
    layer1: {
      status: "pass",
      rule: "RULE-POL-014: Sub-processor clause must include 30-day notification window",
      detail: "Draft includes 30-day notification period per GDPR Art.28(2)",
    },
    layer2: {
      status: "warning",
      model: "Halo-Verify-7B",
      confidence: 87.2,
      finding:
        "Clause omits reference to DORA Art.30 ICT sub-contracting requirements. Recommendation: add ICT-specific notification obligations for financial entity customers.",
    },
    layer3: { status: "pending", approver: null, timestamp: null },
    finalStatus: "pending-review",
    framework: "GDPR Art. 28 + DORA Art. 30",
  },
  {
    id: "tlv-003",
    action: "Control Mapping — ISO 27001 A.8.24 → MiCA Art.11",
    agent: "Auto-Mapping Agent",
    timestamp: "2026-03-30T12:10:00Z",
    layer1: {
      status: "pass",
      rule: "RULE-MAP-003: Cryptographic controls require key management evidence",
      detail: "Key rotation policy document found in evidence library",
    },
    layer2: {
      status: "pass",
      model: "Halo-Verify-7B",
      confidence: 95.1,
      finding:
        "Semantic overlap confirmed. ISO 27001 A.8.24 (Cryptography) maps to MiCA Art.11 (Safekeeping of crypto-assets). Evidence from A.8.24 is sufficient for MiCA cross-mapping.",
    },
    layer3: {
      status: "approved",
      approver: "James Okafor (CISO)",
      timestamp: "2026-03-30T12:18:33Z",
    },
    finalStatus: "certified",
    framework: "ISO 27001 + MiCA",
  },
  {
    id: "tlv-004",
    action: "Evidence Collection — AWS Config encryption audit",
    agent: "Evidence Sourcing Agent",
    timestamp: "2026-03-30T11:30:00Z",
    layer1: {
      status: "fail",
      rule: "RULE-ENC-005: All S3 buckets must have SSE-KMS enabled",
      detail: "2 of 47 S3 buckets missing SSE-KMS: `staging-logs-2024`, `temp-migration-data`",
    },
    layer2: {
      status: "pass",
      model: "Halo-Verify-7B",
      confidence: 99.1,
      finding:
        "Deterministic rule correctly flagged non-compliant buckets. Both are non-production but contain test data with PII. Remediation required per DORA Art.9(2).",
    },
    layer3: { status: "rejected", approver: "Sarah Chen (DPO)", timestamp: "2026-03-30T11:42:18Z" },
    finalStatus: "rejected",
    framework: "DORA Art. 9 + ISO 27001 A.8.24",
  },
  {
    id: "tlv-005",
    action: "Risk Assessment — Third-party API data flow analysis",
    agent: "Predictive Risk Agent",
    timestamp: "2026-03-30T10:05:00Z",
    layer1: {
      status: "pass",
      rule: "RULE-VND-002: All third-party APIs must have DPA on file",
      detail: "DPA verified for 14/14 active vendor integrations",
    },
    layer2: {
      status: "pass",
      model: "Halo-Verify-7B",
      confidence: 92.8,
      finding:
        "All DPAs current. Note: Vendor 'PayStack' DPA expires in 45 days (2026-05-14). Pre-emptive renewal recommended.",
    },
    layer3: {
      status: "approved",
      approver: "Amara Diallo (Compliance Lead)",
      timestamp: "2026-03-30T10:12:44Z",
    },
    finalStatus: "certified",
    framework: "GDPR Art. 28 + Kenya DPA S.48",
  },
];

const statusIcon = (s: "pass" | "fail" | "warning") =>
  s === "pass" ? (
    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
  ) : s === "fail" ? (
    <XCircle className="h-4 w-4 text-red-600" />
  ) : (
    <AlertTriangle className="h-4 w-4 text-amber-600" />
  );

const statusColor = (s: string) =>
  s === "certified"
    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
    : s === "rejected"
      ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400";

export function TripleLockVerificationCard() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const certified = VERIFICATION_EVENTS.filter((e) => e.finalStatus === "certified").length;
  const pending = VERIFICATION_EVENTS.filter((e) => e.finalStatus === "pending-review").length;
  const rejected = VERIFICATION_EVENTS.filter((e) => e.finalStatus === "rejected").length;

  return (
    <Card data-testid="card-triple-lock">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">Triple-Lock Verification Pipeline</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Deterministic Guardrail → Cross-Model Peer Review → Human Approval
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400"
              data-testid="badge-certified-count"
            >
              {certified} Certified
            </Badge>
            <Badge
              variant="outline"
              className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400"
            >
              {pending} Pending
            </Badge>
            {rejected > 0 && (
              <Badge
                variant="outline"
                className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400"
              >
                {rejected} Rejected
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50/50 dark:bg-blue-900/10 border border-blue-200/50 dark:border-blue-800/30">
            <Lock className="h-5 w-5 text-blue-600" />
            <div>
              <p className="text-xs font-medium text-blue-900 dark:text-blue-300">Layer 1</p>
              <p className="text-[10px] text-blue-600 dark:text-blue-400">Deterministic Rules</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-violet-50/50 dark:bg-violet-900/10 border border-violet-200/50 dark:border-violet-800/30">
            <Cpu className="h-5 w-5 text-violet-600" />
            <div>
              <p className="text-xs font-medium text-violet-900 dark:text-violet-300">Layer 2</p>
              <p className="text-[10px] text-violet-600 dark:text-violet-400">Cross-Model Audit</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50/50 dark:bg-amber-900/10 border border-amber-200/50 dark:border-amber-800/30">
            <UserCheck className="h-5 w-5 text-amber-600" />
            <div>
              <p className="text-xs font-medium text-amber-900 dark:text-amber-300">Layer 3</p>
              <p className="text-[10px] text-amber-600 dark:text-amber-400">Human Approval</p>
            </div>
          </div>
        </div>

        {VERIFICATION_EVENTS.map((event) => {
          const isExpanded = expandedId === event.id;
          return (
            <div
              key={event.id}
              className="border rounded-lg overflow-hidden"
              data-testid={`verification-event-${event.id}`}
            >
              <button
                className="w-full flex items-center justify-between p-3 hover:bg-muted/50 transition-colors text-left"
                onClick={() => setExpandedId(isExpanded ? null : event.id)}
                data-testid={`button-expand-${event.id}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center gap-1">
                    {statusIcon(event.layer1.status)}
                    {statusIcon(event.layer2.status)}
                    {event.layer3.status === "approved" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : event.layer3.status === "rejected" ? (
                      <XCircle className="h-4 w-4 text-red-600" />
                    ) : (
                      <Clock className="h-4 w-4 text-amber-500" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{event.action}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        <Bot className="h-2.5 w-2.5 mr-1" /> {event.agent}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(event.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge
                    className={`text-[10px] ${statusColor(event.finalStatus)}`}
                    data-testid={`status-${event.id}`}
                  >
                    {event.finalStatus === "certified"
                      ? "Certified ✓"
                      : event.finalStatus === "rejected"
                        ? "Rejected ✗"
                        : "Pending Review"}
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
                  data-testid={`detail-${event.id}`}
                >
                  <div className="space-y-3">
                    <div className="p-3 rounded-md bg-blue-50/70 dark:bg-blue-900/10 border border-blue-200/60 dark:border-blue-800/30">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Lock className="h-3.5 w-3.5 text-blue-600" />
                        <span className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                          Layer 1: Deterministic Guardrail
                        </span>
                        {statusIcon(event.layer1.status)}
                      </div>
                      <p className="text-xs font-mono text-blue-700 dark:text-blue-400 mb-1">
                        {event.layer1.rule}
                      </p>
                      <p className="text-xs text-blue-600 dark:text-blue-500">
                        {event.layer1.detail}
                      </p>
                    </div>

                    <div className="p-3 rounded-md bg-violet-50/70 dark:bg-violet-900/10 border border-violet-200/60 dark:border-violet-800/30">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Cpu className="h-3.5 w-3.5 text-violet-600" />
                        <span className="text-xs font-semibold text-violet-800 dark:text-violet-300">
                          Layer 2: Cross-Model Peer Review
                        </span>
                        {statusIcon(event.layer2.status)}
                        <Badge variant="outline" className="text-[10px] px-1 py-0 ml-auto">
                          {event.layer2.model} — {event.layer2.confidence}% evidence coverage
                        </Badge>
                      </div>
                      <p className="text-xs text-violet-700 dark:text-violet-400">
                        {event.layer2.finding}
                      </p>
                    </div>

                    <div className="p-3 rounded-md bg-amber-50/70 dark:bg-amber-900/10 border border-amber-200/60 dark:border-amber-800/30">
                      <div className="flex items-center gap-2 mb-1.5">
                        <UserCheck className="h-3.5 w-3.5 text-amber-600" />
                        <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                          Layer 3: Human-in-the-Loop
                        </span>
                        {event.layer3.status === "approved" ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        ) : event.layer3.status === "rejected" ? (
                          <XCircle className="h-3.5 w-3.5 text-red-600" />
                        ) : (
                          <Clock className="h-3.5 w-3.5 text-amber-500" />
                        )}
                      </div>
                      {event.layer3.approver ? (
                        <div className="text-xs">
                          <span className="text-amber-700 dark:text-amber-400">
                            {event.layer3.status === "approved" ? "Approved" : "Rejected"} by{" "}
                            <span className="font-medium">{event.layer3.approver}</span>
                          </span>
                          <span className="text-amber-500 ml-2">
                            {event.layer3.timestamp &&
                              new Date(event.layer3.timestamp).toLocaleString()}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-amber-600 dark:text-amber-400">
                            Awaiting professional review
                          </p>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-6 text-xs ml-auto"
                            data-testid={`button-approve-${event.id}`}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-6 text-xs text-red-600 border-red-200"
                            data-testid={`button-reject-${event.id}`}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground pt-1 border-t">
                    <Scale className="h-3 w-3" />
                    <span>
                      Framework Basis: <span className="font-medium">{event.framework}</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
