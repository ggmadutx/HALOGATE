import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Activity,
  CheckCircle2,
  Clock,
  Link2,
  UserPlus,
  Settings,
  FileText,
  Shield,
  ChevronRight,
  Anchor,
  ThumbsUp,
  Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PulseEvent {
  id: string;
  source: string;
  sourceIcon: string;
  eventType:
    | "employee_joined"
    | "config_change"
    | "new_processor"
    | "policy_update"
    | "access_change";
  title: string;
  description: string;
  draftedEvidence: {
    title: string;
    type: string;
    status: "drafted" | "approved" | "anchored";
  };
  detectedAt: string;
  confidence: number;
}

const PULSE_EVENTS: PulseEvent[] = [
  {
    id: "pulse-1",
    source: "BambooHR",
    sourceIcon: "HRIS",
    eventType: "employee_joined",
    title: "New employee onboarding detected",
    description: "John Doe joined Engineering as Senior Developer. Access provisioning initiated.",
    draftedEvidence: {
      title: "Access Review Evidence - John Doe Onboarding",
      type: "Access Review",
      status: "drafted",
    },
    detectedAt: "12 min ago",
    confidence: 98,
  },
  {
    id: "pulse-2",
    source: "AWS CloudTrail",
    sourceIcon: "Cloud",
    eventType: "config_change",
    title: "S3 bucket policy modified",
    description:
      "Production data bucket 'hg-prod-data' access policy updated. Public access block remains enabled.",
    draftedEvidence: {
      title: "Configuration Compliance Check - S3 Policy Change",
      type: "Config Audit",
      status: "approved",
    },
    detectedAt: "1 hour ago",
    confidence: 95,
  },
  {
    id: "pulse-3",
    source: "Vendor Portal",
    sourceIcon: "Vendor",
    eventType: "new_processor",
    title: "New sub-processor detected",
    description: "Stripe updated their sub-processor list. New entity: Stripe Payments Canada Ltd.",
    draftedEvidence: {
      title: "Sub-processor Update Notice - Stripe Canada",
      type: "Vendor Assessment",
      status: "drafted",
    },
    detectedAt: "3 hours ago",
    confidence: 87,
  },
  {
    id: "pulse-4",
    source: "GitHub",
    sourceIcon: "DevOps",
    eventType: "policy_update",
    title: "Security policy merged to main",
    description:
      "PR #1247 'Update incident response runbook' merged. Policy version incremented to v3.2.",
    draftedEvidence: {
      title: "Policy Version Control Evidence - Incident Response v3.2",
      type: "Policy Change",
      status: "anchored",
    },
    detectedAt: "6 hours ago",
    confidence: 99,
  },
  {
    id: "pulse-5",
    source: "Okta SSO",
    sourceIcon: "IAM",
    eventType: "access_change",
    title: "Privileged access escalation",
    description:
      "Maria Santos granted admin access to production database. Requires manager approval within 48h.",
    draftedEvidence: {
      title: "Privileged Access Review - Maria Santos DB Admin",
      type: "Access Review",
      status: "drafted",
    },
    detectedAt: "8 hours ago",
    confidence: 96,
  },
];

function getEventIcon(type: string) {
  switch (type) {
    case "employee_joined":
      return <UserPlus className="w-4 h-4" />;
    case "config_change":
      return <Settings className="w-4 h-4" />;
    case "new_processor":
      return <Link2 className="w-4 h-4" />;
    case "policy_update":
      return <FileText className="w-4 h-4" />;
    case "access_change":
      return <Shield className="w-4 h-4" />;
    default:
      return <Activity className="w-4 h-4" />;
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "anchored":
      return (
        <Badge
          variant="outline"
          className="text-[10px] bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
        >
          <Anchor className="w-2.5 h-2.5 mr-1" />
          Anchored
        </Badge>
      );
    case "approved":
      return (
        <Badge
          variant="outline"
          className="text-[10px] bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        >
          <ThumbsUp className="w-2.5 h-2.5 mr-1" />
          Approved
        </Badge>
      );
    case "drafted":
      return (
        <Badge
          variant="outline"
          className="text-[10px] bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
        >
          <Bot className="w-2.5 h-2.5 mr-1" />
          AI Drafted
        </Badge>
      );
    default:
      return null;
  }
}

export function IntegrationPulseCard() {
  const [events, setEvents] = useState(PULSE_EVENTS);
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);

  const draftedCount = events.filter((e) => e.draftedEvidence.status === "drafted").length;
  const anchoredCount = events.filter((e) => e.draftedEvidence.status === "anchored").length;

  const handleApproveAndAnchor = (eventId: string) => {
    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId
          ? { ...e, draftedEvidence: { ...e.draftedEvidence, status: "anchored" as const } }
          : e,
      ),
    );
  };

  const handleApprove = (eventId: string) => {
    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId
          ? { ...e, draftedEvidence: { ...e.draftedEvidence, status: "approved" as const } }
          : e,
      ),
    );
  };

  return (
    <Card className="overflow-hidden rounded-2xl" data-testid="card-integration-pulse">
      <CardHeader className="pb-3 border-b bg-gradient-to-r from-emerald-50/50 to-teal-50/30 dark:from-emerald-950/20 dark:to-teal-950/10">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Integration Pulse
            <Badge variant="outline" className="text-[10px] font-normal ml-1">
              Zero-UI Harvesting
            </Badge>
          </CardTitle>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
              Live
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-2 text-xs">
          <span className="text-muted-foreground">
            <strong className="text-amber-600 dark:text-amber-400">{draftedCount}</strong> evidence
            items awaiting approval
          </span>
          <span className="text-muted-foreground">
            <strong className="text-emerald-600 dark:text-emerald-400">{anchoredCount}</strong>{" "}
            anchored to blockchain
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-3 space-y-2">
        {events.map((event) => {
          const isExpanded = expandedEvent === event.id;

          return (
            <div
              key={event.id}
              className={cn(
                "p-3 rounded-xl border cursor-pointer transition-all hover:border-primary/20",
                isExpanded && "border-primary/30 bg-muted/20",
              )}
              onClick={() => setExpandedEvent(isExpanded ? null : event.id)}
              data-testid={`pulse-event-${event.id}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 p-1.5 rounded-lg bg-primary/10 text-primary">
                  {getEventIcon(event.eventType)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{event.title}</span>
                    <Badge variant="outline" className="text-[9px] font-mono">
                      {event.source}
                    </Badge>
                    {getStatusBadge(event.draftedEvidence.status)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{event.description}</p>
                  <span className="text-[10px] text-muted-foreground mt-1 block">
                    {event.detectedAt}
                  </span>

                  {isExpanded && (
                    <div className="mt-3 p-2.5 rounded-lg bg-muted/50 border space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
                        <Bot className="w-3.5 h-3.5" />
                        AI-Drafted Evidence
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-medium">{event.draftedEvidence.title}</p>
                          <p className="text-[10px] text-muted-foreground">
                            Type: {event.draftedEvidence.type} | Confidence: {event.confidence}%
                          </p>
                        </div>
                      </div>
                      {event.draftedEvidence.status === "drafted" && (
                        <div className="flex items-center gap-2 pt-1">
                          <Button
                            size="sm"
                            variant="default"
                            className="h-6 text-[10px] px-3"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleApproveAndAnchor(event.id);
                            }}
                            data-testid={`button-approve-anchor-${event.id}`}
                          >
                            <Anchor className="w-3 h-3 mr-1" />
                            Approve & Anchor
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-6 text-[10px] px-3"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleApprove(event.id);
                            }}
                            data-testid={`button-approve-${event.id}`}
                          >
                            <ThumbsUp className="w-3 h-3 mr-1" />
                            Approve Only
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 text-[10px] px-2"
                            data-testid={`button-review-${event.id}`}
                          >
                            Review <ChevronRight className="w-3 h-3 ml-0.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
