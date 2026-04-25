import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Brain,
  Bot,
  Shield,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  Eye,
  Scale,
  FileText,
  Activity,
} from "lucide-react";

interface AIAgent {
  id: string;
  name: string;
  purpose: string;
  riskClassification: "minimal" | "limited" | "high";
  trustScore: number;
  totalDecisions: number;
  biasScore: number;
  transparencyScore: number;
  securityScore: number;
  monitoringStatus: "active" | "review-needed" | "paused";
  lastAssessment: string;
  dataAccess: string[];
  frameworks: string[];
  findings: { category: string; detail: string; severity: "info" | "low" | "medium" | "high" }[];
}

const AI_AGENTS: AIAgent[] = [
  {
    id: "aia-001",
    name: "Data Discovery Agent",
    purpose: "Automated PII scanning and data classification across connected data stores",
    riskClassification: "limited",
    trustScore: 94,
    totalDecisions: 1247,
    biasScore: 97,
    transparencyScore: 92,
    securityScore: 96,
    monitoringStatus: "active",
    lastAssessment: "2026-03-28T10:00:00Z",
    dataAccess: ["PostgreSQL databases", "S3 object storage", "API response logs"],
    frameworks: ["EU AI Act Art.52", "ISO 42001 §6.1", "GDPR Art.22"],
    findings: [
      {
        category: "Transparency",
        detail: "All classification decisions include reasoning trace and confidence score",
        severity: "info",
      },
      {
        category: "Data Access",
        detail: "Agent accesses production database in read-only mode — no write permissions",
        severity: "info",
      },
      {
        category: "Bias Testing",
        detail:
          "Tested against 500 synthetic records — 0 false negative PII classifications detected",
        severity: "info",
      },
    ],
  },
  {
    id: "aia-002",
    name: "Policy Synthesis Agent",
    purpose:
      "Generates and updates compliance policies based on data inventory and regulatory requirements",
    riskClassification: "limited",
    trustScore: 89,
    totalDecisions: 342,
    biasScore: 91,
    transparencyScore: 94,
    securityScore: 88,
    monitoringStatus: "active",
    lastAssessment: "2026-03-27T14:00:00Z",
    dataAccess: ["Data inventory API", "Regulatory knowledge base", "Policy template library"],
    frameworks: ["EU AI Act Art.52", "ISO 42001 §8.4", "DORA Art.12"],
    findings: [
      {
        category: "Hallucination Check",
        detail:
          "Cross-model verification catches 2.1% of outputs for regulatory citation inaccuracies",
        severity: "low",
      },
      {
        category: "Transparency",
        detail: "Every policy clause linked to source regulation with citation path",
        severity: "info",
      },
      {
        category: "Human Oversight",
        detail: "All generated policies require DPO/CISO approval before publication",
        severity: "info",
      },
    ],
  },
  {
    id: "aia-003",
    name: "Auto-Mapping Agent",
    purpose:
      "Identifies semantic overlaps between compliance frameworks and suggests control cross-mappings",
    riskClassification: "minimal",
    trustScore: 92,
    totalDecisions: 856,
    biasScore: 95,
    transparencyScore: 90,
    securityScore: 94,
    monitoringStatus: "active",
    lastAssessment: "2026-03-29T09:00:00Z",
    dataAccess: ["Control library", "Framework definitions", "Evidence metadata"],
    frameworks: ["EU AI Act Art.52", "ISO 42001 §6.1"],
    findings: [
      {
        category: "Accuracy",
        detail: "92.3% of auto-mappings confirmed by human reviewers in last 90 days",
        severity: "info",
      },
      {
        category: "False Positives",
        detail: "7.7% suggested mappings rejected — within acceptable threshold (<10%)",
        severity: "low",
      },
      {
        category: "Scope",
        detail: "Agent only suggests mappings — cannot confirm or apply without human approval",
        severity: "info",
      },
    ],
  },
  {
    id: "aia-004",
    name: "Predictive Risk Agent",
    purpose:
      "Forecasts regulatory changes and assesses potential compliance impact based on signal analysis",
    riskClassification: "limited",
    trustScore: 86,
    totalDecisions: 128,
    biasScore: 88,
    transparencyScore: 91,
    securityScore: 92,
    monitoringStatus: "review-needed",
    lastAssessment: "2026-03-25T16:00:00Z",
    dataAccess: [
      "Regulatory intelligence feed",
      "Public legislative databases",
      "Enforcement action records",
    ],
    frameworks: ["EU AI Act Art.52", "ISO 42001 §9.1", "DORA Art.12"],
    findings: [
      {
        category: "Accuracy",
        detail: "Prediction accuracy: 73% for 6-month horizon, 58% for 12-month horizon",
        severity: "info",
      },
      {
        category: "Bias",
        detail:
          "EU-centric training bias detected — African regulatory signals underweighted by ~15%",
        severity: "medium",
      },
      {
        category: "Recommendation",
        detail:
          "Expand training data to include ECOWAS, AU, and East African Community regulatory feeds",
        severity: "medium",
      },
    ],
  },
  {
    id: "aia-005",
    name: "Evidence Sourcing Agent",
    purpose:
      "Collects and verifies compliance evidence from connected infrastructure and SaaS tools",
    riskClassification: "high",
    trustScore: 91,
    totalDecisions: 2034,
    biasScore: 96,
    transparencyScore: 88,
    securityScore: 93,
    monitoringStatus: "active",
    lastAssessment: "2026-03-30T08:00:00Z",
    dataAccess: ["AWS Config", "GitHub API", "HRIS (BambooHR)", "Cloud infrastructure metadata"],
    frameworks: ["EU AI Act Art.14", "ISO 42001 §8.2", "DORA Art.11", "GDPR Art.32"],
    findings: [
      {
        category: "Data Access",
        detail: "Read-only API tokens — agent cannot modify infrastructure or evidence",
        severity: "info",
      },
      {
        category: "High-Risk Classification",
        detail:
          "Classified as high-risk due to automated evidence collection affecting compliance posture",
        severity: "low",
      },
      {
        category: "Safeguard",
        detail:
          "All collected evidence enters Triple-Lock pipeline — never auto-certified without human approval",
        severity: "info",
      },
      {
        category: "Audit Trail",
        detail:
          "Every API call logged with timestamp, endpoint, response hash, and evidence correlation ID",
        severity: "info",
      },
    ],
  },
];

const riskColors: Record<string, string> = {
  minimal: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  limited: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
};

const severityColors: Record<string, string> = {
  info: "text-blue-600",
  low: "text-emerald-600",
  medium: "text-amber-600",
  high: "text-red-600",
};

export function AlgorithmicImpactCard() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const avgTrust = Math.round(
    AI_AGENTS.reduce((sum, a) => sum + a.trustScore, 0) / AI_AGENTS.length,
  );
  const highRisk = AI_AGENTS.filter((a) => a.riskClassification === "high").length;
  const needsReview = AI_AGENTS.filter((a) => a.monitoringStatus === "review-needed").length;

  return (
    <Card data-testid="card-algorithmic-impact">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <Scale className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">Algorithmic Impact Assessments</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                EU AI Act compliance — bias, transparency, and security audits for every AI Agent
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400"
              data-testid="badge-avg-trust"
            >
              {avgTrust}% Avg Trust
            </Badge>
            {highRisk > 0 && (
              <Badge
                variant="outline"
                className="bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400"
              >
                {highRisk} High-Risk
              </Badge>
            )}
            {needsReview > 0 && (
              <Badge
                variant="outline"
                className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400"
              >
                {needsReview} Needs Review
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {AI_AGENTS.map((agent) => {
          const isExpanded = expandedId === agent.id;
          return (
            <div
              key={agent.id}
              className="border rounded-lg overflow-hidden"
              data-testid={`aia-agent-${agent.id}`}
            >
              <button
                className="w-full flex items-center justify-between p-3 hover:bg-muted/50 transition-colors text-left"
                onClick={() => setExpandedId(isExpanded ? null : agent.id)}
                data-testid={`button-expand-aia-${agent.id}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex flex-col items-center gap-0.5">
                    <span
                      className={`text-lg font-bold ${
                        agent.trustScore >= 90
                          ? "text-emerald-600"
                          : agent.trustScore >= 80
                            ? "text-blue-600"
                            : "text-amber-600"
                      }`}
                    >
                      {agent.trustScore}
                    </span>
                    <span className="text-[9px] text-muted-foreground">trust</span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">{agent.name}</p>
                      {agent.monitoringStatus === "review-needed" && (
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge
                        variant="outline"
                        className={`text-[10px] px-1.5 py-0 ${riskColors[agent.riskClassification]}`}
                      >
                        {agent.riskClassification} risk
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        {agent.totalDecisions.toLocaleString()} decisions
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="hidden sm:flex items-center gap-3 mr-2">
                    <div className="text-center">
                      <p className="text-[10px] text-muted-foreground">Bias</p>
                      <p className="text-xs font-medium">{agent.biasScore}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] text-muted-foreground">Transparency</p>
                      <p className="text-xs font-medium">{agent.transparencyScore}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] text-muted-foreground">Security</p>
                      <p className="text-xs font-medium">{agent.securityScore}%</p>
                    </div>
                  </div>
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
                  data-testid={`aia-detail-${agent.id}`}
                >
                  <p className="text-xs text-muted-foreground">{agent.purpose}</p>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-2.5 rounded-md bg-blue-50/50 dark:bg-blue-900/10 border border-blue-200/40 dark:border-blue-800/20">
                      <p className="text-[10px] text-blue-600 dark:text-blue-400">Bias Score</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Progress value={agent.biasScore} className="h-1.5 flex-1" />
                        <span className="text-xs font-bold">{agent.biasScore}%</span>
                      </div>
                    </div>
                    <div className="p-2.5 rounded-md bg-violet-50/50 dark:bg-violet-900/10 border border-violet-200/40 dark:border-violet-800/20">
                      <p className="text-[10px] text-violet-600 dark:text-violet-400">
                        Transparency
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Progress value={agent.transparencyScore} className="h-1.5 flex-1" />
                        <span className="text-xs font-bold">{agent.transparencyScore}%</span>
                      </div>
                    </div>
                    <div className="p-2.5 rounded-md bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-200/40 dark:border-emerald-800/20">
                      <p className="text-[10px] text-emerald-600 dark:text-emerald-400">Security</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Progress value={agent.securityScore} className="h-1.5 flex-1" />
                        <span className="text-xs font-bold">{agent.securityScore}%</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold mb-1.5">Data Access Scope</p>
                    <div className="flex flex-wrap gap-1">
                      {agent.dataAccess.map((access, i) => (
                        <Badge key={i} variant="outline" className="text-[10px]">
                          {access}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold mb-1.5">Applicable Frameworks</p>
                    <div className="flex flex-wrap gap-1">
                      {agent.frameworks.map((fw, i) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="text-[10px] bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
                        >
                          {fw}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold mb-1.5">Assessment Findings</p>
                    <div className="space-y-1.5">
                      {agent.findings.map((finding, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 text-xs p-2 rounded-md border bg-background"
                        >
                          <span
                            className={`font-medium flex-shrink-0 ${severityColors[finding.severity]}`}
                          >
                            [{finding.category}]
                          </span>
                          <span className="text-muted-foreground">{finding.detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground pt-2 border-t">
                    <Activity className="h-3 w-3" />
                    <span>
                      Last assessed: {new Date(agent.lastAssessment).toLocaleDateString()}
                    </span>
                    <span className="ml-auto">
                      Monitoring:{" "}
                      <span
                        className={`font-medium ${agent.monitoringStatus === "active" ? "text-emerald-600" : "text-amber-600"}`}
                      >
                        {agent.monitoringStatus}
                      </span>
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
