import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Zap,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Server,
  Cloud,
  Clock,
  Shield,
  Play,
  FileText,
  Activity,
  Globe,
} from "lucide-react";

interface ScenarioResult {
  framework: string;
  control: string;
  impact: "breached" | "at-risk" | "compliant";
  detail: string;
}

interface ResilienceScenario {
  id: string;
  scenarioName: string;
  description: string;
  triggerType: "infrastructure" | "vendor" | "cyber" | "regulatory";
  simulatedDuration: string;
  affectedSystems: string[];
  scenarioResults: ScenarioResult[];
  rto: string;
  rpo: string;
  rtoMet: boolean;
  rpoMet: boolean;
  overallRating: "pass" | "partial" | "fail";
  lastRun: string;
  status: "completed" | "running" | "scheduled";
  boardReportReady: boolean;
}

const SCENARIOS: ResilienceScenario[] = [
  {
    id: "scen-001",
    scenarioName: "Primary Cloud Region Failure — AWS eu-west-1 (Ireland)",
    description:
      "Simulates a complete outage of the primary AWS Ireland region for 4 hours. Tests failover to eu-central-1 (Frankfurt), data replication lag, and compliance impact across affected services.",
    triggerType: "infrastructure",
    simulatedDuration: "4 hours",
    affectedSystems: [
      "Customer DB Primary",
      "Evidence Storage",
      "AI Processing Pipeline",
      "Regulatory Feed Ingestion",
    ],
    scenarioResults: [
      {
        framework: "DORA",
        control: "Art. 11 — Response & Recovery",
        impact: "at-risk",
        detail:
          "RTO of 2h is within DORA Art.11 tolerance, but RPO of 15 min data loss exceeds the 5-min target for critical financial data.",
      },
      {
        framework: "DORA",
        control: "Art. 26 — ICT Third-Party Testing",
        impact: "compliant",
        detail:
          "AWS multi-region failover tested and documented. Third-party resilience testing report current.",
      },
      {
        framework: "ISO 27001",
        control: "A.5.29 — ICT Readiness for BC",
        impact: "at-risk",
        detail:
          "Business continuity plan activates correctly, but evidence storage failover adds 45 min to recovery. Below target.",
      },
      {
        framework: "GDPR",
        control: "Art. 32 — Availability & Resilience",
        impact: "compliant",
        detail:
          "Personal data availability restored within acceptable timeframe. Encryption-at-rest maintained during failover.",
      },
      {
        framework: "MiCA",
        control: "Art. 11 — Safekeeping Obligations",
        impact: "breached",
        detail:
          "15-min RPO means potential loss of crypto-asset transaction records. MiCA Art.11 requires continuous record integrity for CASP custody operations.",
      },
    ],
    rto: "2h 14min",
    rpo: "15 min",
    rtoMet: true,
    rpoMet: false,
    overallRating: "partial",
    lastRun: "2026-03-29T08:00:00Z",
    status: "completed",
    boardReportReady: true,
  },
  {
    id: "scen-002",
    scenarioName: "Critical Vendor Compromise — Payment Processor Breach",
    description:
      "Simulates a data breach at a Tier-1 payment processor sub-processor, requiring immediate incident response, data isolation, regulatory notification assessment, and sub-processor failover evaluation.",
    triggerType: "vendor",
    simulatedDuration: "72 hours response window",
    affectedSystems: [
      "Payment Processing",
      "Transaction Monitoring",
      "Customer PII (indirect)",
      "Sub-Processor DPA",
    ],
    scenarioResults: [
      {
        framework: "GDPR",
        control: "Art. 33 — Breach Notification (72h)",
        impact: "compliant",
        detail:
          "Automated breach triage completes in 4h. Notification to SA drafted within 18h. Well within 72h window.",
      },
      {
        framework: "GDPR",
        control: "Art. 28 — Processor Obligations",
        impact: "at-risk",
        detail:
          "DPA with payment processor requires breach notification within 24h. Sub-processor notification chain adds 6h delay — total 30h, cutting it close.",
      },
      {
        framework: "DORA",
        control: "Art. 19 — ICT Incident Reporting",
        impact: "compliant",
        detail:
          "Major ICT incident report auto-generated and ready for competent authority submission within required timeframe.",
      },
      {
        framework: "POPIA",
        control: "§22 — Notification of Breach",
        impact: "compliant",
        detail:
          "POPIA breach notification to Information Regulator initiated. South African data subjects identified and notification drafted.",
      },
      {
        framework: "NDPA",
        control: "§38 — Breach Notification",
        impact: "at-risk",
        detail:
          "NITDA notification requires 72h submission. Nigeria-specific data impact assessment pending — resource bottleneck on local DPO availability.",
      },
    ],
    rto: "4h (triage) / 18h (notification)",
    rpo: "N/A (data breach scenario)",
    rtoMet: true,
    rpoMet: true,
    overallRating: "partial",
    lastRun: "2026-03-25T14:00:00Z",
    status: "completed",
    boardReportReady: true,
  },
  {
    id: "scen-003",
    scenarioName: "Ransomware Attack — Full Environment Encryption",
    description:
      "Simulates a ransomware attack encrypting all production databases and application servers. Tests air-gapped backup recovery, crypto-shredding of compromised keys, and regulatory disclosure obligations.",
    triggerType: "cyber",
    simulatedDuration: "48 hours",
    affectedSystems: [
      "All Production DBs",
      "Application Servers",
      "Internal Admin Tools",
      "Evidence Archive",
    ],
    scenarioResults: [
      {
        framework: "DORA",
        control: "Art. 11 — Response & Recovery",
        impact: "at-risk",
        detail:
          "Air-gapped backup recovery achieves RTO of 8h for critical systems. Non-critical systems restored in 24h. Within DORA tolerance but tight.",
      },
      {
        framework: "DORA",
        control: "Art. 23 — Major ICT Incident Classification",
        impact: "compliant",
        detail:
          "Ransomware correctly classified as Major ICT Incident. Automated reporting to competent authority triggered.",
      },
      {
        framework: "ISO 27001",
        control: "A.5.26 — Response to Incidents",
        impact: "compliant",
        detail:
          "Incident response plan activated correctly. Chain of custody for forensic evidence maintained. Bitcoin-anchored evidence intact (off-chain).",
      },
      {
        framework: "GDPR",
        control: "Art. 33-34 — Breach Notification",
        impact: "compliant",
        detail:
          "Personal data was encrypted at rest. Ransomware encrypted the encrypted data — no actual PII exposure. Notification to SA recommended but not mandatory per Art. 33(1) risk assessment.",
      },
      {
        framework: "MiCA",
        control: "Art. 68 — Record Keeping",
        impact: "breached",
        detail:
          "8h RTO means 8 hours of crypto-asset transaction records are inaccessible. MiCA Art.68 continuous record-keeping obligation technically breached during outage window.",
      },
    ],
    rto: "8h (critical) / 24h (full)",
    rpo: "0 (air-gapped backups current to T-1h)",
    rtoMet: true,
    rpoMet: true,
    overallRating: "partial",
    lastRun: "2026-03-20T06:00:00Z",
    status: "completed",
    boardReportReady: true,
  },
  {
    id: "scen-004",
    scenarioName: "Regulatory Divergence — EU AI Act Emergency Prohibition",
    description:
      "Simulates the European Commission issuing an emergency prohibition on a specific AI technique used in Halogate's automated evidence classification. Tests capability kill-switch response and service degradation handling.",
    triggerType: "regulatory",
    simulatedDuration: "7 days compliance window",
    affectedSystems: [
      "AI Classification Agent",
      "Evidence Auto-Tagging",
      "Policy Synthesis Agent",
      "Algorithmic Impact Registry",
    ],
    scenarioResults: [
      {
        framework: "EU AI Act",
        control: "Art. 6 — Prohibited Practices",
        impact: "breached",
        detail:
          "AI classification technique falls under emergency prohibition. Must be disabled within 7-day compliance window. Kill switch tested — agent disabled in 4 minutes across all tenants.",
      },
      {
        framework: "EU AI Act",
        control: "Art. 12 — Record-Keeping",
        impact: "compliant",
        detail:
          "Provenance metadata for all affected AI decisions exported and archived. Audit trail maintained per Art. 12 requirements.",
      },
      {
        framework: "DORA",
        control: "Art. 9 — ICT Security",
        impact: "at-risk",
        detail:
          "Disabling AI classification agent increases manual processing load by 340%. ICT resource capacity planning needs update.",
      },
      {
        framework: "ISO 27001",
        control: "A.8.23 — Information Deletion",
        impact: "compliant",
        detail:
          "AI model artifacts for prohibited technique scheduled for secure deletion. Crypto-shredding of training data initiated.",
      },
    ],
    rto: "4 min (kill switch) / 7 days (full compliance)",
    rpo: "N/A",
    rtoMet: true,
    rpoMet: true,
    overallRating: "partial",
    lastRun: "2026-03-15T10:00:00Z",
    status: "completed",
    boardReportReady: false,
  },
];

const triggerIcon = (t: ResilienceScenario["triggerType"]) => {
  const m: Record<string, typeof Server> = {
    infrastructure: Cloud,
    vendor: Globe,
    cyber: Shield,
    regulatory: FileText,
  };
  return m[t];
};

const ratingConfig = (r: "pass" | "partial" | "fail") => {
  const m: Record<string, { label: string; cls: string }> = {
    pass: { label: "PASS", cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" },
    partial: { label: "PARTIAL", cls: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
    fail: { label: "FAIL", cls: "bg-red-500/10 text-red-600 border-red-500/30" },
  };
  return m[r];
};

const impactIcon = (i: "breached" | "at-risk" | "compliant") =>
  i === "breached" ? (
    <XCircle className="h-3.5 w-3.5 text-red-500" />
  ) : i === "at-risk" ? (
    <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
  ) : (
    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
  );

export function DORAResilienceHubCard() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [reportGenerated, setReportGenerated] = useState<Set<string>>(new Set());

  const totalBreached = SCENARIOS.reduce(
    (s, sc) => s + sc.scenarioResults.filter((r) => r.impact === "breached").length,
    0,
  );
  const totalAtRisk = SCENARIOS.reduce(
    (s, sc) => s + sc.scenarioResults.filter((r) => r.impact === "at-risk").length,
    0,
  );

  return (
    <Card data-testid="card-dora-resilience-hub">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-orange-500/10">
              <Zap className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <CardTitle className="text-lg">DORA-Grade Operational Resilience Hub</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                Stress-test automation with scenario simulation — turns GRC into a Business
                Continuity engine
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-blue-500/10 text-blue-600 border-blue-500/30 gap-1 text-[10px]"
            >
              <Play className="h-3 w-3" /> {SCENARIOS.length} Scenarios
            </Badge>
            {totalBreached > 0 && (
              <Badge variant="destructive" className="gap-1 text-[10px]">
                <XCircle className="h-3 w-3" /> {totalBreached} Breached
              </Badge>
            )}
            <Badge
              variant="outline"
              className="bg-amber-500/10 text-amber-600 border-amber-500/30 gap-1 text-[10px]"
            >
              <AlertTriangle className="h-3 w-3" /> {totalAtRisk} At-Risk
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="rounded-lg border bg-orange-500/5 p-3 flex items-start gap-2"
          data-testid="banner-dora-resilience"
        >
          <Activity className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              Compliance is no longer just about privacy — it's about uptime under pressure.
            </span>{" "}
            The Scenario Simulator pulls data from Infrastructure Monitor and Vendor Management to
            simulate failures, automatically identifies which compliance frameworks are breached,
            and drafts Board-ready Resilience Reports.
          </p>
        </div>

        <div className="space-y-2">
          {SCENARIOS.map((scenario) => {
            const isExpanded = expanded === scenario.id;
            const TriggerIcon = triggerIcon(scenario.triggerType);
            const rating = ratingConfig(scenario.overallRating);
            const breachedCount = scenario.scenarioResults.filter(
              (r) => r.impact === "breached",
            ).length;
            const isReportReady = scenario.boardReportReady || reportGenerated.has(scenario.id);
            return (
              <div
                key={scenario.id}
                className={`rounded-lg border bg-card ${breachedCount > 0 ? "border-red-500/30" : ""}`}
                data-testid={`scenario-${scenario.id}`}
              >
                <button
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : scenario.id)}
                  data-testid={`button-expand-${scenario.id}`}
                >
                  <TriggerIcon className="h-4 w-4 text-orange-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{scenario.scenarioName}</p>
                    <p className="text-xs text-muted-foreground">
                      Duration: {scenario.simulatedDuration} · {scenario.triggerType}
                    </p>
                  </div>
                  <Badge variant="outline" className={`${rating.cls} text-[10px]`}>
                    {rating.label}
                  </Badge>
                  {isReportReady && (
                    <Badge
                      variant="outline"
                      className="bg-blue-500/10 text-blue-600 border-blue-500/30 text-[10px] gap-1"
                    >
                      <FileText className="h-3 w-3" /> Report Ready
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
                    <p className="text-[11px] text-muted-foreground">{scenario.description}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <div className="rounded-lg border p-2 bg-muted/30 text-center">
                        <p className="text-[10px] text-muted-foreground">RTO (Achieved)</p>
                        <p
                          className={`text-sm font-bold ${scenario.rtoMet ? "text-emerald-600" : "text-red-600"}`}
                        >
                          {scenario.rto}
                        </p>
                        <Badge
                          variant="outline"
                          className={`mt-1 text-[9px] ${scenario.rtoMet ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" : "bg-red-500/10 text-red-600 border-red-500/30"}`}
                        >
                          {scenario.rtoMet ? "MET" : "EXCEEDED"}
                        </Badge>
                      </div>
                      <div className="rounded-lg border p-2 bg-muted/30 text-center">
                        <p className="text-[10px] text-muted-foreground">RPO (Achieved)</p>
                        <p
                          className={`text-sm font-bold ${scenario.rpoMet ? "text-emerald-600" : "text-red-600"}`}
                        >
                          {scenario.rpo}
                        </p>
                        <Badge
                          variant="outline"
                          className={`mt-1 text-[9px] ${scenario.rpoMet ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" : "bg-red-500/10 text-red-600 border-red-500/30"}`}
                        >
                          {scenario.rpoMet ? "MET" : "EXCEEDED"}
                        </Badge>
                      </div>
                      <div className="rounded-lg border p-2 bg-muted/30 text-center">
                        <p className="text-[10px] text-muted-foreground">Systems Affected</p>
                        <p className="text-sm font-bold">{scenario.affectedSystems.length}</p>
                      </div>
                      <div className="rounded-lg border p-2 bg-muted/30 text-center">
                        <p className="text-[10px] text-muted-foreground">Last Run</p>
                        <p className="text-xs font-medium">
                          {new Date(scenario.lastRun).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      <span className="text-[10px] text-muted-foreground font-medium">
                        Affected:
                      </span>
                      {scenario.affectedSystems.map((sys) => (
                        <Badge key={sys} variant="outline" className="text-[9px] bg-muted/50">
                          {sys}
                        </Badge>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                        Framework Impact Assessment
                      </p>
                      {scenario.scenarioResults.map((result, idx) => (
                        <div
                          key={idx}
                          className={`rounded-lg border p-2.5 ${result.impact === "breached" ? "border-red-500/30 bg-red-500/5" : result.impact === "at-risk" ? "border-amber-500/30 bg-amber-500/5" : "bg-card"}`}
                        >
                          <div className="flex items-center gap-2">
                            {impactIcon(result.impact)}
                            <span className="text-xs font-medium">{result.framework}</span>
                            <span className="text-[10px] text-muted-foreground">
                              — {result.control}
                            </span>
                            <Badge
                              variant="outline"
                              className={`ml-auto text-[10px] ${result.impact === "breached" ? "bg-red-500/10 text-red-600 border-red-500/30" : result.impact === "at-risk" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" : "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"}`}
                            >
                              {result.impact}
                            </Badge>
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-1 pl-6">
                            {result.detail}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>Last simulated: {new Date(scenario.lastRun).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1"
                          data-testid={`button-rerun-${scenario.id}`}
                        >
                          <Play className="h-3 w-3" /> Re-Run Simulation
                        </Button>
                        {!isReportReady ? (
                          <Button
                            size="sm"
                            variant="default"
                            className="h-7 text-xs gap-1"
                            onClick={() =>
                              setReportGenerated((prev) => new Set([...prev, scenario.id]))
                            }
                            data-testid={`button-generate-report-${scenario.id}`}
                          >
                            <FileText className="h-3 w-3" /> Generate Board Report
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs gap-1 border-blue-500/30 text-blue-600"
                            data-testid={`button-view-report-${scenario.id}`}
                          >
                            <FileText className="h-3 w-3" /> View Board Report
                          </Button>
                        )}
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
