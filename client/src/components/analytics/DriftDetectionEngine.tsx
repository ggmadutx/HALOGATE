import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Radar,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Clock,
  Shield,
  RefreshCw,
  Eye,
  Layers,
  GitCompare,
} from "lucide-react";

interface DriftAlert {
  id: string;
  changeDescription: string;
  changedCapability: string;
  changedPillar: string;
  impactedFrameworks: {
    name: string;
    control: string;
    status: "invalidated" | "weakened" | "unaffected";
    detail: string;
  }[];
  severity: "critical" | "high" | "medium";
  detectedAt: string;
  liveState: string;
  targetState: string;
  recommendedAction: string;
  status: "open" | "reviewing" | "resolved";
}

const DRIFT_ALERTS: DriftAlert[] = [
  {
    id: "drift-001",
    changeDescription: "User Permissions role 'Analyst' granted write access to PII data stores",
    changedCapability: "Access Control Management",
    changedPillar: "Identity & Privacy",
    impactedFrameworks: [
      {
        name: "ISO 27001",
        control: "A.9.2 — User Access Management",
        status: "invalidated",
        detail:
          "Least-privilege principle violated. Analyst role should not have write access to PII stores per the approved access matrix.",
      },
      {
        name: "GDPR",
        control: "Art. 32 — Security of Processing",
        status: "weakened",
        detail:
          "Expanding write access increases risk surface for unauthorized data modification. Data integrity controls weakened.",
      },
      {
        name: "DORA",
        control: "Art. 9 — ICT Security",
        status: "weakened",
        detail:
          "Change expands attack surface for ICT-related incidents. Least-privilege enforcement is a DORA Art.9(4)(b) requirement.",
      },
      {
        name: "POPIA",
        control: "§19 — Security Safeguards",
        status: "unaffected",
        detail:
          "POPIA §19 does not prescribe specific access control granularity. However, best-practice alignment recommended.",
      },
    ],
    severity: "critical",
    detectedAt: "2026-03-30T15:12:00Z",
    liveState: "Analyst role: READ + WRITE on `pii_data_stores`",
    targetState: "Analyst role: READ-ONLY on `pii_data_stores` (per approved access matrix v3.2)",
    recommendedAction:
      "Revert Analyst role to READ-ONLY on PII stores. Re-verify ISO A.9.2 control and update access matrix.",
    status: "open",
  },
  {
    id: "drift-002",
    changeDescription: "Encryption key rotation schedule changed from 90 days to 180 days",
    changedCapability: "Cryptographic Key Management",
    changedPillar: "Risk & Security",
    impactedFrameworks: [
      {
        name: "ISO 27001",
        control: "A.8.24 — Use of Cryptography",
        status: "invalidated",
        detail:
          "Key rotation policy document specifies 90-day rotation. Live configuration now set to 180 days, creating evidence-to-reality mismatch.",
      },
      {
        name: "MiCA",
        control: "Art. 11 — Safekeeping",
        status: "weakened",
        detail:
          "EBA RTS recommends rotation periods no longer than 90 days for crypto-asset custodial keys. 180 days exceeds recommendation.",
      },
      {
        name: "DORA",
        control: "Art. 9 — ICT Security",
        status: "weakened",
        detail:
          "Extended key rotation interval increases exposure window. DORA requires proportionate cryptographic controls.",
      },
      {
        name: "GDPR",
        control: "Art. 32(1)(a) — Encryption",
        status: "unaffected",
        detail:
          "GDPR does not prescribe specific rotation intervals. However, alignment with ISO 27001 policy is recommended.",
      },
    ],
    severity: "high",
    detectedAt: "2026-03-30T14:28:00Z",
    liveState: "Key rotation interval: 180 days (KMS config updated 2026-03-30)",
    targetState: "Key rotation interval: 90 days (per Cryptographic Policy v2.1, ISO A.8.24)",
    recommendedAction:
      "Revert KMS configuration to 90-day rotation. If 180-day interval is intentional, update Cryptographic Policy v2.1 and re-certify ISO A.8.24.",
    status: "reviewing",
  },
  {
    id: "drift-003",
    changeDescription: "Data retention period for transaction logs reduced from 7 years to 3 years",
    changedCapability: "Data Lifecycle Management",
    changedPillar: "Governance & Policy",
    impactedFrameworks: [
      {
        name: "MiCA",
        control: "Art. 68 — Record-Keeping",
        status: "invalidated",
        detail:
          "MiCA Art.68 requires CASPs to retain records for at least 5 years. 3-year retention violates this mandatory minimum.",
      },
      {
        name: "DORA",
        control: "Art. 19 — Reporting",
        status: "invalidated",
        detail:
          "DORA requires ICT incident records be retained for minimum 5 years. Transaction logs may contain incident evidence.",
      },
      {
        name: "GDPR",
        control: "Art. 5(1)(e) — Storage Limitation",
        status: "unaffected",
        detail:
          "GDPR favors minimization — reducing retention is directionally compliant. However, legal basis for 7-year retention (if contractual) must be reviewed.",
      },
      {
        name: "ISO 27001",
        control: "A.5.33 — Protection of Records",
        status: "weakened",
        detail:
          "Record retention should align with regulatory and contractual obligations. Reducing below statutory minimums creates compliance gap.",
      },
    ],
    severity: "critical",
    detectedAt: "2026-03-30T13:05:00Z",
    liveState: "Transaction log retention: 3 years (storage policy updated 2026-03-30)",
    targetState: "Transaction log retention: 7 years (per MiCA Art.68 ≥5y, contractual basis ≥7y)",
    recommendedAction:
      "Immediately revert transaction log retention to 7 years. MiCA Art.68 and DORA Art.19 mandate minimum 5-year retention for CASP records.",
    status: "open",
  },
  {
    id: "drift-004",
    changeDescription:
      "Sub-processor notification email template updated — removed 30-day advance notice clause",
    changedCapability: "Vendor Management",
    changedPillar: "Governance & Policy",
    impactedFrameworks: [
      {
        name: "GDPR",
        control: "Art. 28(2) — Sub-Processor Authorization",
        status: "invalidated",
        detail:
          "GDPR Art.28(2) requires prior notification of sub-processor changes. Removing the 30-day clause eliminates the notification mechanism.",
      },
      {
        name: "POPIA",
        control: "§20 — Processing by Operator",
        status: "weakened",
        detail:
          "POPIA requires knowledge and consent for sub-processing. Without advance notice, consent mechanism is degraded.",
      },
      {
        name: "NDPA",
        control: "§30 — Sub-Processing",
        status: "weakened",
        detail:
          "NDPA requires data controllers to authorize sub-processing. Notification is a prerequisite for authorization.",
      },
      {
        name: "Kenya DPA",
        control: "§42 — Processor Obligations",
        status: "unaffected",
        detail:
          "Kenya DPA §42 requires processor compliance but does not mandate specific notification timelines for sub-processor changes.",
      },
    ],
    severity: "high",
    detectedAt: "2026-03-30T11:42:00Z",
    liveState: "Sub-processor notification template: no advance notice clause",
    targetState: "Sub-processor notification template: 30-day advance notice per GDPR Art.28(2)",
    recommendedAction:
      "Restore 30-day advance notice clause to sub-processor notification template. Review all active DPAs for compliance.",
    status: "resolved",
  },
  {
    id: "drift-005",
    changeDescription:
      "MFA enforcement disabled for API service accounts during maintenance window — not re-enabled",
    changedCapability: "Authentication & Identity",
    changedPillar: "Identity & Privacy",
    impactedFrameworks: [
      {
        name: "ISO 27001",
        control: "A.8.5 — Secure Authentication",
        status: "invalidated",
        detail:
          "MFA is mandatory for all accounts per the Authentication Policy. Service accounts are not exempt.",
      },
      {
        name: "DORA",
        control: "Art. 9(4) — Access Control",
        status: "invalidated",
        detail:
          "DORA Art.9(4) requires strong authentication for ICT systems. Disabled MFA on API accounts creates an unprotected entry point.",
      },
      {
        name: "GDPR",
        control: "Art. 32 — Security of Processing",
        status: "weakened",
        detail:
          "Disabled MFA weakens technical security measures. If a service account is compromised, PII exposure risk increases.",
      },
      {
        name: "EU AI Act",
        control: "Art. 15 — Accuracy & Robustness",
        status: "weakened",
        detail:
          "Service accounts may interact with AI systems. Weakened authentication could allow unauthorized AI model access.",
      },
    ],
    severity: "critical",
    detectedAt: "2026-03-30T10:18:00Z",
    liveState: "API service accounts: MFA DISABLED (maintenance change 2026-03-28, not reverted)",
    targetState: "API service accounts: MFA ENABLED (per Authentication Policy v4.0)",
    recommendedAction:
      "Immediately re-enable MFA on all API service accounts. Audit access logs for the 48-hour MFA-disabled window.",
    status: "open",
  },
];

const severityColor = (s: "critical" | "high" | "medium") => {
  const m: Record<string, string> = {
    critical: "bg-red-500/10 text-red-600 border-red-500/30",
    high: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    medium: "bg-blue-500/10 text-blue-600 border-blue-500/30",
  };
  return m[s];
};

const statusBadge = (s: "open" | "reviewing" | "resolved") => {
  const m: Record<string, { label: string; cls: string }> = {
    open: { label: "Open", cls: "bg-red-500/10 text-red-600 border-red-500/30" },
    reviewing: { label: "Under Review", cls: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
    resolved: {
      label: "Resolved",
      cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
    },
  };
  const c = m[s];
  return (
    <Badge variant="outline" className={`${c.cls} text-[10px]`}>
      {c.label}
    </Badge>
  );
};

const fwStatusIcon = (s: "invalidated" | "weakened" | "unaffected") =>
  s === "invalidated" ? (
    <XCircle className="h-3.5 w-3.5 text-red-500" />
  ) : s === "weakened" ? (
    <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
  ) : (
    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
  );

export function DriftDetectionEngineCard() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [resolvedItems, setResolvedItems] = useState<Set<string>>(new Set());

  const openAlerts = DRIFT_ALERTS.filter(
    (a) => a.status === "open" && !resolvedItems.has(a.id),
  ).length;
  const criticalCount = DRIFT_ALERTS.filter(
    (a) => a.severity === "critical" && a.status !== "resolved" && !resolvedItems.has(a.id),
  ).length;
  const totalInvalidated = DRIFT_ALERTS.filter(
    (a) => a.status !== "resolved" && !resolvedItems.has(a.id),
  ).reduce(
    (sum, a) => sum + a.impactedFrameworks.filter((f) => f.status === "invalidated").length,
    0,
  );

  return (
    <Card data-testid="card-drift-detection">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-red-500/10">
              <Radar className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Drift Detection Engine</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                Cross-Pillar Sentinel — compares live state against target state across 65
                capabilities and 8 frameworks
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {criticalCount > 0 && (
              <Badge variant="destructive" className="gap-1 text-[10px]">
                <XCircle className="h-3 w-3" /> {criticalCount} Critical
              </Badge>
            )}
            <Badge
              variant="outline"
              className="bg-red-500/10 text-red-600 border-red-500/30 gap-1 text-[10px]"
            >
              {openAlerts} Open Alerts
            </Badge>
            <Badge
              variant="outline"
              className="bg-amber-500/10 text-amber-600 border-amber-500/30 gap-1 text-[10px]"
            >
              {totalInvalidated} Controls Invalidated
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-capabilities-monitored"
          >
            <Layers className="h-5 w-5 text-blue-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Capabilities Monitored</p>
            <p className="text-lg font-bold">65</p>
          </div>
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-frameworks-tracked"
          >
            <Shield className="h-5 w-5 text-violet-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Frameworks Tracked</p>
            <p className="text-lg font-bold">8</p>
          </div>
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-drift-alerts"
          >
            <AlertTriangle
              className={`h-5 w-5 mx-auto mb-1 ${openAlerts > 0 ? "text-red-500" : "text-emerald-500"}`}
            />
            <p className="text-xs text-muted-foreground">Active Drift Alerts</p>
            <p
              className={`text-lg font-bold ${openAlerts > 0 ? "text-red-600" : "text-emerald-600"}`}
            >
              {openAlerts}
            </p>
          </div>
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-compliance-alignment"
          >
            <GitCompare className="h-5 w-5 text-emerald-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Live ↔ Target Alignment</p>
            <p className="text-lg font-bold">
              {Math.round(((DRIFT_ALERTS.length - openAlerts) / DRIFT_ALERTS.length) * 100)}%
            </p>
            <Progress
              value={((DRIFT_ALERTS.length - openAlerts) / DRIFT_ALERTS.length) * 100}
              className="mt-1 h-1.5"
            />
          </div>
        </div>

        <div
          className="rounded-lg border bg-red-500/5 p-3 flex items-start gap-2"
          data-testid="banner-drift-detection"
        >
          <Radar className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              Configuration Drift is a silent killer.
            </span>{" "}
            The Cross-Pillar Sentinel runs continuously, comparing the live state of all 65
            capabilities against the target state of 8 regulatory frameworks. When a change creates
            a gap, an Impact Alert is surfaced immediately — keeping you in Strategic Oversight
            rather than Periodic Checking.
          </p>
        </div>

        <div className="space-y-2">
          {DRIFT_ALERTS.map((alert) => {
            const isExpanded = expanded === alert.id;
            const isResolved = resolvedItems.has(alert.id) || alert.status === "resolved";
            const invalidatedCount = alert.impactedFrameworks.filter(
              (f) => f.status === "invalidated",
            ).length;
            return (
              <div
                key={alert.id}
                className={`rounded-lg border bg-card ${alert.severity === "critical" && !isResolved ? "border-red-500/40" : ""}`}
                data-testid={`drift-alert-${alert.id}`}
              >
                <button
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : alert.id)}
                  data-testid={`button-expand-${alert.id}`}
                >
                  {alert.severity === "critical" && !isResolved ? (
                    <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                  ) : alert.severity === "high" && !isResolved ? (
                    <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{alert.changeDescription}</p>
                    <p className="text-xs text-muted-foreground">
                      {alert.changedCapability} · {alert.changedPillar}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`${severityColor(alert.severity)} text-[10px]`}
                  >
                    {alert.severity}
                  </Badge>
                  {isResolved ? (
                    <Badge
                      variant="outline"
                      className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]"
                    >
                      Resolved
                    </Badge>
                  ) : (
                    statusBadge(alert.status)
                  )}
                  {invalidatedCount > 0 && !isResolved && (
                    <Badge
                      variant="outline"
                      className="bg-red-500/10 text-red-600 border-red-500/30 text-[10px] gap-1"
                    >
                      {invalidatedCount} invalidated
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
                        className="rounded-lg border-l-4 border-l-red-500 bg-red-500/5 p-3"
                        data-testid={`live-state-${alert.id}`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Eye className="h-4 w-4 text-red-500" />
                          <span className="text-xs font-semibold text-red-600">
                            Live State (Current)
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground font-mono">
                          {alert.liveState}
                        </p>
                      </div>
                      <div
                        className="rounded-lg border-l-4 border-l-emerald-500 bg-emerald-500/5 p-3"
                        data-testid={`target-state-${alert.id}`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Shield className="h-4 w-4 text-emerald-500" />
                          <span className="text-xs font-semibold text-emerald-600">
                            Target State (Required)
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground font-mono">
                          {alert.targetState}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                        Impacted Frameworks
                      </p>
                      {alert.impactedFrameworks.map((fw) => (
                        <div
                          key={fw.name}
                          className={`rounded-lg border p-2.5 ${fw.status === "invalidated" ? "border-red-500/30 bg-red-500/5" : fw.status === "weakened" ? "border-amber-500/30 bg-amber-500/5" : "bg-card"}`}
                        >
                          <div className="flex items-center gap-2">
                            {fwStatusIcon(fw.status)}
                            <span className="text-xs font-medium">{fw.name}</span>
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">{fw.control}</span>
                            <Badge
                              variant="outline"
                              className={`ml-auto text-[10px] ${fw.status === "invalidated" ? "bg-red-500/10 text-red-600 border-red-500/30" : fw.status === "weakened" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" : "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"}`}
                            >
                              {fw.status}
                            </Badge>
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-1 pl-6">{fw.detail}</p>
                        </div>
                      ))}
                    </div>

                    <div
                      className="rounded-lg border bg-blue-500/5 p-2.5"
                      data-testid={`recommendation-${alert.id}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <RefreshCw className="h-3 w-3 text-blue-500" />
                        <span className="text-[10px] font-semibold text-blue-600">
                          Recommended Action
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">{alert.recommendedAction}</p>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>Detected: {new Date(alert.detectedAt).toLocaleString()}</span>
                      </div>
                      {!isResolved && (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs gap-1"
                            onClick={() => setResolvedItems((prev) => new Set([...prev, alert.id]))}
                            data-testid={`button-review-${alert.id}`}
                          >
                            <Eye className="h-3 w-3" /> Review & Re-Verify
                          </Button>
                          <Button
                            size="sm"
                            variant="default"
                            className="h-7 text-xs gap-1"
                            onClick={() => setResolvedItems((prev) => new Set([...prev, alert.id]))}
                            data-testid={`button-revert-${alert.id}`}
                          >
                            <RefreshCw className="h-3 w-3" /> Revert to Target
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
