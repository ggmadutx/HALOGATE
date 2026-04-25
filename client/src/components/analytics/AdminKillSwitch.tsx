import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Power,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Bot,
  Shield,
  Zap,
  Globe,
  Lock,
  ToggleLeft,
  ToggleRight,
  AlertOctagon,
} from "lucide-react";
import { AffirmationModal } from "@/components/dashboard/AffirmationModal";
import { apiRequest } from "@/lib/queryClient";

export interface AgentCapability {
  id: string;
  agentName: string;
  capability: string;
  category: "ai-agent" | "feature" | "integration";
  status: "active" | "disabled" | "throttled" | "kill-switched";
  tier: "all" | "enterprise" | "professional" | "starter";
  regions: string[];
  lastIncident: string | null;
  healthScore: number;
  tenantsAffected: number;
  description: string;
}

export const AGENT_CAPABILITIES: AgentCapability[] = [
  {
    id: "cap-001",
    agentName: "Data Discovery Agent",
    capability: "PII Classification & Scanning",
    category: "ai-agent",
    status: "active",
    tier: "all",
    regions: ["EU", "US", "Africa"],
    lastIncident: null,
    healthScore: 99,
    tenantsAffected: 0,
    description:
      "Automated PII detection and classification across data stores. Uses Halo-Classify-7B model.",
  },
  {
    id: "cap-002",
    agentName: "Policy Synthesis Agent",
    capability: "AI-Powered Policy Drafting",
    category: "ai-agent",
    status: "active",
    tier: "professional",
    regions: ["EU", "US", "Africa"],
    lastIncident: "2026-03-28T14:00:00Z",
    healthScore: 94,
    tenantsAffected: 0,
    description:
      "Generates context-aware policies based on data inventory and integrations. Uses Halo-Draft-13B model.",
  },
  {
    id: "cap-003",
    agentName: "Auto-Mapping Agent",
    capability: "Cross-Framework Control Mapping",
    category: "ai-agent",
    status: "throttled",
    tier: "enterprise",
    regions: ["EU", "US", "Africa"],
    lastIncident: "2026-03-30T10:00:00Z",
    healthScore: 87,
    tenantsAffected: 2,
    description:
      "Semantic mapping of controls across 8 regulatory frameworks. Rate-limited after confidence drift detected.",
  },
  {
    id: "cap-004",
    agentName: "ZK Attestation Engine",
    capability: "Zero-Knowledge Compliance Proofs",
    category: "feature",
    status: "active",
    tier: "enterprise",
    regions: ["EU"],
    lastIncident: null,
    healthScore: 98,
    tenantsAffected: 0,
    description:
      "Privacy-preserving compliance verification using ZK proofs. Restricted to EU jurisdictions per regulatory guidance.",
  },
  {
    id: "cap-005",
    agentName: "Travel Rule Engine",
    capability: "FATF Travel Rule Compliance",
    category: "feature",
    status: "active",
    tier: "enterprise",
    regions: ["EU", "US"],
    lastIncident: null,
    healthScore: 96,
    tenantsAffected: 0,
    description:
      "VASP-to-VASP information exchange for crypto transfers. Available in jurisdictions with FATF Travel Rule adoption.",
  },
  {
    id: "cap-006",
    agentName: "Evidence Sourcing Agent",
    capability: "Agentic Evidence Collection",
    category: "ai-agent",
    status: "kill-switched",
    tier: "all",
    regions: ["EU", "US", "Africa"],
    lastIncident: "2026-03-30T09:15:00Z",
    healthScore: 42,
    tenantsAffected: 12,
    description:
      "KILL-SWITCHED: Agent was generating evidence with incorrect AWS Config API responses. All tenants reverted to manual evidence collection pending investigation.",
  },
  {
    id: "cap-007",
    agentName: "Adversarial Auditor Agent",
    capability: "Dual-Stage Validation Review",
    category: "ai-agent",
    status: "active",
    tier: "professional",
    regions: ["EU", "US", "Africa"],
    lastIncident: null,
    healthScore: 97,
    tenantsAffected: 0,
    description:
      "Adversarial agent that reviews primary agent outputs for regulatory conflicts. Critical for V&V pipeline integrity.",
  },
  {
    id: "cap-008",
    agentName: "Vendor Risk Agent",
    capability: "Third-Party Risk Assessment",
    category: "ai-agent",
    status: "active",
    tier: "professional",
    regions: ["EU", "US", "Africa"],
    lastIncident: "2026-03-25T16:00:00Z",
    healthScore: 92,
    tenantsAffected: 0,
    description:
      "Automated vendor due diligence and risk scoring with DORA Art.28 ICT third-party monitoring.",
  },
];

const statusConfig = (s: AgentCapability["status"]) => {
  const m: Record<string, { label: string; cls: string; icon: typeof CheckCircle2 }> = {
    active: {
      label: "Active",
      cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
      icon: CheckCircle2,
    },
    disabled: {
      label: "Disabled",
      cls: "bg-gray-500/10 text-gray-500 border-gray-500/30",
      icon: XCircle,
    },
    throttled: {
      label: "Throttled",
      cls: "bg-amber-500/10 text-amber-600 border-amber-500/30",
      icon: AlertTriangle,
    },
    "kill-switched": {
      label: "Kill-Switched",
      cls: "bg-red-500/10 text-red-600 border-red-500/30",
      icon: AlertOctagon,
    },
  };
  return m[s];
};

export function AdminKillSwitchCard() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [toggledItems, setToggledItems] = useState<
    Map<string, "active" | "disabled" | "throttled" | "kill-switched">
  >(new Map());
  const [pendingAction, setPendingAction] = useState<{
    id: string;
    status: "active" | "disabled" | "throttled" | "kill-switched";
    name: string;
  } | null>(null);

  const getStatus = (item: AgentCapability) => toggledItems.get(item.id) || item.status;

  const activeCount = AGENT_CAPABILITIES.filter((c) => getStatus(c) === "active").length;
  const killSwitchedCount = AGENT_CAPABILITIES.filter(
    (c) => getStatus(c) === "kill-switched",
  ).length;
  const throttledCount = AGENT_CAPABILITIES.filter((c) => getStatus(c) === "throttled").length;

  const handleToggle = (
    id: string,
    newStatus: "active" | "disabled" | "throttled" | "kill-switched",
  ) => {
    const item = AGENT_CAPABILITIES.find((c) => c.id === id);
    if (!item) return;

    if (newStatus === "disabled" || newStatus === "kill-switched") {
      setPendingAction({ id, status: newStatus, name: item.agentName });
      return;
    }

    executeToggle(id, newStatus);
  };

  const executeToggle = async (id: string, newStatus: string) => {
    setToggledItems((prev) =>
      new Map(prev).set(id, newStatus as "active" | "disabled" | "throttled" | "kill-switched"),
    );

    if (newStatus === "disabled" || newStatus === "kill-switched") {
      // Record liability transfer event
      try {
        await apiRequest("POST", "/api/audit/logs", {
          action: "LIABILITY_TRANSFER",
          details: {
            capabilityId: id,
            newStatus: newStatus,
            affirmed: true,
            timestamp: new Date().toISOString(),
          },
        });
      } catch (err) {
        console.error("Failed to record liability transfer:", err);
      }
    }
  };

  return (
    <Card data-testid="card-admin-kill-switch">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-red-500/10">
              <Power className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Kill Switch & Global Throttling</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                Granular feature flagging — toggle capabilities by tier, region, or agent. Emergency
                kill switch for hallucinating agents.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 gap-1 text-[10px]"
            >
              <CheckCircle2 className="h-3 w-3" /> {activeCount} Active
            </Badge>
            {throttledCount > 0 && (
              <Badge
                variant="outline"
                className="bg-amber-500/10 text-amber-600 border-amber-500/30 gap-1 text-[10px]"
              >
                <AlertTriangle className="h-3 w-3" /> {throttledCount} Throttled
              </Badge>
            )}
            {killSwitchedCount > 0 && (
              <Badge variant="destructive" className="gap-1 text-[10px]">
                <AlertOctagon className="h-3 w-3" /> {killSwitchedCount} Kill-Switched
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="rounded-lg border bg-red-500/5 p-3 flex items-start gap-2"
          data-testid="banner-kill-switch"
        >
          <AlertOctagon className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Emergency Agent Control:</span> If an AI
            agent starts hallucinating in a specific module, the Kill Switch disables that agent
            skill across all tenants without taking down the entire platform. Feature flags control
            capability access by subscription tier and regional legality.
          </p>
        </div>

        <div className="space-y-2">
          {AGENT_CAPABILITIES.map((cap) => {
            const isExpanded = expanded === cap.id;
            const currentStatus = getStatus(cap);
            const sc = statusConfig(currentStatus);
            const StatusIcon = sc.icon;
            return (
              <div
                key={cap.id}
                className={`rounded-lg border bg-card ${currentStatus === "kill-switched" ? "border-red-500/40" : ""}`}
                data-testid={`capability-${cap.id}`}
              >
                <button
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : cap.id)}
                  data-testid={`button-expand-${cap.id}`}
                >
                  <StatusIcon
                    className={`h-4 w-4 shrink-0 ${sc.cls.includes("emerald") ? "text-emerald-500" : sc.cls.includes("red") ? "text-red-500" : sc.cls.includes("amber") ? "text-amber-500" : "text-gray-500"}`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{cap.agentName}</p>
                    <p className="text-xs text-muted-foreground">{cap.capability}</p>
                  </div>
                  <Badge variant="outline" className={`${sc.cls} text-[10px]`}>
                    {sc.label}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {cap.tier}
                  </Badge>
                  <div className="flex gap-0.5">
                    {cap.regions.map((r) => (
                      <Badge key={r} variant="outline" className="text-[9px] px-1">
                        {r}
                      </Badge>
                    ))}
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t p-3 space-y-3 bg-muted/10">
                    <p className="text-[11px] text-muted-foreground">{cap.description}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
                      <div className="rounded-lg border p-2 bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Health Score</p>
                        <p
                          className={`text-sm font-bold ${cap.healthScore >= 90 ? "text-emerald-600" : cap.healthScore >= 70 ? "text-amber-600" : "text-red-600"}`}
                        >
                          {cap.healthScore}%
                        </p>
                      </div>
                      <div className="rounded-lg border p-2 bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Category</p>
                        <p className="text-xs font-medium">{cap.category}</p>
                      </div>
                      <div className="rounded-lg border p-2 bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Tenants Affected</p>
                        <p
                          className={`text-sm font-bold ${cap.tenantsAffected > 0 ? "text-red-600" : "text-emerald-600"}`}
                        >
                          {cap.tenantsAffected}
                        </p>
                      </div>
                      <div className="rounded-lg border p-2 bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Last Incident</p>
                        <p className="text-xs">
                          {cap.lastIncident
                            ? new Date(cap.lastIncident).toLocaleDateString()
                            : "None"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-semibold text-muted-foreground">
                        Controls:
                      </span>
                      {currentStatus !== "active" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1 border-emerald-500/30 text-emerald-600"
                          onClick={() => handleToggle(cap.id, "active")}
                          data-testid={`button-activate-${cap.id}`}
                        >
                          <ToggleRight className="h-3 w-3" /> Activate
                        </Button>
                      )}
                      {currentStatus !== "throttled" && currentStatus !== "kill-switched" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1 border-amber-500/30 text-amber-600"
                          onClick={() => handleToggle(cap.id, "throttled")}
                          data-testid={`button-throttle-${cap.id}`}
                        >
                          <AlertTriangle className="h-3 w-3" /> Throttle
                        </Button>
                      )}
                      {currentStatus !== "disabled" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1 border-gray-500/30 text-gray-600"
                          onClick={() => handleToggle(cap.id, "disabled")}
                          data-testid={`button-disable-${cap.id}`}
                        >
                          <ToggleLeft className="h-3 w-3" /> Disable
                        </Button>
                      )}
                      {currentStatus !== "kill-switched" && (
                        <Button
                          size="sm"
                          variant="destructive"
                          className="h-7 text-xs gap-1"
                          onClick={() => handleToggle(cap.id, "kill-switched")}
                          data-testid={`button-kill-switch-${cap.id}`}
                        >
                          <Power className="h-3 w-3" /> Kill Switch
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>

      {pendingAction && (
        <AffirmationModal
          open={!!pendingAction}
          onClose={() => setPendingAction(null)}
          onConfirm={() => {
            executeToggle(pendingAction.id, pendingAction.status);
            setPendingAction(null);
          }}
          moduleName={pendingAction.name}
        />
      )}
    </Card>
  );
}
