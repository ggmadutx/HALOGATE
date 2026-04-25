import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Eye,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Send,
  Shield,
  RefreshCw,
  ChevronRight,
  Users,
  FileCheck,
  Lock,
  Server,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MonitoringEvent {
  id: string;
  type:
    | "policy_unsigned"
    | "access_review"
    | "config_drift"
    | "cert_expiry"
    | "training_overdue"
    | "vendor_review";
  title: string;
  description: string;
  severity: "info" | "warning" | "critical";
  detectedAt: string;
  source: string;
  autoAction?: string;
  autoActionStatus?: "pending" | "sent" | "completed";
  controlRef?: string;
}

const MOCK_EVENTS: MonitoringEvent[] = [
  {
    id: "ccm-1",
    type: "policy_unsigned",
    title: "Acceptable Use Policy not signed",
    description:
      "New developer Sarah Chen (Engineering) has not signed the AUP within 24 hours of onboarding.",
    severity: "warning",
    detectedAt: "2 hours ago",
    source: "HRIS Integration",
    autoAction: "Pre-drafted email sent to sarah.chen@company.com with AUP signing link",
    autoActionStatus: "sent",
    controlRef: "ISO 27001 A.5.10",
  },
  {
    id: "ccm-2",
    type: "config_drift",
    title: "Encryption at rest disabled on staging DB",
    description:
      "AWS RDS instance 'staging-primary' has encryption at rest disabled, deviating from baseline configuration.",
    severity: "critical",
    detectedAt: "45 min ago",
    source: "AWS CloudTrail",
    autoAction: "Incident ticket auto-created. Infra team notified via Slack #security-alerts",
    autoActionStatus: "completed",
    controlRef: "DORA Art. 9(2)",
  },
  {
    id: "ccm-3",
    type: "cert_expiry",
    title: "TLS certificate expiring in 14 days",
    description: "Wildcard certificate for *.api.halogate.io expires on April 13, 2026.",
    severity: "warning",
    detectedAt: "1 day ago",
    source: "Certificate Monitor",
    autoAction: "Auto-renewal initiated via Let's Encrypt. Verification pending.",
    autoActionStatus: "pending",
    controlRef: "ISO 27001 A.8.24",
  },
  {
    id: "ccm-4",
    type: "access_review",
    title: "Quarterly access review due",
    description:
      "12 users with elevated privileges require access certification. 3 have inactive accounts (>90 days).",
    severity: "info",
    detectedAt: "3 days ago",
    source: "SSO/IAM Monitor",
    autoAction: "Access review campaign auto-generated. Managers notified.",
    autoActionStatus: "sent",
    controlRef: "GDPR Art. 32(1)(b)",
  },
  {
    id: "ccm-5",
    type: "training_overdue",
    title: "Security awareness training overdue",
    description:
      "5 employees have not completed mandatory Q1 security training. Deadline was March 15.",
    severity: "warning",
    detectedAt: "5 days ago",
    source: "Training Platform",
    autoAction: "Escalation email sent to department managers. 2nd reminder scheduled.",
    autoActionStatus: "sent",
    controlRef: "ISO 27001 A.6.3",
  },
  {
    id: "ccm-6",
    type: "vendor_review",
    title: "Vendor DPA renewal needed",
    description:
      "Data Processing Agreement with CloudFlare expires in 30 days. Sub-processor list requires update.",
    severity: "info",
    detectedAt: "1 week ago",
    source: "Vendor Monitor",
    autoAction: "DPA renewal draft prepared. Legal team notified for review.",
    autoActionStatus: "pending",
    controlRef: "GDPR Art. 28(3)",
  },
];

function getSeverityStyles(severity: string) {
  switch (severity) {
    case "critical":
      return {
        badge:
          "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300 border-red-200 dark:border-red-800",
        icon: "text-red-500",
        dot: "bg-red-500",
      };
    case "warning":
      return {
        badge:
          "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800",
        icon: "text-amber-500",
        dot: "bg-amber-500",
      };
    default:
      return {
        badge:
          "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-800",
        icon: "text-blue-500",
        dot: "bg-blue-500",
      };
  }
}

function getTypeIcon(type: string) {
  switch (type) {
    case "policy_unsigned":
      return <FileCheck className="w-4 h-4" />;
    case "access_review":
      return <Users className="w-4 h-4" />;
    case "config_drift":
      return <Server className="w-4 h-4" />;
    case "cert_expiry":
      return <Lock className="w-4 h-4" />;
    case "training_overdue":
      return <Users className="w-4 h-4" />;
    case "vendor_review":
      return <Shield className="w-4 h-4" />;
    default:
      return <Eye className="w-4 h-4" />;
  }
}

function getActionStatusBadge(status?: string) {
  switch (status) {
    case "completed":
      return (
        <Badge
          variant="outline"
          className="text-[10px] bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
        >
          <CheckCircle2 className="w-2.5 h-2.5 mr-1" />
          Auto-resolved
        </Badge>
      );
    case "sent":
      return (
        <Badge
          variant="outline"
          className="text-[10px] bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        >
          <Send className="w-2.5 h-2.5 mr-1" />
          Action sent
        </Badge>
      );
    case "pending":
      return (
        <Badge
          variant="outline"
          className="text-[10px] bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
        >
          <Clock className="w-2.5 h-2.5 mr-1" />
          Pending
        </Badge>
      );
    default:
      return null;
  }
}

export function ShadowAuditorCard() {
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);

  const criticalCount = MOCK_EVENTS.filter((e) => e.severity === "critical").length;
  const warningCount = MOCK_EVENTS.filter((e) => e.severity === "warning").length;
  const autoResolvedCount = MOCK_EVENTS.filter((e) => e.autoActionStatus === "completed").length;

  return (
    <Card className="overflow-hidden rounded-2xl" data-testid="card-shadow-auditor">
      <CardHeader className="pb-3 border-b bg-gradient-to-r from-violet-50/50 to-indigo-50/30 dark:from-violet-950/20 dark:to-indigo-950/10">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Eye className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            Shadow Auditor
            <Badge variant="outline" className="text-[10px] font-normal ml-1">
              CCM
            </Badge>
            <Badge variant="secondary" className="text-[10px] font-normal ml-1 opacity-60">
              Demo Data
            </Badge>
          </CardTitle>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                data-testid="button-refresh-ccm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Refresh monitoring</TooltipContent>
          </Tooltip>
        </div>
        <div className="flex items-center gap-4 mt-2">
          <div className="flex items-center gap-1.5 text-xs">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-muted-foreground font-medium">Continuously monitoring</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            {criticalCount > 0 && (
              <span className="text-red-600 dark:text-red-400 font-semibold">
                {criticalCount} critical
              </span>
            )}
            {warningCount > 0 && (
              <span className="text-amber-600 dark:text-amber-400 font-semibold">
                {warningCount} warnings
              </span>
            )}
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {autoResolvedCount} auto-resolved
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-3 space-y-2">
        {MOCK_EVENTS.map((event) => {
          const styles = getSeverityStyles(event.severity);
          const isExpanded = expandedEvent === event.id;

          return (
            <div
              key={event.id}
              className={cn(
                "p-3 rounded-xl border cursor-pointer transition-all hover:border-primary/20",
                isExpanded && "border-primary/30 bg-muted/30",
              )}
              onClick={() => setExpandedEvent(isExpanded ? null : event.id)}
              data-testid={`event-ccm-${event.id}`}
            >
              <div className="flex items-start gap-3">
                <div className={cn("mt-0.5 p-1.5 rounded-lg bg-muted/50", styles.icon)}>
                  {getTypeIcon(event.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{event.title}</span>
                    <Badge variant="outline" className={cn("text-[10px] capitalize", styles.badge)}>
                      {event.severity}
                    </Badge>
                    {getActionStatusBadge(event.autoActionStatus)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                    {event.description}
                  </p>
                  <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground">
                    <span>{event.detectedAt}</span>
                    <span>{event.source}</span>
                    {event.controlRef && (
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0 font-mono">
                        {event.controlRef}
                      </Badge>
                    )}
                  </div>

                  {isExpanded && event.autoAction && (
                    <div className="mt-3 p-2.5 rounded-lg bg-muted/50 border text-xs space-y-2">
                      <div className="flex items-center gap-1.5 font-medium text-primary">
                        <Tooltip>
                          <TooltipTrigger>
                            <Shield className="w-3.5 h-3.5" />
                          </TooltipTrigger>
                          <TooltipContent>Automated response</TooltipContent>
                        </Tooltip>
                        Automated Response
                      </div>
                      <p className="text-muted-foreground">{event.autoAction}</p>
                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-6 text-[10px] px-2"
                          data-testid={`button-review-${event.id}`}
                        >
                          Review <ChevronRight className="w-3 h-3 ml-0.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-[10px] px-2"
                          data-testid={`button-dismiss-${event.id}`}
                        >
                          Acknowledge
                        </Button>
                      </div>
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
