import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Bot,
  Play,
  CheckCircle2,
  Loader2,
  Lock,
  Server,
  Shield,
  Database,
  FileJson,
  Anchor,
  Clock,
  Terminal,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AgentTask {
  id: string;
  title: string;
  description: string;
  controlRef: string;
  status: "ready" | "running" | "completed" | "verified";
  steps: {
    label: string;
    status: "pending" | "running" | "completed";
    detail?: string;
  }[];
  result?: {
    finding: string;
    evidenceType: string;
    hash?: string;
    blockHeight?: number;
    timestamp?: string;
  };
}

const AGENT_TASKS: AgentTask[] = [
  {
    id: "agent-1",
    title: "Verify Encryption at Rest",
    description:
      "Check all connected databases for encryption-at-rest compliance. Verify SSL/TLS versions and cipher suites.",
    controlRef: "ISO 27001 A.8.24",
    status: "completed",
    steps: [
      {
        label: "Connect to infrastructure",
        status: "completed",
        detail: "Connected to 3 DB instances",
      },
      {
        label: "Scan encryption settings",
        status: "completed",
        detail: "AES-256 confirmed on all instances",
      },
      { label: "Verify TLS versions", status: "completed", detail: "TLS 1.3 on all endpoints" },
      {
        label: "Generate JSON report",
        status: "completed",
        detail: "Report: enc_audit_q1_2026.json",
      },
      { label: "Hash and anchor", status: "completed", detail: "SHA-256: 7a3b...f91c" },
    ],
    result: {
      finding:
        "All 3 database instances pass encryption-at-rest verification. TLS 1.3 enforced on all endpoints. No weak cipher suites detected.",
      evidenceType: "Infrastructure Audit",
      hash: "7a3bf2e8c1d94a6b...f91c",
      blockHeight: 892041,
      timestamp: "2026-03-29T14:32:00Z",
    },
  },
  {
    id: "agent-2",
    title: "Access Control Review",
    description:
      "Enumerate all privileged accounts across SSO, cloud IAM, and database roles. Flag dormant and over-provisioned accounts.",
    controlRef: "GDPR Art. 32(1)(b)",
    status: "ready",
    steps: [
      { label: "Query SSO provider", status: "pending" },
      { label: "Enumerate IAM roles", status: "pending" },
      { label: "Check DB access levels", status: "pending" },
      { label: "Flag anomalies", status: "pending" },
      { label: "Generate report", status: "pending" },
    ],
  },
  {
    id: "agent-3",
    title: "Backup Recovery Test",
    description:
      "Initiate automated backup restoration test on staging environment. Verify data integrity and recovery time objective (RTO).",
    controlRef: "DORA Art. 12",
    status: "running",
    steps: [
      {
        label: "Locate latest backup",
        status: "completed",
        detail: "Backup from 2026-03-30 02:00 UTC",
      },
      { label: "Restore to staging", status: "completed", detail: "Restored 2.3GB in 47s" },
      {
        label: "Verify data integrity",
        status: "running",
        detail: "Checking row counts and checksums...",
      },
      { label: "Measure RTO/RPO", status: "pending" },
      { label: "Generate DR evidence", status: "pending" },
    ],
  },
  {
    id: "agent-4",
    title: "Network Segmentation Audit",
    description:
      "Verify VPC isolation, security group rules, and network ACLs match documented architecture.",
    controlRef: "ISO 27001 A.8.22",
    status: "verified",
    steps: [
      { label: "Map VPC topology", status: "completed", detail: "3 VPCs, 9 subnets mapped" },
      { label: "Audit security groups", status: "completed", detail: "47 rules evaluated" },
      { label: "Check inter-VPC routing", status: "completed", detail: "No unauthorized peering" },
      {
        label: "Verify documentation match",
        status: "completed",
        detail: "Architecture doc v2.1 matches",
      },
      { label: "Anchor to blockchain", status: "completed", detail: "Anchored at block #891988" },
    ],
    result: {
      finding:
        "Network segmentation matches documented architecture. No unauthorized cross-VPC routes detected. 2 security group rules flagged for review (non-critical).",
      evidenceType: "Network Audit",
      hash: "c4e2a8f1b3d7...9e2f",
      blockHeight: 891988,
      timestamp: "2026-03-28T10:15:00Z",
    },
  },
];

function getStepIcon(status: string) {
  switch (status) {
    case "completed":
      return <CheckCircle2 className="w-3 h-3 text-emerald-500" />;
    case "running":
      return <Loader2 className="w-3 h-3 text-blue-500 animate-spin" />;
    case "pending":
      return <Clock className="w-3 h-3 text-muted-foreground" />;
    default:
      return <Clock className="w-3 h-3 text-muted-foreground" />;
  }
}

function getTaskStatusBadge(status: string) {
  switch (status) {
    case "verified":
      return (
        <Badge
          variant="outline"
          className="text-[10px] bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
        >
          <Anchor className="w-2.5 h-2.5 mr-1" />
          Verified & Anchored
        </Badge>
      );
    case "completed":
      return (
        <Badge
          variant="outline"
          className="text-[10px] bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        >
          <CheckCircle2 className="w-2.5 h-2.5 mr-1" />
          Completed
        </Badge>
      );
    case "running":
      return (
        <Badge
          variant="outline"
          className="text-[10px] bg-violet-50 dark:bg-violet-950/30 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800"
        >
          <Loader2 className="w-2.5 h-2.5 mr-1 animate-spin" />
          Running
        </Badge>
      );
    case "ready":
      return (
        <Badge variant="outline" className="text-[10px]">
          <Play className="w-2.5 h-2.5 mr-1" />
          Ready
        </Badge>
      );
    default:
      return null;
  }
}

export function AgenticEvidenceCard() {
  const [tasks, setTasks] = useState(AGENT_TASKS);
  const [expandedTask, setExpandedTask] = useState<string | null>(null);

  const completedCount = tasks.filter(
    (t) => t.status === "completed" || t.status === "verified",
  ).length;
  const runningCount = tasks.filter((t) => t.status === "running").length;

  const handleRunTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: "running" as const,
              steps: t.steps.map((s, i) => (i === 0 ? { ...s, status: "running" as const } : s)),
            }
          : t,
      ),
    );
  };

  return (
    <Card className="overflow-hidden rounded-2xl" data-testid="card-agentic-evidence">
      <CardHeader className="pb-3 border-b bg-gradient-to-r from-blue-50/50 to-indigo-50/30 dark:from-blue-950/20 dark:to-indigo-950/10">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Bot className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            AI Evidence Agents
            <Badge variant="outline" className="text-[10px] font-normal ml-1">
              Agentic Retrieval
            </Badge>
          </CardTitle>
        </div>
        <div className="flex items-center gap-4 mt-2 text-xs">
          <span className="text-muted-foreground">
            <strong className="text-emerald-600 dark:text-emerald-400">{completedCount}</strong>{" "}
            verifications complete
          </span>
          {runningCount > 0 && (
            <span className="text-muted-foreground">
              <strong className="text-blue-600 dark:text-blue-400">{runningCount}</strong> running
              now
            </span>
          )}
          <span className="text-muted-foreground">
            <strong>{tasks.length}</strong> total tasks configured
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-3 space-y-2">
        {tasks.map((task) => {
          const isExpanded = expandedTask === task.id;
          const completedSteps = task.steps.filter((s) => s.status === "completed").length;

          return (
            <div
              key={task.id}
              className={cn(
                "p-3 rounded-xl border cursor-pointer transition-all hover:border-primary/20",
                isExpanded && "border-primary/30 bg-muted/20",
              )}
              onClick={() => setExpandedTask(isExpanded ? null : task.id)}
              data-testid={`agent-task-${task.id}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{task.title}</span>
                    {getTaskStatusBadge(task.status)}
                    <Badge variant="outline" className="text-[9px] font-mono">
                      {task.controlRef}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{task.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          task.status === "verified" || task.status === "completed"
                            ? "bg-emerald-500"
                            : "bg-blue-500",
                        )}
                        style={{ width: `${(completedSteps / task.steps.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-muted-foreground font-medium">
                      {completedSteps}/{task.steps.length}
                    </span>
                  </div>
                </div>
                {task.status === "ready" && (
                  <Button
                    size="sm"
                    variant="default"
                    className="h-7 text-xs px-3 shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRunTask(task.id);
                    }}
                    data-testid={`button-run-${task.id}`}
                  >
                    <Play className="w-3 h-3 mr-1" />
                    Run
                  </Button>
                )}
              </div>

              {isExpanded && (
                <div className="mt-3 pt-3 border-t space-y-3">
                  <div className="space-y-1.5">
                    {task.steps.map((step, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        {getStepIcon(step.status)}
                        <span
                          className={cn(
                            step.status === "completed"
                              ? "text-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          {step.label}
                        </span>
                        {step.detail && (
                          <span className="text-[10px] text-muted-foreground ml-auto">
                            {step.detail}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {task.result && (
                    <div className="p-2.5 rounded-lg bg-muted/50 border space-y-2">
                      <p className="text-xs font-medium flex items-center gap-1.5 text-primary">
                        <Terminal className="w-3.5 h-3.5" />
                        Agent Finding
                      </p>
                      <p className="text-xs text-muted-foreground">{task.result.finding}</p>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground pt-1 border-t">
                        {task.result.hash && (
                          <span className="flex items-center gap-1 font-mono">
                            <Lock className="w-2.5 h-2.5" />
                            {task.result.hash}
                          </span>
                        )}
                        {task.result.blockHeight && (
                          <span className="flex items-center gap-1">
                            <Anchor className="w-2.5 h-2.5" />
                            Block #{task.result.blockHeight}
                          </span>
                        )}
                      </div>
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
