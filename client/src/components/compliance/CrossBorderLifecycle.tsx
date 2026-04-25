import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Globe,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronUp,
  Search,
  FileCode,
  Bot,
  User,
  Bitcoin,
  Shield,
  Zap,
  Package,
  FileText,
  Download,
  Lock,
  Workflow,
  Layers,
  Plug,
  Eye,
  MessageSquare,
  Scale,
  Brain,
  Fingerprint,
  ExternalLink,
} from "lucide-react";

type PhaseStatus = "complete" | "active" | "pending";
type TaskStatus = "complete" | "in-progress" | "pending" | "blocked" | "verified";

interface LifecycleTask {
  id: string;
  name: string;
  description: string;
  executor: "ai" | "automation" | "professional" | "system";
  status: TaskStatus;
  duration?: string;
  output?: string;
  verifiedBy?: string;
  aiReasoning?: string;
  bitcoinTxId?: string;
}

interface LifecyclePhase {
  id: string;
  phase: number;
  name: string;
  subtitle: string;
  status: PhaseStatus;
  icon: typeof Globe;
  color: string;
  tasks: LifecycleTask[];
}

const DEMO_LIFECYCLE: LifecyclePhase[] = [
  {
    id: "discovery",
    phase: 1,
    name: "Intelligent Onboarding",
    subtitle: "Discovery & Asset Harvesting",
    status: "complete",
    icon: Search,
    color: "blue",
    tasks: [
      {
        id: "lt-001",
        name: "Stack Integration Discovery",
        description:
          "AI agent connected to Paystack, AWS Africa (Lagos region), Google Workspace, and Zendesk. Harvested infrastructure metadata, data flow maps, and existing policy documents.",
        executor: "ai",
        status: "complete",
        duration: "4 min",
        output:
          "47 artifacts discovered: 12 policies, 8 cloud configs, 15 employee records, 6 vendor DPAs, 4 encryption certificates, 2 incident response plans",
      },
      {
        id: "lt-002",
        name: "Jurisdictional Data Classification",
        description:
          "Classified all discovered data assets by jurisdiction. Identified EU citizen data in 3 Paystack webhook logs, Nigerian PII in 2 Google Sheets, and Kenyan employee data in HR system.",
        executor: "ai",
        status: "complete",
        duration: "2 min",
        output:
          "Data Map: 62% Nigerian PII (NDPA), 24% EU PII (GDPR), 14% Kenyan PII (Kenya DPA). Cross-border transfer detected: EU → Nigeria via Paystack API callbacks.",
        aiReasoning:
          "Paystack webhook payload contains card_last4, email, ip_address (EU-origin based on IP geolocation). This constitutes a cross-border transfer under GDPR Art. 44 and requires NDPA §43 approval for Nigeria-side storage.",
      },
      {
        id: "lt-003",
        name: "Discovery Log Verification",
        description:
          "Professional reviews the AI's discovery log, verifies identity and asset inventory, confirms data classification accuracy.",
        executor: "professional",
        status: "complete",
        duration: "45 min",
        output:
          "Identity verified. Asset inventory approved. One correction: Zendesk ticket data reclassified from 'non-personal' to 'personal' (contains customer names + email addresses).",
        verifiedBy: "Amara Okafor (DPO)",
      },
    ],
  },
  {
    id: "gap-fill",
    phase: 2,
    name: "Jurisdiction Gap-Fill",
    subtitle: "NDPA → GDPR/EU AI Act Bridge Execution",
    status: "active",
    icon: Layers,
    color: "amber",
    tasks: [
      {
        id: "lt-004",
        name: "Cross-Border Control Mapping",
        description:
          "CrossBorderEngine identified 14 NDPA→GDPR mappings. 4 equivalent (evidence reusable), 6 overlapping (partial transfer), 2 conflicting (dual compliance required), 2 gaps (no NDPA equivalent).",
        executor: "ai",
        status: "complete",
        duration: "1 min",
        output:
          "CRITICAL GAP: EU AI Act Art. 6-7 Transparency Log — customer chatbot has no AI risk classification. CRITICAL GAP: DORA Art. 24-27 ICT resilience testing — no penetration test evidence for EU operations.",
        aiReasoning:
          "The customer's Zendesk chatbot uses GPT-4 for auto-responses. Under EU AI Act Art. 6, this is classified as 'limited risk' requiring transparency obligations (Art. 52). No transparency log exists. Recommend drafting EU AI Act Transparency Notice and implementing logging middleware.",
      },
      {
        id: "lt-005",
        name: "Missing Policy Drafting — EU AI Act Transparency Log",
        description:
          "AI drafted transparency notice for Zendesk chatbot AI integration, including model identification, purpose limitation, and human escalation pathway documentation.",
        executor: "ai",
        status: "complete",
        duration: "8 min",
        output:
          "Policy: 'AI System Transparency Notice v1.0' — 12 pages covering Art. 52 requirements. Includes: model card (GPT-4), training data provenance declaration, automated decision-making disclosure, opt-out mechanism documentation.",
      },
      {
        id: "lt-006",
        name: "Crypto-Shredding Rule Activation",
        description:
          "Triggered GDPR Art. 17 right-to-erasure alignment. Configured crypto-shredding for EU citizen data stored in Nigerian Paystack infrastructure, ensuring deletion certificates are Bitcoin-anchored.",
        executor: "automation",
        status: "complete",
        duration: "3 min",
        output:
          "Crypto-shredding rule active for Paystack webhook data (EU PII). Retention: 90 days max. Destruction method: AES-256 key rotation + certificate generation. Destruction certificates anchored to Bitcoin monthly.",
      },
      {
        id: "lt-007",
        name: "DORA ICT Resilience Test Plan — Draft",
        description:
          "AI drafting threat-led penetration testing (TLPT) plan for EU operations, aligned with DORA Art. 24-27. Includes test scenarios for cloud failure, vendor breach, and ransomware.",
        executor: "ai",
        status: "in-progress",
        duration: "Est. 12 min",
        aiReasoning:
          "DORA Art. 24 requires 'advanced testing by means of TLPT' for critical ICT systems. The customer's AWS Africa infrastructure serves EU customers via API. This makes it subject to DORA resilience testing requirements. Drafting plan with 4 scenarios aligned to DORA Art. 25(1)(a)-(d).",
      },
      {
        id: "lt-008",
        name: "Professional Review — Gap Remediation Package",
        description:
          "DPO reviews all AI-drafted policies, crypto-shredding configuration, and DORA test plan before evidence anchoring.",
        executor: "professional",
        status: "pending",
      },
    ],
  },
  {
    id: "anchoring",
    phase: 3,
    name: "Immutable Evidence Anchoring",
    subtitle: "Hash, Sign, Anchor — The Proof Layer",
    status: "pending",
    icon: Bitcoin,
    color: "emerald",
    tasks: [
      {
        id: "lt-009",
        name: "ValidationGate — Three-Tier Evidence Check",
        description:
          "Every completed task passes through Gate A (Schema Match), Gate B (AI Peer Review), and Gate C (Professional Approval) before reaching the Bitcoin anchor.",
        executor: "system",
        status: "pending",
        output:
          "0/14 evidence items anchored. Awaiting Phase 2 completion and professional sign-off.",
      },
      {
        id: "lt-010",
        name: "Batch Evidence Hashing & Signing",
        description:
          "SHA-256 hash chain of all approved evidence. Each hash signed by DPO's digital signature. Merkle root computed for batch anchoring.",
        executor: "system",
        status: "pending",
      },
      {
        id: "lt-011",
        name: "Bitcoin OP_RETURN Anchor",
        description:
          "Merkle root of the evidence batch committed to Bitcoin mainnet via OP_RETURN transaction. Provides immutable, timestamped proof of the entire compliance package.",
        executor: "system",
        status: "pending",
      },
    ],
  },
  {
    id: "audit-package",
    phase: 4,
    name: "Global Market Access Report",
    subtitle: "The Final Audit Package",
    status: "pending",
    icon: Package,
    color: "violet",
    tasks: [
      {
        id: "lt-012",
        name: "Market Access Package Assembly",
        description:
          "Bundles Gap Analysis, Evidence Logs, Blockchain Anchors, AI Reasoning Paths, and Professional Approvals into an encrypted MarketAccessPackage for the Auditor Verification Portal.",
        executor: "automation",
        status: "pending",
      },
      {
        id: "lt-013",
        name: "Auditor Verification Portal Link",
        description:
          "Generates a secure, read-only verification link where a German regulator can verify Bitcoin-anchored hashes, review evidence provenance, and confirm the complete NDPA→GDPR bridge without accessing raw data.",
        executor: "system",
        status: "pending",
      },
      {
        id: "lt-014",
        name: "Corridor Compliance Certificate",
        description:
          "Issues a signed Corridor Compliance Certificate confirming the Lagos fintech meets all EU market access requirements across GDPR, EU AI Act, and DORA frameworks.",
        executor: "professional",
        status: "pending",
      },
    ],
  },
];

const BRIDGE_TOOLS = [
  {
    category: "Data Discovery",
    tool: "Jurisdictional Drift Scanner",
    description:
      "Scans for cross-border data placement violations — 'Is EU citizen data accidentally in a US/Africa bucket?'",
    icon: Search,
    status: "active" as const,
  },
  {
    category: "Whistleblower",
    tool: "EU Whistleblowing Directive Channel",
    description:
      "Provides the mandatory EU Whistleblowing Directive (2019/1937) reporting channel for African subsidiaries operating in the EU.",
    icon: MessageSquare,
    status: "active" as const,
  },
  {
    category: "Travel Rule",
    tool: "FATF Travel Rule Automator",
    description:
      "Automates FATF Recommendation 16 compliance for virtual asset transfers between US and African exchanges.",
    icon: ArrowRight,
    status: "active" as const,
  },
  {
    category: "AI Governance",
    tool: "EU AI Act Risk Classifier",
    description:
      "Automatically classifies AI models by EU AI Act risk tiers (Minimal, Limited, High, Unacceptable) and triggers compliance requirements.",
    icon: Brain,
    status: "active" as const,
  },
  {
    category: "Crypto-Shredding",
    tool: "Cross-Jurisdiction Erasure Engine",
    description:
      "Enforces GDPR Art. 17 right-to-erasure across multi-jurisdiction infrastructure with Bitcoin-anchored destruction certificates.",
    icon: Lock,
    status: "active" as const,
  },
  {
    category: "Evidence Bridge",
    tool: "Evidence Reusability Engine",
    description:
      "When evidence satisfies one framework, automatically maps reusability to equivalent controls in other corridor frameworks.",
    icon: Layers,
    status: "active" as const,
  },
];

const executorConfig = (e: LifecycleTask["executor"]) => {
  const m: Record<string, { label: string; icon: typeof Bot; cls: string }> = {
    ai: {
      label: "AI Agent",
      icon: Bot,
      cls: "bg-violet-500/10 text-violet-600 border-violet-500/30",
    },
    automation: {
      label: "Automation",
      icon: Zap,
      cls: "bg-blue-500/10 text-blue-600 border-blue-500/30",
    },
    professional: {
      label: "Professional",
      icon: User,
      cls: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    },
    system: {
      label: "System",
      icon: Shield,
      cls: "bg-gray-500/10 text-gray-600 border-gray-500/30",
    },
  };
  return m[e];
};

const taskStatusConfig = (s: TaskStatus) => {
  const m: Record<string, { label: string; cls: string; icon: typeof CheckCircle2 }> = {
    complete: {
      label: "Complete",
      cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
      icon: CheckCircle2,
    },
    "in-progress": {
      label: "In Progress",
      cls: "bg-blue-500/10 text-blue-600 border-blue-500/30",
      icon: Clock,
    },
    pending: {
      label: "Pending",
      cls: "bg-gray-500/10 text-gray-500 border-gray-500/30",
      icon: Clock,
    },
    blocked: {
      label: "Blocked",
      cls: "bg-red-500/10 text-red-600 border-red-500/30",
      icon: AlertTriangle,
    },
    verified: {
      label: "Verified",
      cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
      icon: CheckCircle2,
    },
  };
  return m[s];
};

export function CrossBorderLifecycleCard() {
  const [expandedPhase, setExpandedPhase] = useState<string | null>("gap-fill");
  const [expandedTask, setExpandedTask] = useState<string | null>(null);
  const [showTools, setShowTools] = useState(false);

  const completedTasks = DEMO_LIFECYCLE.flatMap((p) => p.tasks).filter(
    (t) => t.status === "complete",
  ).length;
  const totalTasks = DEMO_LIFECYCLE.flatMap((p) => p.tasks).length;
  const progressPercent = Math.round((completedTasks / totalTasks) * 100);

  return (
    <div className="space-y-4" data-testid="card-bridge-lifecycle">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Workflow className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <CardTitle className="text-lg">Bridge Lifecycle Pipeline</CardTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Lagos Fintech → German Market — Automated NDPA/GDPR/EU AI Act/DORA Bridge
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]"
              >
                {completedTasks}/{totalTasks} Tasks
              </Badge>
              <Badge variant="outline" className="text-[10px]">
                {progressPercent}% Complete
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Progress value={progressPercent} className="h-2" />
          </div>

          <div
            className="flex items-center justify-center gap-1 mb-4 flex-wrap"
            data-testid="lifecycle-phase-nav"
          >
            {DEMO_LIFECYCLE.map((phase, idx) => {
              const PhaseIcon = phase.icon;
              const isActive = phase.status === "active";
              const isComplete = phase.status === "complete";
              return (
                <div key={phase.id} className="flex items-center gap-1">
                  <button
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-medium transition-colors border ${isActive ? "bg-primary/10 text-primary border-primary/30 ring-1 ring-primary/20" : isComplete ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" : "bg-muted/30 text-muted-foreground border-transparent"}`}
                    onClick={() => setExpandedPhase(expandedPhase === phase.id ? null : phase.id)}
                    data-testid={`button-phase-${phase.id}`}
                  >
                    {isComplete ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <PhaseIcon className="h-3 w-3" />
                    )}
                    Phase {phase.phase}
                  </button>
                  {idx < DEMO_LIFECYCLE.length - 1 && (
                    <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="space-y-3">
            {DEMO_LIFECYCLE.map((phase) => {
              const isExpanded = expandedPhase === phase.id;
              const PhaseIcon = phase.icon;
              const phaseCompleted = phase.tasks.filter((t) => t.status === "complete").length;
              return (
                <div
                  key={phase.id}
                  className={`rounded-lg border ${phase.status === "active" ? "border-primary/30 bg-primary/5" : phase.status === "complete" ? "border-emerald-500/20" : ""}`}
                  data-testid={`phase-${phase.id}`}
                >
                  <button
                    className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                    onClick={() => setExpandedPhase(isExpanded ? null : phase.id)}
                    data-testid={`button-expand-phase-${phase.id}`}
                  >
                    <div
                      className={`p-1.5 rounded-lg ${phase.status === "complete" ? "bg-emerald-500/10" : phase.status === "active" ? "bg-primary/10" : "bg-muted/30"}`}
                    >
                      {phase.status === "complete" ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <PhaseIcon
                          className={`h-4 w-4 ${phase.status === "active" ? "text-primary" : "text-muted-foreground"}`}
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">
                          Phase {phase.phase}: {phase.name}
                        </p>
                        {phase.status === "active" && (
                          <Badge
                            variant="outline"
                            className="bg-blue-500/10 text-blue-600 border-blue-500/30 text-[9px]"
                          >
                            Active
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{phase.subtitle}</p>
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {phaseCompleted}/{phase.tasks.length}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="border-t p-3 space-y-2">
                      {phase.tasks.map((task) => {
                        const isTaskExpanded = expandedTask === task.id;
                        const ec = executorConfig(task.executor);
                        const sc = taskStatusConfig(task.status);
                        const ExecIcon = ec.icon;
                        const StatusIcon = sc.icon;
                        return (
                          <div
                            key={task.id}
                            className="rounded-lg border bg-card"
                            data-testid={`task-${task.id}`}
                          >
                            <button
                              className="w-full flex items-center gap-2 p-2.5 text-left hover:bg-muted/30 transition-colors"
                              onClick={() => setExpandedTask(isTaskExpanded ? null : task.id)}
                              data-testid={`button-expand-task-${task.id}`}
                            >
                              <StatusIcon
                                className={`h-3.5 w-3.5 shrink-0 ${sc.cls.includes("emerald") ? "text-emerald-500" : sc.cls.includes("blue") ? "text-blue-500" : sc.cls.includes("red") ? "text-red-500" : "text-gray-400"}`}
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium truncate">{task.name}</p>
                              </div>
                              <Badge
                                variant="outline"
                                className={`${ec.cls} text-[8px] gap-0.5 px-1.5`}
                              >
                                <ExecIcon className="h-2.5 w-2.5" /> {ec.label}
                              </Badge>
                              <Badge variant="outline" className={`${sc.cls} text-[8px] px-1.5`}>
                                {sc.label}
                              </Badge>
                              {task.duration && (
                                <span className="text-[9px] text-muted-foreground">
                                  {task.duration}
                                </span>
                              )}
                              {isTaskExpanded ? (
                                <ChevronUp className="h-3 w-3 text-muted-foreground" />
                              ) : (
                                <ChevronDown className="h-3 w-3 text-muted-foreground" />
                              )}
                            </button>

                            {isTaskExpanded && (
                              <div className="border-t p-2.5 space-y-2 bg-muted/10">
                                <p className="text-[11px] text-muted-foreground">
                                  {task.description}
                                </p>

                                {task.output && (
                                  <div
                                    className="rounded-lg border bg-emerald-500/5 p-2"
                                    data-testid={`output-${task.id}`}
                                  >
                                    <div className="flex items-center gap-1 mb-1">
                                      <FileText className="h-3 w-3 text-emerald-500" />
                                      <span className="text-[9px] font-semibold text-emerald-600">
                                        Output
                                      </span>
                                    </div>
                                    <p className="text-[10px] text-muted-foreground">
                                      {task.output}
                                    </p>
                                  </div>
                                )}

                                {task.aiReasoning && (
                                  <div
                                    className="rounded-lg border bg-violet-500/5 border-violet-500/20 p-2"
                                    data-testid={`reasoning-${task.id}`}
                                  >
                                    <div className="flex items-center gap-1 mb-1">
                                      <Brain className="h-3 w-3 text-violet-500" />
                                      <span className="text-[9px] font-semibold text-violet-600">
                                        AI Reasoning Path
                                      </span>
                                    </div>
                                    <p className="text-[10px] text-muted-foreground">
                                      {task.aiReasoning}
                                    </p>
                                  </div>
                                )}

                                {task.verifiedBy && (
                                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-600">
                                    <CheckCircle2 className="h-3 w-3" />
                                    <span>Verified by {task.verifiedBy}</span>
                                  </div>
                                )}

                                {task.bitcoinTxId && (
                                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-600">
                                    <Bitcoin className="h-3 w-3" />
                                    <span>Anchored: TX {task.bitcoinTxId}</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-bridge-before-after">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-500" />
            The Meaningful Work Flip
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <Clock className="h-3.5 w-3.5 text-red-500" />
                <span className="text-xs font-semibold text-red-600">Manual (Old Way)</span>
              </div>
              <p className="text-[11px] text-muted-foreground italic">
                "I need to find the encryption logs, upload them, map them to GDPR Article 32,
                cross-reference against NDPA §19, check if the evidence transfers across
                jurisdictions, draft the gap remediation, and email the auditor with a 47-page
                spreadsheet."
              </p>
              <div className="mt-2 flex items-center gap-1 text-[10px] text-red-500">
                <Clock className="h-3 w-3" /> Estimated: 6-8 weeks of manual compliance work
              </div>
            </div>
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-xs font-semibold text-emerald-600">Halogate (New Way)</span>
              </div>
              <p className="text-[11px] text-muted-foreground italic">
                "The AI harvested the logs and mapped them to the NDPA→GDPR Bridge. I reviewed the
                reasoning path and approved the Bitcoin Anchor. Now I can focus on our expansion
                strategy into France."
              </p>
              <div className="mt-2 flex items-center gap-1 text-[10px] text-emerald-500">
                <Zap className="h-3 w-3" /> Automated: 4-6 days with professional review checkpoints
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-bridge-tooling">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Plug className="h-4 w-4 text-blue-500" />
              Modular Bridge Capabilities
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs h-7"
              onClick={() => setShowTools(!showTools)}
              data-testid="button-toggle-tools"
            >
              {showTools ? "Collapse" : "Show All"} {BRIDGE_TOOLS.length} Tools
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            65 capabilities operating as modular micro-services supporting the US-Africa-EU corridor
          </p>
        </CardHeader>
        {showTools && (
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {BRIDGE_TOOLS.map((tool) => {
                const ToolIcon = tool.icon;
                return (
                  <div
                    key={tool.category}
                    className="rounded-lg border p-2.5 bg-muted/10 hover:bg-muted/30 transition-colors"
                    data-testid={`tool-${tool.category.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <ToolIcon className="h-3.5 w-3.5 text-blue-500" />
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {tool.category}
                      </span>
                      <Badge
                        variant="outline"
                        className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[8px] ml-auto"
                      >
                        Active
                      </Badge>
                    </div>
                    <p className="text-xs font-medium">{tool.tool}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{tool.description}</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
