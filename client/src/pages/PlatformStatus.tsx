import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Activity,
  ChevronDown,
  ChevronUp,
  Wrench,
  Shield,
  Zap,
  Server,
  Brain,
  Link2,
  Bell,
  Globe,
} from "lucide-react";

const SERVICE_GROUP_CONFIG: Record<string, { label: string; icon: any; color: string }> = {
  core: { label: "Core Services", icon: Shield, color: "text-blue-500" },
  automation: { label: "Automation & Processing", icon: Zap, color: "text-amber-500" },
  blockchain: { label: "Blockchain Services", icon: Link2, color: "text-purple-500" },
  infrastructure: { label: "Infrastructure", icon: Server, color: "text-green-500" },
  ai: { label: "AI & Analytics", icon: Brain, color: "text-cyan-500" },
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string; icon: any }> =
  {
    operational: {
      label: "Operational",
      color: "text-emerald-600",
      bgColor: "bg-emerald-500",
      icon: CheckCircle2,
    },
    degraded: {
      label: "Degraded",
      color: "text-amber-600",
      bgColor: "bg-amber-500",
      icon: AlertTriangle,
    },
    outage: { label: "Outage", color: "text-red-600", bgColor: "bg-red-500", icon: XCircle },
    major_outage: {
      label: "Major Outage",
      color: "text-red-700",
      bgColor: "bg-red-600",
      icon: XCircle,
    },
    investigating: {
      label: "Investigating",
      color: "text-amber-600",
      bgColor: "bg-amber-500",
      icon: AlertTriangle,
    },
  };

const INCIDENT_STATUS_CONFIG: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  investigating: { label: "Investigating", variant: "destructive" },
  identified: { label: "Identified", variant: "default" },
  monitoring: { label: "Monitoring", variant: "secondary" },
  resolved: { label: "Resolved", variant: "outline" },
};

function StatusDot({ status }: { status: string }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.operational;
  return (
    <span className="relative flex h-3 w-3">
      {" "}
      {status === "operational" ? null : (
        <span
          className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.bgColor} opacity-75`}
        />
      )}
      <span className={`relative inline-flex rounded-full h-3 w-3 ${config.bgColor}`} />{" "}
    </span>
  );
}

function OverallStatusBanner({ summary }: { summary: any }) {
  const statusConfig = STATUS_CONFIG[summary.overallStatus] || STATUS_CONFIG.operational;
  const StatusIcon = statusConfig.icon;

  return (
    <div
      data-testid="status-banner"
      className={`rounded-lg border p-6 mb-6 ${
        summary.overallStatus === "operational"
          ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800"
          : summary.overallStatus === "degraded" || summary.overallStatus === "investigating"
            ? "bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800"
            : "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800"
      }`}
    >
      {" "}
      <div className="flex items-center gap-3">
        {" "}
        <StatusIcon className={`h-8 w-8 ${statusConfig.color}`} />{" "}
        <div>
          {" "}
          <h2 className={`text-xl font-semibold ${statusConfig.color}`}>
            {" "}
            {summary.overallStatus === "operational"
              ? "All Systems Operational"
              : summary.overallStatus === "degraded"
                ? "Degraded Performance"
                : summary.overallStatus === "investigating"
                  ? "Investigating Issues"
                  : "Service Disruption"}
          </h2>{" "}
          <p className="text-sm text-muted-foreground mt-1">
            {" "}
            {summary.operationalCount} of {summary.totalServices} services operational
            {summary.activeIncidents > 0 &&
              ` · ${summary.activeIncidents} active incident${summary.activeIncidents > 1 ? "s" : ""}`}
          </p>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}

function ServiceCard({ service }: { service: any }) {
  const statusConfig = STATUS_CONFIG[service.status] || STATUS_CONFIG.operational;

  return (
    <div
      data-testid={`service-card-${service.id}`}
      className="flex items-center justify-between py-3 px-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
    >
      {" "}
      <div className="flex items-center gap-3">
        {" "}
        <StatusDot status={service.status} />{" "}
        <div>
          {" "}
          <p className="font-medium text-sm">{service.serviceName}</p>{" "}
          <p className="text-xs text-muted-foreground">{service.statusMessage}</p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="flex items-center gap-3">
        {" "}
        {service.latencyMs && (
          <span className="text-xs text-muted-foreground">{service.latencyMs}ms</span>
        )}
        <Badge variant="outline" className={`text-xs ${statusConfig.color}`}>
          {" "}
          {statusConfig.label}
        </Badge>{" "}
      </div>{" "}
    </div>
  );
}

function IncidentCard({ incident }: { incident: any }) {
  const [expanded, setExpanded] = useState(false);
  const statusConfig =
    INCIDENT_STATUS_CONFIG[incident.status] || INCIDENT_STATUS_CONFIG.investigating;
  const updates = incident.updates || [];

  return (
    <Card data-testid={`incident-card-${incident.id}`} className="mb-3">
      {" "}
      <CardHeader className="pb-2 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        {" "}
        <div className="flex items-center justify-between">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>{" "}
            <CardTitle className="text-base">{incident.title}</CardTitle>{" "}
          </div>{" "}
          <Button
            variant="ghost"
            size="sm"
            data-testid={`toggle-incident-${incident.id}`}
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
          >
            {" "}
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>{" "}
        </div>{" "}
        <CardDescription className="text-sm">{incident.description}</CardDescription>{" "}
        <div className="flex items-center gap-2 mt-1">
          {" "}
          <Clock className="h-3 w-3 text-muted-foreground" />{" "}
          <span className="text-xs text-muted-foreground">
            {" "}
            {new Date(incident.startedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>{" "}
          {(incident.affectedServices || []).length > 0 && (
            <>
              {" "}
              <span className="text-xs text-muted-foreground">·</span>{" "}
              <span className="text-xs text-muted-foreground">
                {" "}
                Affected: {(incident.affectedServices || []).join(", ")}
              </span>{" "}
            </>
          )}
        </div>{" "}
      </CardHeader>{" "}
      {expanded && updates.length > 0 && (
        <CardContent className="pt-2">
          {" "}
          <div className="border-l-2 border-muted pl-4 space-y-3">
            {" "}
            {updates.map((update: any, idx: number) => (
              <div key={idx} className="relative">
                {" "}
                <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-muted-foreground/50" />{" "}
                <p className="text-xs text-muted-foreground">
                  {" "}
                  {new Date(update.timestamp).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {" · "}
                  <Badge variant="outline" className="text-xs ml-1">
                    {update.status}
                  </Badge>{" "}
                </p>{" "}
                <p className="text-sm mt-1">{update.message}</p>{" "}
              </div>
            ))}
          </div>{" "}
        </CardContent>
      )}
    </Card>
  );
}

function MaintenanceCard({ maintenance }: { maintenance: any }) {
  return (
    <Card data-testid={`maintenance-card-${maintenance.id}`} className="mb-3">
      {" "}
      <CardHeader className="pb-2">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <Wrench className="h-4 w-4 text-blue-500" />{" "}
          <CardTitle className="text-base">{maintenance.title}</CardTitle>{" "}
          <Badge variant="secondary" className="ml-auto">
            {maintenance.status}
          </Badge>{" "}
        </div>{" "}
        <CardDescription>{maintenance.description}</CardDescription>{" "}
        <div className="flex items-center gap-2 mt-1">
          {" "}
          <Clock className="h-3 w-3 text-muted-foreground" />{" "}
          <span className="text-xs text-muted-foreground">
            {" "}
            {new Date(maintenance.scheduledStart).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
            {" - "}
            {new Date(maintenance.scheduledEnd).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>{" "}
        </div>{" "}
      </CardHeader>{" "}
    </Card>
  );
}

export default function PlatformStatus() {
  const {
    data: summaryResp,
    isLoading: summaryLoading,
    isError: isErrorSummary,
  } = useQuery({ queryKey: ["/api/platform-status/summary"], staleTime: 60 * 1000 });
  const {
    data: servicesResp,
    isLoading: servicesLoading,
    isError: isErrorServices,
  } = useQuery({ queryKey: ["/api/platform-status/services"], staleTime: 60 * 1000 });
  const {
    data: incidentsResp,
    isLoading: incidentsLoading,
    isError: isErrorIncidents,
  } = useQuery({ queryKey: ["/api/platform-status/incidents"], staleTime: 60 * 1000 });
  const {
    data: maintenanceResp,
    isLoading: maintenanceLoading,
    isError: isErrorMaintenance,
  } = useQuery({ queryKey: ["/api/platform-status/maintenance"], staleTime: 60 * 1000 });

  const summary = (summaryResp as any)?.data;
  const services = (servicesResp as any)?.data || [];
  const incidents = (incidentsResp as any)?.data || [];
  const maintenance = (maintenanceResp as any)?.data || [];

  const groupedServices: Record<string, any[]> = {};
  services.forEach((svc: any) => {
    const group = svc.serviceGroup || "core";
    if (!groupedServices[group]) groupedServices[group] = [];
    groupedServices[group].push(svc);
  });

  const isLoading = summaryLoading || servicesLoading;

  return (
    <div className="container mx-auto max-w-5xl py-8 px-4" data-testid="platform-status-page">
      {" "}
      <div className="flex items-center gap-3 mb-6">
        {" "}
        <Activity className="h-7 w-7 text-primary" />{" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight">Platform Status</h1>{" "}
          <p className="text-muted-foreground text-sm">
            Real-time health and availability of Halogate
          </p>{" "}
        </div>{" "}
      </div>{" "}
      {isLoading ? (
        <div className="space-y-4">
          {" "}
          <Skeleton className="h-24 w-full" /> <Skeleton className="h-40 w-full" />{" "}
          <Skeleton className="h-40 w-full" />{" "}
        </div>
      ) : (
        <>
          {" "}
          {summary && <OverallStatusBanner summary={summary} />}
          <div className="space-y-6 mb-8">
            {" "}
            {Object.entries(groupedServices).map(([group, svcs]) => {
              const config = SERVICE_GROUP_CONFIG[group] || {
                label: group,
                icon: Server,
                color: "text-gray-500",
              };
              const GroupIcon = config.icon;
              return (
                <div key={group}>
                  {" "}
                  <div className="flex items-center gap-2 mb-3">
                    {" "}
                    <GroupIcon className={`h-5 w-5 ${config.color}`} />{" "}
                    <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                      {config.label}
                    </h3>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    {(svcs as any[]).map((svc: any) => (
                      <ServiceCard key={svc.id} service={svc} />
                    ))}
                  </div>{" "}
                </div>
              );
            })}
          </div>{" "}
          {maintenance.length > 0 && (
            <div className="mb-8">
              {" "}
              <div className="flex items-center gap-2 mb-4">
                {" "}
                <Wrench className="h-5 w-5 text-blue-500" />{" "}
                <h3 className="text-lg font-semibold">Scheduled Maintenance</h3>{" "}
              </div>{" "}
              {maintenance.map((m: any) => (
                <MaintenanceCard key={m.id} maintenance={m} />
              ))}
            </div>
          )}
          <div className="mb-8">
            {" "}
            <div className="flex items-center gap-2 mb-4">
              {" "}
              <Bell className="h-5 w-5 text-amber-500" />{" "}
              <h3 className="text-lg font-semibold">Recent Incidents</h3>{" "}
              <span className="text-xs text-muted-foreground">(Last 30 days)</span>{" "}
            </div>{" "}
            {incidentsLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : incidents.length === 0 ? (
              <Card>
                {" "}
                <CardContent className="py-8 text-center">
                  {" "}
                  <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-3" />{" "}
                  <p className="text-sm text-muted-foreground">
                    No incidents reported in the last 30 days
                  </p>{" "}
                </CardContent>{" "}
              </Card>
            ) : (
              incidents.map((incident: any) => (
                <IncidentCard key={incident.id} incident={incident} />
              ))
            )}
          </div>{" "}
        </>
      )}
    </div>
  );
}
