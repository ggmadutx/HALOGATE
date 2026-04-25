import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  FlaskConical,
  Play,
  CheckSquare,
  Square,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Layers,
  Link2,
  RotateCcw,
} from "lucide-react";

interface SandboxDryRun {
  id: string;
  name: string;
  type: "audit-simulation" | "scan-preview" | "policy-validation" | "control-check";
  status: "draft" | "running" | "completed" | "approved" | "anchored";
  framework: string;
  itemsTotal: number;
  itemsPassed: number;
  itemsFailed: number;
  itemsWarning: number;
  completedAt: string | null;
  findings: {
    id: string;
    control: string;
    result: "pass" | "fail" | "warning";
    detail: string;
    selected: boolean;
  }[];
}

const INITIAL_DRY_RUNS: SandboxDryRun[] = [
  {
    id: "sbx-001",
    name: "DORA ICT Risk Assessment — Full Dry Run",
    type: "audit-simulation",
    status: "completed",
    framework: "DORA",
    itemsTotal: 24,
    itemsPassed: 21,
    itemsFailed: 1,
    itemsWarning: 2,
    completedAt: "2026-03-30T13:45:00Z",
    findings: [
      {
        id: "f1",
        control: "DORA Art.5 — ICT Risk Management Framework",
        result: "pass",
        detail: "ICT risk management policy documented and reviewed within 12 months",
        selected: true,
      },
      {
        id: "f2",
        control: "DORA Art.6 — ICT Systems Documentation",
        result: "pass",
        detail: "Architecture diagrams current. 47 systems inventoried.",
        selected: true,
      },
      {
        id: "f3",
        control: "DORA Art.9 — Protection & Prevention",
        result: "fail",
        detail: "2 S3 buckets missing SSE-KMS encryption (staging-logs-2024, temp-migration-data)",
        selected: true,
      },
      {
        id: "f4",
        control: "DORA Art.11 — ICT Response & Recovery",
        result: "warning",
        detail: "DR playbook last tested 8 months ago — recommend re-test within 90 days",
        selected: true,
      },
      {
        id: "f5",
        control: "DORA Art.15 — ICT Third-Party Risk",
        result: "warning",
        detail: "Vendor risk re-assessment overdue for 2 ICT providers (PayStack, CloudFlare)",
        selected: true,
      },
      {
        id: "f6",
        control: "DORA Art.28 — Register of ICT Providers",
        result: "pass",
        detail: "14 providers registered with classification and risk tier",
        selected: true,
      },
    ],
  },
  {
    id: "sbx-002",
    name: "GDPR Art.30 Records of Processing — Scan Preview",
    type: "scan-preview",
    status: "completed",
    framework: "GDPR",
    itemsTotal: 18,
    itemsPassed: 17,
    itemsFailed: 0,
    itemsWarning: 1,
    completedAt: "2026-03-30T12:30:00Z",
    findings: [
      {
        id: "f7",
        control: "Art.30(1)(a) — Controller Identity",
        result: "pass",
        detail: "Controller details complete in ROPA",
        selected: true,
      },
      {
        id: "f8",
        control: "Art.30(1)(b) — Purposes of Processing",
        result: "pass",
        detail: "12 processing purposes documented with legal bases",
        selected: true,
      },
      {
        id: "f9",
        control: "Art.30(1)(d) — Categories of Recipients",
        result: "warning",
        detail:
          "3 data sharing agreements pending review — recipients documented but agreements expiring",
        selected: true,
      },
      {
        id: "f10",
        control: "Art.30(1)(f) — Retention Periods",
        result: "pass",
        detail: "Retention schedule covers all 12 processing activities",
        selected: true,
      },
    ],
  },
  {
    id: "sbx-003",
    name: "ISO 27001 Annex A — Control Implementation Check",
    type: "control-check",
    status: "completed",
    framework: "ISO 27001",
    itemsTotal: 93,
    itemsPassed: 87,
    itemsFailed: 2,
    itemsWarning: 4,
    completedAt: "2026-03-30T11:00:00Z",
    findings: [
      {
        id: "f11",
        control: "A.5.1 — Information Security Policy",
        result: "pass",
        detail: "Policy v3.2 approved by CISO on 2026-02-15",
        selected: true,
      },
      {
        id: "f12",
        control: "A.8.9 — Configuration Management",
        result: "fail",
        detail:
          "Infrastructure-as-Code drift detected: 3 EC2 instances not matching Terraform state",
        selected: true,
      },
      {
        id: "f13",
        control: "A.8.15 — Logging",
        result: "pass",
        detail: "Centralized logging active — 99.7% coverage across services",
        selected: true,
      },
      {
        id: "f14",
        control: "A.8.25 — Secure Development Lifecycle",
        result: "fail",
        detail: "SAST scanning not configured on 2 of 12 repositories",
        selected: true,
      },
      {
        id: "f15",
        control: "A.5.23 — Cloud Service Security",
        result: "warning",
        detail: "Cloud security baseline last reviewed 7 months ago — annual review due",
        selected: true,
      },
    ],
  },
];

const typeLabels: Record<string, string> = {
  "audit-simulation": "Audit Simulation",
  "scan-preview": "Scan Preview",
  "policy-validation": "Policy Validation",
  "control-check": "Control Check",
};

const resultIcon = (r: "pass" | "fail" | "warning") =>
  r === "pass" ? (
    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
  ) : r === "fail" ? (
    <XCircle className="h-3.5 w-3.5 text-red-600" />
  ) : (
    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
  );

export function VerificationSandboxCard() {
  const [dryRuns, setDryRuns] = useState(INITIAL_DRY_RUNS);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleToggleFinding = (runId: string, findingId: string) => {
    setDryRuns((prev) =>
      prev.map((run) =>
        run.id === runId
          ? {
              ...run,
              findings: run.findings.map((f) =>
                f.id === findingId ? { ...f, selected: !f.selected } : f,
              ),
            }
          : run,
      ),
    );
  };

  const handleBulkApprove = (runId: string) => {
    setDryRuns((prev) =>
      prev.map((run) => (run.id === runId ? { ...run, status: "approved" as const } : run)),
    );
  };

  const handleAnchor = (runId: string) => {
    setDryRuns((prev) =>
      prev.map((run) => (run.id === runId ? { ...run, status: "anchored" as const } : run)),
    );
  };

  const totalFindings = dryRuns.reduce((sum, r) => sum + r.itemsTotal, 0);
  const totalPassed = dryRuns.reduce((sum, r) => sum + r.itemsPassed, 0);

  return (
    <Card data-testid="card-verification-sandbox">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center">
              <FlaskConical className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">Verification Sandbox</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Shadow Compliance — AI dry runs before production posture changes
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400"
              data-testid="badge-sandbox-total"
            >
              {totalPassed}/{totalFindings} controls verified
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="p-3 rounded-lg bg-teal-50/50 dark:bg-teal-900/10 border border-teal-200/50 dark:border-teal-800/30 mb-4">
          <div className="flex items-center gap-2 mb-1">
            <FlaskConical className="h-4 w-4 text-teal-600" />
            <span className="text-xs font-semibold text-teal-800 dark:text-teal-300">
              How Sandbox Works
            </span>
          </div>
          <p className="text-[11px] text-teal-700 dark:text-teal-400">
            AI Agents perform dry runs of audits and scans in an isolated sandbox. Review the "Draft
            Posture", spot-check findings, then Bulk Approve to push verified results to your
            production compliance posture. Approved results are then Bitcoin-anchored for immutable
            proof.
          </p>
        </div>

        {dryRuns.map((run) => {
          const isExpanded = expandedId === run.id;
          const selectedCount = run.findings.filter((f) => f.selected).length;
          const passRate = Math.round((run.itemsPassed / run.itemsTotal) * 100);

          return (
            <div
              key={run.id}
              className="border rounded-lg overflow-hidden"
              data-testid={`sandbox-run-${run.id}`}
            >
              <button
                className="w-full flex items-center justify-between p-3 hover:bg-muted/50 transition-colors text-left"
                onClick={() => setExpandedId(isExpanded ? null : run.id)}
                data-testid={`button-expand-sandbox-${run.id}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-lg font-bold text-foreground">{passRate}%</span>
                    <span className="text-[9px] text-muted-foreground">pass rate</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{run.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        {run.framework}
                      </Badge>
                      <Badge
                        variant="outline"
                        className="text-[10px] px-1.5 py-0 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400"
                      >
                        {typeLabels[run.type]}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        {run.itemsPassed} pass · {run.itemsFailed} fail · {run.itemsWarning} warn
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge
                    className={`text-[10px] ${
                      run.status === "anchored"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
                        : run.status === "approved"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                    }`}
                  >
                    {run.status === "anchored"
                      ? "Anchored ⛓"
                      : run.status === "approved"
                        ? "Approved ✓"
                        : "Draft Posture"}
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
                  className="border-t bg-muted/30 p-4 space-y-3"
                  data-testid={`sandbox-detail-${run.id}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold">
                      Findings ({selectedCount}/{run.findings.length} selected)
                    </span>
                    {run.status === "completed" && (
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1"
                          onClick={() => handleBulkApprove(run.id)}
                          data-testid={`button-bulk-approve-${run.id}`}
                        >
                          <CheckSquare className="h-3 w-3" />
                          Bulk Approve ({selectedCount})
                        </Button>
                      </div>
                    )}
                    {run.status === "approved" && (
                      <Button
                        size="sm"
                        className="h-7 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => handleAnchor(run.id)}
                        data-testid={`button-anchor-${run.id}`}
                      >
                        <Link2 className="h-3 w-3" />
                        Bitcoin Anchor
                      </Button>
                    )}
                    {run.status === "anchored" && (
                      <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 text-[10px]">
                        <ShieldCheck className="h-3 w-3 mr-1" /> Immutably Anchored
                      </Badge>
                    )}
                  </div>

                  {run.findings.map((finding) => (
                    <div
                      key={finding.id}
                      className={`flex items-start gap-3 p-2.5 rounded-md border ${
                        finding.result === "fail"
                          ? "border-red-200/60 dark:border-red-800/30 bg-red-50/30 dark:bg-red-900/5"
                          : finding.result === "warning"
                            ? "border-amber-200/60 dark:border-amber-800/30 bg-amber-50/30 dark:bg-amber-900/5"
                            : "border-border bg-background"
                      }`}
                      data-testid={`finding-${finding.id}`}
                    >
                      {run.status === "completed" && (
                        <button
                          onClick={() => handleToggleFinding(run.id, finding.id)}
                          className="mt-0.5 flex-shrink-0"
                          data-testid={`checkbox-${finding.id}`}
                        >
                          {finding.selected ? (
                            <CheckSquare className="h-4 w-4 text-teal-600" />
                          ) : (
                            <Square className="h-4 w-4 text-muted-foreground" />
                          )}
                        </button>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {resultIcon(finding.result)}
                          <span className="text-xs font-medium">{finding.control}</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 ml-5">
                          {finding.detail}
                        </p>
                      </div>
                    </div>
                  ))}

                  {run.completedAt && (
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground pt-2 border-t">
                      <Clock className="h-3 w-3" />
                      <span>Completed: {new Date(run.completedAt).toLocaleString()}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
