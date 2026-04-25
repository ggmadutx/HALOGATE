import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Scan,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Bot,
  Shield,
  Globe,
  Clock,
  Ban,
  Eye,
  Cpu,
  Database,
  AlertOctagon,
} from "lucide-react";

interface ShadowAIInstance {
  id: string;
  aiServiceName: string;
  provider: string;
  detectionMethod: "api-gateway" | "dns-monitoring" | "dlp-scan" | "employee-report";
  category: "llm" | "image-gen" | "code-assistant" | "data-analytics" | "translation";
  riskLevel: "critical" | "high" | "medium" | "low";
  department: string;
  usersDetected: number;
  dataTypesExposed: string[];
  complianceViolations: { framework: string; control: string; violation: string }[];
  firstDetected: string;
  status: "active-risk" | "under-review" | "approved" | "blocked";
  recommendedAction: string;
}

const SHADOW_AI_INSTANCES: ShadowAIInstance[] = [
  {
    id: "sai-001",
    aiServiceName: "DeepSeek R1 API",
    provider: "DeepSeek (China)",
    detectionMethod: "api-gateway",
    category: "llm",
    riskLevel: "critical",
    department: "Product Engineering",
    usersDetected: 8,
    dataTypesExposed: ["Source code", "Internal API schemas", "Customer configuration patterns"],
    complianceViolations: [
      {
        framework: "GDPR",
        control: "Art. 44-49 — International Transfers",
        violation:
          "Data transfer to China without adequate safeguards. No SCC or adequacy decision exists for China.",
      },
      {
        framework: "DORA",
        control: "Art. 28 — ICT Third-Party Risk",
        violation:
          "Unapproved ICT service provider. No risk assessment, due diligence, or contractual arrangements in place.",
      },
      {
        framework: "EU AI Act",
        control: "Art. 4 — AI Literacy",
        violation:
          "Employees using AI system without organization-level risk assessment or AI literacy training for this specific tool.",
      },
    ],
    firstDetected: "2026-03-28T09:15:00Z",
    status: "active-risk",
    recommendedAction:
      "IMMEDIATE: Block API access at gateway level. Conduct data exposure assessment. Initiate GDPR Art. 33 breach analysis for potential PII in code comments.",
  },
  {
    id: "sai-002",
    aiServiceName: "Midjourney (Discord Bot)",
    provider: "Midjourney Inc. (US)",
    detectionMethod: "dlp-scan",
    category: "image-gen",
    riskLevel: "medium",
    department: "Marketing",
    usersDetected: 3,
    dataTypesExposed: ["Product mockup descriptions", "Unreleased feature names"],
    complianceViolations: [
      {
        framework: "ISO 27001",
        control: "A.5.10 — Acceptable Use",
        violation:
          "Use of unapproved cloud service for business purposes. Acceptable Use Policy violation.",
      },
      {
        framework: "GDPR",
        control: "Art. 28 — Processor",
        violation:
          "No DPA in place with Midjourney. Processing descriptions may contain PII references.",
      },
    ],
    firstDetected: "2026-03-25T14:30:00Z",
    status: "under-review",
    recommendedAction:
      "REVIEW: Assess if prompts contain PII or confidential product information. If approved for use, execute DPA and add to approved tool registry.",
  },
  {
    id: "sai-003",
    aiServiceName: "GitHub Copilot (Unauthorized Instance)",
    provider: "GitHub/Microsoft (US)",
    detectionMethod: "api-gateway",
    category: "code-assistant",
    riskLevel: "high",
    department: "Backend Engineering",
    usersDetected: 12,
    dataTypesExposed: [
      "Production source code",
      "Database schemas",
      "API keys (in context window)",
      "Internal security patterns",
    ],
    complianceViolations: [
      {
        framework: "ISO 27001",
        control: "A.8.9 — Configuration Management",
        violation:
          "Code assistant trained on production code without approved configuration. Telemetry may share code snippets externally.",
      },
      {
        framework: "DORA",
        control: "Art. 9 — ICT Security",
        violation:
          "Unapproved AI tool with access to ICT system code. Potential vector for supply chain compromise.",
      },
      {
        framework: "EU AI Act",
        control: "Art. 26 — Obligations of Deployers",
        violation:
          "Organization deploying AI system (code generation) without required conformity assessment for high-risk AI use.",
      },
    ],
    firstDetected: "2026-03-20T11:00:00Z",
    status: "under-review",
    recommendedAction:
      "HIGH PRIORITY: Audit telemetry settings. Enable organization-managed instance with approved configuration. Disable personal instances. Review for API key exposure in context windows.",
  },
  {
    id: "sai-004",
    aiServiceName: "Claude (Anthropic) — Personal Accounts",
    provider: "Anthropic (US)",
    detectionMethod: "dns-monitoring",
    category: "llm",
    riskLevel: "high",
    department: "Legal & Compliance",
    usersDetected: 5,
    dataTypesExposed: [
      "Contract clauses",
      "DPA terms",
      "Vendor risk assessment notes",
      "Regulatory interpretation memos",
    ],
    complianceViolations: [
      {
        framework: "GDPR",
        control: "Art. 28 — Processor",
        violation:
          "Personal accounts — no organizational DPA. Legal documents may contain third-party PII.",
      },
      {
        framework: "GDPR",
        control: "Art. 32 — Security of Processing",
        violation:
          "Personal accounts lack enterprise security controls (SSO, audit logging, data retention controls).",
      },
      {
        framework: "ISO 27001",
        control: "A.5.10 — Acceptable Use",
        violation:
          "Processing confidential legal documents via unapproved personal cloud accounts.",
      },
    ],
    firstDetected: "2026-03-22T16:45:00Z",
    status: "active-risk",
    recommendedAction:
      "URGENT: Migrate to organization-managed Anthropic instance with SSO and DPA. Assess legal document exposure. Consider attorney-client privilege implications.",
  },
  {
    id: "sai-005",
    aiServiceName: "Google Translate (API)",
    provider: "Google (US)",
    detectionMethod: "api-gateway",
    category: "translation",
    riskLevel: "low",
    department: "Customer Support",
    usersDetected: 15,
    dataTypesExposed: ["Customer support ticket text (may contain PII)"],
    complianceViolations: [
      {
        framework: "GDPR",
        control: "Art. 28 — Processor",
        violation:
          "Translation API processing customer text that may contain PII. DPA required with Google.",
      },
    ],
    firstDetected: "2026-03-10T08:00:00Z",
    status: "approved",
    recommendedAction:
      "APPROVED: Google Cloud DPA executed. PII scrubbing middleware deployed. Approved for non-sensitive customer text translation only.",
  },
];

const riskColor = (r: ShadowAIInstance["riskLevel"]) => {
  const m: Record<string, string> = {
    critical: "bg-red-500/10 text-red-600 border-red-500/30",
    high: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    medium: "bg-blue-500/10 text-blue-600 border-blue-500/30",
    low: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  };
  return m[r];
};

const statusConfig = (s: ShadowAIInstance["status"]) => {
  const m: Record<string, { label: string; cls: string }> = {
    "active-risk": { label: "Active Risk", cls: "bg-red-500/10 text-red-600 border-red-500/30" },
    "under-review": {
      label: "Under Review",
      cls: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    },
    approved: {
      label: "Approved",
      cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
    },
    blocked: { label: "Blocked", cls: "bg-gray-500/10 text-gray-500 border-gray-500/30" },
  };
  return m[s];
};

export function ShadowAIGovernanceCard() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [blockedItems, setBlockedItems] = useState<Set<string>>(new Set());

  const getStatus = (item: ShadowAIInstance) =>
    blockedItems.has(item.id) ? "blocked" : item.status;
  const activeRisks = SHADOW_AI_INSTANCES.filter((i) => getStatus(i) === "active-risk").length;
  const totalUsers = SHADOW_AI_INSTANCES.filter(
    (i) => getStatus(i) !== "blocked" && getStatus(i) !== "approved",
  ).reduce((s, i) => s + i.usersDetected, 0);
  const totalViolations = SHADOW_AI_INSTANCES.filter(
    (i) => getStatus(i) !== "blocked" && getStatus(i) !== "approved",
  ).reduce((s, i) => s + i.complianceViolations.length, 0);

  return (
    <Card data-testid="card-shadow-ai-governance">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-red-500/10">
              <Scan className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Shadow AI Discovery & Governance</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                AI Traffic Interceptor — discover, assess, and govern unapproved AI tools leaking
                company data
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {activeRisks > 0 && (
              <Badge variant="destructive" className="gap-1 text-[10px]">
                <AlertOctagon className="h-3 w-3" /> {activeRisks} Active Risks
              </Badge>
            )}
            <Badge
              variant="outline"
              className="bg-amber-500/10 text-amber-600 border-amber-500/30 gap-1 text-[10px]"
            >
              <Bot className="h-3 w-3" /> {SHADOW_AI_INSTANCES.length} AI Services Detected
            </Badge>
            <Badge
              variant="outline"
              className="bg-red-500/10 text-red-600 border-red-500/30 gap-1 text-[10px]"
            >
              <XCircle className="h-3 w-3" /> {totalViolations} Violations
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-ai-services-detected"
          >
            <Cpu className="h-5 w-5 text-red-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">AI Services Detected</p>
            <p className="text-lg font-bold">{SHADOW_AI_INSTANCES.length}</p>
          </div>
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-users-at-risk"
          >
            <Bot className="h-5 w-5 text-amber-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Users at Risk</p>
            <p
              className={`text-lg font-bold ${totalUsers > 0 ? "text-amber-600" : "text-emerald-600"}`}
            >
              {totalUsers}
            </p>
          </div>
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-compliance-violations"
          >
            <Shield className="h-5 w-5 text-red-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Compliance Violations</p>
            <p
              className={`text-lg font-bold ${totalViolations > 0 ? "text-red-600" : "text-emerald-600"}`}
            >
              {totalViolations}
            </p>
          </div>
          <div
            className="rounded-lg border p-3 bg-muted/30 text-center"
            data-testid="stat-data-types-exposed"
          >
            <Database className="h-5 w-5 text-violet-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Data Types Exposed</p>
            <p className="text-lg font-bold text-violet-600">
              {new Set(SHADOW_AI_INSTANCES.flatMap((i) => i.dataTypesExposed)).size}
            </p>
          </div>
        </div>

        <div
          className="rounded-lg border bg-red-500/5 p-3 flex items-start gap-2"
          data-testid="banner-shadow-ai"
        >
          <Scan className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              By 2026, the biggest risk is employees using unapproved AI tools that leak company
              data.
            </span>{" "}
            The AI Traffic Interceptor monitors API gateways and DNS to discover which AI models
            employees are calling, flags compliance violations, and enforces governance policies —
            block, approve, or migrate to managed instances.
          </p>
        </div>

        <div className="space-y-2">
          {SHADOW_AI_INSTANCES.map((instance) => {
            const isExpanded = expanded === instance.id;
            const currentStatus = getStatus(instance);
            const sc = statusConfig(currentStatus);
            return (
              <div
                key={instance.id}
                className={`rounded-lg border bg-card ${currentStatus === "active-risk" ? "border-red-500/40" : ""}`}
                data-testid={`shadow-ai-${instance.id}`}
              >
                <button
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : instance.id)}
                  data-testid={`button-expand-${instance.id}`}
                >
                  {currentStatus === "active-risk" ? (
                    <AlertOctagon className="h-4 w-4 text-red-500 shrink-0" />
                  ) : currentStatus === "under-review" ? (
                    <Eye className="h-4 w-4 text-amber-500 shrink-0" />
                  ) : currentStatus === "approved" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Ban className="h-4 w-4 text-gray-500 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{instance.aiServiceName}</p>
                    <p className="text-xs text-muted-foreground">
                      {instance.provider} · {instance.department} · {instance.usersDetected} users
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`${riskColor(instance.riskLevel)} text-[10px]`}
                  >
                    {instance.riskLevel}
                  </Badge>
                  <Badge variant="outline" className={`${sc.cls} text-[10px]`}>
                    {sc.label}
                  </Badge>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t p-3 space-y-3 bg-muted/10">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
                      <div className="rounded-lg border p-2 bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Detection</p>
                        <p className="text-xs font-medium">{instance.detectionMethod}</p>
                      </div>
                      <div className="rounded-lg border p-2 bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Category</p>
                        <p className="text-xs font-medium">{instance.category}</p>
                      </div>
                      <div className="rounded-lg border p-2 bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Users</p>
                        <p className="text-xs font-bold">{instance.usersDetected}</p>
                      </div>
                      <div className="rounded-lg border p-2 bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">First Detected</p>
                        <p className="text-xs">
                          {new Date(instance.firstDetected).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                        Data Types Exposed
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {instance.dataTypesExposed.map((dt) => (
                          <Badge
                            key={dt}
                            variant="outline"
                            className="text-[9px] bg-red-500/5 border-red-500/20 text-red-600"
                          >
                            {dt}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                        Compliance Violations
                      </p>
                      {instance.complianceViolations.map((v, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-red-500/20 bg-red-500/5 p-2.5"
                        >
                          <div className="flex items-center gap-2">
                            <XCircle className="h-3.5 w-3.5 text-red-500" />
                            <span className="text-xs font-medium">{v.framework}</span>
                            <span className="text-[10px] text-muted-foreground">— {v.control}</span>
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-1 pl-6">
                            {v.violation}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div
                      className="rounded-lg border bg-blue-500/5 p-2.5"
                      data-testid={`recommendation-${instance.id}`}
                    >
                      <p className="text-[10px] font-semibold text-blue-600 mb-1">
                        Recommended Action
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {instance.recommendedAction}
                      </p>
                    </div>

                    {currentStatus !== "blocked" && currentStatus !== "approved" && (
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1"
                          data-testid={`button-approve-${instance.id}`}
                        >
                          <CheckCircle2 className="h-3 w-3" /> Approve (with DPA)
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="h-7 text-xs gap-1"
                          onClick={() => setBlockedItems((prev) => new Set([...prev, instance.id]))}
                          data-testid={`button-block-${instance.id}`}
                        >
                          <Ban className="h-3 w-3" /> Block at Gateway
                        </Button>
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
