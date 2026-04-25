import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  TestTubes,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  Clock,
  Layers,
  GitBranch,
  Zap,
  Shield,
} from "lucide-react";

interface RegressionTest {
  id: string;
  testName: string;
  capability: string;
  trigger: string;
  frameworks: {
    name: string;
    status: "pass" | "fail" | "warning";
    controls_tested: number;
    controls_passed: number;
    detail: string;
  }[];
  lastRun: string;
  duration_ms: number;
  overallStatus: "all-pass" | "regression-detected" | "warning";
}

const REGRESSION_TESTS: RegressionTest[] = [
  {
    id: "rt-001",
    testName: "DSAR Response Schema Update",
    capability: "DSAR Management",
    trigger:
      "Code change in `dsar-automation-agent` response template — added new field `automated_decision_disclosure`",
    frameworks: [
      {
        name: "GDPR",
        status: "pass",
        controls_tested: 12,
        controls_passed: 12,
        detail:
          "Art. 15 right of access fields validated. New `automated_decision_disclosure` field satisfies Art. 22 requirements.",
      },
      {
        name: "POPIA",
        status: "pass",
        controls_tested: 8,
        controls_passed: 8,
        detail:
          "§23 access request fields compatible. POPIA does not require automated decision disclosure — field is additive, no conflict.",
      },
      {
        name: "NDPA",
        status: "pass",
        controls_tested: 6,
        controls_passed: 6,
        detail:
          "§34 data access provisions satisfied. New field is framework-neutral and does not conflict with NDPA structure.",
      },
      {
        name: "Kenya DPA",
        status: "pass",
        controls_tested: 5,
        controls_passed: 5,
        detail: "§31 access request obligations met. No regression from new field addition.",
      },
      {
        name: "MiCA",
        status: "pass",
        controls_tested: 3,
        controls_passed: 3,
        detail:
          "N/A for DSAR — no direct overlap. Crypto-asset holder data access tested for completeness.",
      },
      {
        name: "DORA",
        status: "pass",
        controls_tested: 4,
        controls_passed: 4,
        detail: "ICT incident reporting fields unaffected by DSAR schema change.",
      },
      {
        name: "EU AI Act",
        status: "pass",
        controls_tested: 7,
        controls_passed: 7,
        detail: "Art. 13 transparency requirements satisfied by new automated decision disclosure.",
      },
      {
        name: "ISO 27001",
        status: "pass",
        controls_tested: 5,
        controls_passed: 5,
        detail: "A.8.11 data masking controls unaffected. A.5.34 privacy logging intact.",
      },
    ],
    lastRun: "2026-03-30T14:50:00Z",
    duration_ms: 1240,
    overallStatus: "all-pass",
  },
  {
    id: "rt-002",
    testName: "Encryption Policy Template Revision",
    capability: "Policy Management",
    trigger:
      "Policy Synthesizer updated encryption-at-rest template to include FIPS 140-3 reference (previously 140-2)",
    frameworks: [
      {
        name: "GDPR",
        status: "pass",
        controls_tested: 8,
        controls_passed: 8,
        detail: "Art. 32 technical measures — FIPS 140-3 is a superset of 140-2, no regression.",
      },
      {
        name: "POPIA",
        status: "pass",
        controls_tested: 5,
        controls_passed: 5,
        detail: "§19 security safeguards satisfied by FIPS 140-3 reference.",
      },
      {
        name: "NDPA",
        status: "pass",
        controls_tested: 4,
        controls_passed: 4,
        detail: "§28 data protection measures unaffected.",
      },
      {
        name: "Kenya DPA",
        status: "pass",
        controls_tested: 3,
        controls_passed: 3,
        detail: "§41 security measures satisfied.",
      },
      {
        name: "MiCA",
        status: "warning",
        controls_tested: 6,
        controls_passed: 5,
        detail:
          "Art. 11 safekeeping — FIPS 140-3 not yet explicitly referenced in MiCA technical standards. EBA guidelines still reference FIPS 140-2. Policy should reference both until MiCA RTS is updated.",
      },
      {
        name: "DORA",
        status: "pass",
        controls_tested: 7,
        controls_passed: 7,
        detail: "Art. 9 ICT security — FIPS 140-3 satisfies DORA encryption requirements.",
      },
      {
        name: "EU AI Act",
        status: "pass",
        controls_tested: 2,
        controls_passed: 2,
        detail:
          "Art. 15 accuracy/robustness — encryption standard change has no AI-specific impact.",
      },
      {
        name: "ISO 27001",
        status: "pass",
        controls_tested: 9,
        controls_passed: 9,
        detail:
          "A.8.24 cryptographic controls — FIPS 140-3 is the successor standard, fully compliant.",
      },
    ],
    lastRun: "2026-03-30T13:20:00Z",
    duration_ms: 980,
    overallStatus: "warning",
  },
  {
    id: "rt-003",
    testName: "Vendor Risk Assessment Scoring Update",
    capability: "Vendor Management",
    trigger:
      "Vendor Risk Agent scoring algorithm updated — added SOC 2 expiry countdown weighting factor",
    frameworks: [
      {
        name: "GDPR",
        status: "pass",
        controls_tested: 6,
        controls_passed: 6,
        detail: "Art. 28 processor due diligence — new weighting improves assessment granularity.",
      },
      {
        name: "POPIA",
        status: "pass",
        controls_tested: 4,
        controls_passed: 4,
        detail: "§20-21 operator obligations — scoring change is additive.",
      },
      {
        name: "NDPA",
        status: "pass",
        controls_tested: 3,
        controls_passed: 3,
        detail: "§30 data processor requirements satisfied.",
      },
      {
        name: "Kenya DPA",
        status: "pass",
        controls_tested: 3,
        controls_passed: 3,
        detail: "§42 processor obligations met.",
      },
      {
        name: "MiCA",
        status: "pass",
        controls_tested: 4,
        controls_passed: 4,
        detail:
          "Art. 30 outsourcing requirements — SOC 2 weighting improves ICT third-party assessment.",
      },
      {
        name: "DORA",
        status: "fail",
        controls_tested: 8,
        controls_passed: 7,
        detail:
          "Art. 28(1)(a) ICT third-party risk — new scoring algorithm does not account for DORA's 'critical ICT provider' tiering. Critical providers require separate assessment criteria per Art. 31. Regression: vendor with SOC 2 expiring in 30 days was scored 'Medium' risk instead of 'Critical' because it is a critical ICT provider.",
      },
      {
        name: "EU AI Act",
        status: "pass",
        controls_tested: 3,
        controls_passed: 3,
        detail: "Art. 10 data governance — vendor assessment methodology unaffected.",
      },
      {
        name: "ISO 27001",
        status: "pass",
        controls_tested: 6,
        controls_passed: 6,
        detail: "A.5.19-5.22 supplier relationship controls satisfied.",
      },
    ],
    lastRun: "2026-03-30T11:45:00Z",
    duration_ms: 1560,
    overallStatus: "regression-detected",
  },
  {
    id: "rt-004",
    testName: "Evidence Collection Agent Path Update",
    capability: "Evidence Management",
    trigger:
      "Evidence Sourcing Agent updated collection paths to include Kubernetes pod security policies alongside AWS Config",
    frameworks: [
      {
        name: "GDPR",
        status: "pass",
        controls_tested: 5,
        controls_passed: 5,
        detail: "Art. 32 technical measures — K8s pod security evidence is additive.",
      },
      {
        name: "POPIA",
        status: "pass",
        controls_tested: 3,
        controls_passed: 3,
        detail: "No regression — collection path expansion is backward compatible.",
      },
      {
        name: "NDPA",
        status: "pass",
        controls_tested: 3,
        controls_passed: 3,
        detail: "Data protection measures unaffected by evidence path changes.",
      },
      {
        name: "Kenya DPA",
        status: "pass",
        controls_tested: 2,
        controls_passed: 2,
        detail: "Security measures evidence remains intact.",
      },
      {
        name: "MiCA",
        status: "pass",
        controls_tested: 4,
        controls_passed: 4,
        detail: "ICT safekeeping evidence enhanced with container security.",
      },
      {
        name: "DORA",
        status: "pass",
        controls_tested: 6,
        controls_passed: 6,
        detail: "Art. 9-11 ICT security — K8s evidence strengthens resilience posture.",
      },
      {
        name: "EU AI Act",
        status: "pass",
        controls_tested: 3,
        controls_passed: 3,
        detail: "Art. 15 robustness — infrastructure evidence expanded.",
      },
      {
        name: "ISO 27001",
        status: "pass",
        controls_tested: 8,
        controls_passed: 8,
        detail:
          "A.8.9 configuration management and A.8.25 secure development — new K8s evidence improves coverage.",
      },
    ],
    lastRun: "2026-03-30T10:00:00Z",
    duration_ms: 870,
    overallStatus: "all-pass",
  },
];

const statusIcon = (s: "pass" | "fail" | "warning") =>
  s === "pass" ? (
    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
  ) : s === "fail" ? (
    <XCircle className="h-3.5 w-3.5 text-red-500" />
  ) : (
    <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
  );

const overallBadge = (s: "all-pass" | "regression-detected" | "warning") => {
  const m: Record<string, { label: string; cls: string }> = {
    "all-pass": {
      label: "All Pass",
      cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
    },
    "regression-detected": {
      label: "Regression Detected",
      cls: "bg-red-500/10 text-red-600 border-red-500/30",
    },
    warning: { label: "Warning", cls: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
  };
  const c = m[s];
  return (
    <Badge variant="outline" className={`${c.cls} text-[10px]`}>
      {c.label}
    </Badge>
  );
};

export function RegulatoryRegressionTestingCard() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [rerunning, setRerunning] = useState<Set<string>>(new Set());

  const totalTests = REGRESSION_TESTS.length;
  const allPassed = REGRESSION_TESTS.filter((t) => t.overallStatus === "all-pass").length;
  const regressions = REGRESSION_TESTS.filter(
    (t) => t.overallStatus === "regression-detected",
  ).length;
  const warnings = REGRESSION_TESTS.filter((t) => t.overallStatus === "warning").length;
  const totalControls = REGRESSION_TESTS.reduce(
    (sum, t) => sum + t.frameworks.reduce((s, f) => s + f.controls_tested, 0),
    0,
  );
  const passedControls = REGRESSION_TESTS.reduce(
    (sum, t) => sum + t.frameworks.reduce((s, f) => s + f.controls_passed, 0),
    0,
  );
  const controlPassRate = Math.round((passedControls / totalControls) * 100);

  const handleRerun = (id: string) => {
    setRerunning((prev) => new Set([...prev, id]));
    setTimeout(
      () =>
        setRerunning((prev) => {
          const n = new Set(prev);
          n.delete(id);
          return n;
        }),
      2000,
    );
  };

  return (
    <Card data-testid="card-regression-testing">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-orange-500/10">
              <TestTubes className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Regulatory Regression Testing</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                Cross-framework validation — every code change is tested against all 8 regulatory
                frameworks
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs"
            data-testid="button-run-all-tests"
          >
            <Play className="h-3.5 w-3.5" /> Run All Tests
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-total-suites"
          >
            <Layers className="h-5 w-5 text-blue-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Test Suites</p>
            <p className="text-lg font-bold">{totalTests}</p>
          </div>
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-controls-tested"
          >
            <Shield className="h-5 w-5 text-violet-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Controls Tested</p>
            <p className="text-lg font-bold">{totalControls}</p>
          </div>
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-control-pass-rate"
          >
            <CheckCircle2 className="h-5 w-5 text-emerald-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Control Pass Rate</p>
            <p className="text-lg font-bold">{controlPassRate}%</p>
            <Progress value={controlPassRate} className="mt-1 h-1.5" />
          </div>
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-regressions"
          >
            <XCircle
              className={`h-5 w-5 mx-auto mb-1 ${regressions > 0 ? "text-red-500" : "text-emerald-500"}`}
            />
            <p className="text-xs text-muted-foreground">Regressions</p>
            <p
              className={`text-lg font-bold ${regressions > 0 ? "text-red-600" : "text-emerald-600"}`}
            >
              {regressions}
            </p>
          </div>
        </div>

        <div
          className="rounded-lg border bg-orange-500/5 p-3 flex items-start gap-2"
          data-testid="banner-regression"
        >
          <GitBranch className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              Cross-Framework Regression Prevention:
            </span>{" "}
            When any of the 65 capabilities is updated, the regression suite automatically validates
            the change against all 8 frameworks (GDPR, POPIA, NDPA, Kenya DPA, MiCA, DORA, EU AI
            Act, ISO 27001). A failure in any framework blocks the change from reaching production.
          </p>
        </div>

        <div className="space-y-2">
          {REGRESSION_TESTS.map((test) => {
            const isExpanded = expanded === test.id;
            const isRerunning = rerunning.has(test.id);
            const frameworkPassCount = test.frameworks.filter((f) => f.status === "pass").length;
            return (
              <div
                key={test.id}
                className="rounded-lg border bg-card"
                data-testid={`regression-test-${test.id}`}
              >
                <button
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : test.id)}
                  data-testid={`button-expand-${test.id}`}
                >
                  {test.overallStatus === "all-pass" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : test.overallStatus === "regression-detected" ? (
                    <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{test.testName}</p>
                    <p className="text-xs text-muted-foreground">
                      {test.capability} · {frameworkPassCount}/8 frameworks pass
                    </p>
                  </div>
                  {overallBadge(test.overallStatus)}
                  <span className="text-[10px] text-muted-foreground shrink-0">
                    {test.duration_ms}ms
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t p-3 space-y-3 bg-muted/10">
                    <div
                      className="rounded-lg border bg-muted/30 p-2"
                      data-testid={`trigger-${test.id}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <Zap className="h-3 w-3 text-amber-500" />
                        <span className="text-[10px] font-semibold">Trigger</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">{test.trigger}</p>
                    </div>

                    <div className="space-y-1.5">
                      {test.frameworks.map((fw) => (
                        <div
                          key={fw.name}
                          className={`rounded-lg border p-2.5 ${fw.status === "fail" ? "border-red-500/30 bg-red-500/5" : fw.status === "warning" ? "border-amber-500/30 bg-amber-500/5" : "bg-card"}`}
                          data-testid={`fw-result-${test.id}-${fw.name.toLowerCase().replace(/\s+/g, "-")}`}
                        >
                          <div className="flex items-center gap-2">
                            {statusIcon(fw.status)}
                            <span className="text-xs font-medium">{fw.name}</span>
                            <span className="text-[10px] text-muted-foreground ml-auto">
                              {fw.controls_passed}/{fw.controls_tested} controls
                            </span>
                            <Progress
                              value={(fw.controls_passed / fw.controls_tested) * 100}
                              className="w-16 h-1.5"
                            />
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-1 pl-6">{fw.detail}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>Last run: {new Date(test.lastRun).toLocaleString()}</span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        onClick={() => handleRerun(test.id)}
                        disabled={isRerunning}
                        data-testid={`button-rerun-${test.id}`}
                      >
                        <RotateCcw className={`h-3 w-3 ${isRerunning ? "animate-spin" : ""}`} />
                        {isRerunning ? "Running..." : "Re-Run"}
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
