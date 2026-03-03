import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Key,
  Loader2,
  MessageSquare,
  Play,
  RefreshCw,
  Server,
  Shield,
  Sparkles,
  UserPlus,
  Users,
  XCircle,
  Zap,
  Handshake,
  AlertCircle,
  Ticket,
  Calendar,
  ClipboardList,
} from "lucide-react";

interface OperationsStatus {
  readOnlyMode: {
    enabled: boolean;
    enabledAt?: string;
    enabledBy?: string;
    reason?: string;
    allowedPaths: string[];
  };
  services: ServiceKillSwitch[];
  knownIssues: KnownIssue[];
  warmUpStatus: {
    phase: 'cold' | 'warming' | 'warm' | 'hot';
    startedAt: string;
    lastUpdated: string;
    cacheHitRate: number;
    connectionPoolsReady: boolean;
    estimatedWarmupComplete?: string;
  };
  systemHealth: 'healthy' | 'degraded' | 'critical';
  lastUpdated: string;
}

interface ServiceKillSwitch {
  serviceId: string;
  serviceName: string;
  description: string;
  category: 'essential' | 'important' | 'nice-to-have';
  enabled: boolean;
  disabledAt?: string;
  disabledBy?: string;
  reason?: string;
  impactDescription: string;
}

interface KnownIssue {
  id: string;
  title: string;
  description: string;
  workaround?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
  resolvedAt?: string;
  affectedFeatures: string[];
}

interface TenantHealth {
  tenantId: number;
  tenantName: string;
  status: 'healthy' | 'warning' | 'critical';
  requestVolume: number;
  errorRate: number;
  avgLatencyMs: number;
  isThrottled: boolean;
  isEnterpriseExempt: boolean;
  lastCheckedAt: string;
}

interface DemoRequest {
  id: number;
  companyName: string;
  email: string;
  status: string;
  createdAt: string;
}

interface SupportTicket {
  id: number;
  subject: string;
  priority: string;
  status: string;
  createdAt: string;
}

interface PartnerApplication {
  id: number;
  companyName: string;
  status: string;
  createdAt: string;
}

function PlatformHealthArc({ score, isLoading }: { score: number; isLoading: boolean }) {
  const size = 160;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;
  
  const getHealthColor = () => {
    if (score >= 90) return { stroke: "hsl(142 70% 45%)", shadow: "hsl(142 70% 45% / 0.4)", text: "text-emerald-400", label: "Excellent" };
    if (score >= 70) return { stroke: "hsl(38 92% 50%)", shadow: "hsl(38 92% 50% / 0.4)", text: "text-amber-400", label: "Good" };
    if (score >= 50) return { stroke: "hsl(25 95% 53%)", shadow: "hsl(25 95% 53% / 0.4)", text: "text-orange-400", label: "Needs Attention" };
    return { stroke: "hsl(0 84% 60%)", shadow: "hsl(0 84% 60% / 0.4)", text: "text-red-400", label: "Critical" };
  };

  const healthStyle = getHealthColor();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center" style={{ width: size, height: size }}>
        <Skeleton className="rounded-full" style={{ width: size, height: size }} />
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="hsl(var(--muted) / 0.3)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={healthStyle.stroke}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
          style={{
            filter: `drop-shadow(0 0 8px ${healthStyle.shadow})`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-3xl font-bold ${healthStyle.text}`}>{score}%</span>
        <span className="text-xs text-muted-foreground mt-1">{healthStyle.label}</span>
      </div>
    </div>
  );
}

function QueueItem({
  icon: Icon,
  title,
  count,
  urgentCount,
  colorClass,
  href,
  testId,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  count: number;
  urgentCount?: number;
  colorClass: string;
  href: string;
  testId: string;
}) {
  return (
    <Button asChild variant="ghost" className="w-full h-auto p-0" data-testid={testId}>
      <Link href={href}>
        <div
          className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-200 hover-elevate cursor-pointer w-full ${
            urgentCount && urgentCount > 0 ? 'border-amber-500/30 bg-amber-500/5' : 'border-border bg-card/50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${colorClass}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <span className="font-medium text-foreground">{title}</span>
              {urgentCount !== undefined && urgentCount > 0 && (
                <p className="text-xs text-amber-400 flex items-center gap-1 mt-0.5">
                  <AlertCircle className="h-3 w-3" />
                  {urgentCount} urgent
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge 
              variant="outline" 
              className={count > 0 ? "bg-primary/10 text-primary border-primary/30" : "bg-muted/50 text-muted-foreground border-border"}
            >
              {count}
            </Badge>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </Link>
    </Button>
  );
}

function AllClearCelebration() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="relative">
        <div 
          className="absolute inset-0 rounded-full blur-xl opacity-30 bg-emerald-400 animate-pulse"
          style={{ animationDuration: '3s' }}
        />
        <div className="relative p-6 rounded-full bg-emerald-500/20 border border-emerald-500/30">
          <CheckCircle2 className="h-12 w-12 text-emerald-400" />
        </div>
      </div>
      <h3 className="text-xl font-semibold text-foreground mt-6">All Clear</h3>
      <p className="text-muted-foreground mt-2 max-w-xs">
        No pending items require your attention. Platform operating normally.
      </p>
    </div>
  );
}

function QuickActionButton({
  icon: Icon,
  title,
  description,
  href,
  colorClass,
  testId,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  href: string;
  colorClass: string;
  testId: string;
}) {
  return (
    <Button
      variant="ghost"
      asChild
      className={`w-full h-auto flex flex-col items-center gap-3 p-6 rounded-xl transition-all duration-300 group border bg-card/50 border-border`}
      data-testid={testId}
    >
      <Link href={href}>
        <div className={`p-3 rounded-xl transition-all duration-300 group-hover:scale-110 ${colorClass}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        </div>
      </Link>
    </Button>
  );
}

export default function CommandCenterDashboard() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [issuesExpanded, setIssuesExpanded] = useState(false);
  const [tenantDetailsExpanded, setTenantDetailsExpanded] = useState(false);

  const { 
    data: operationsStatus, 
    isLoading: statusLoading, 
    error: statusError 
  } = useQuery<OperationsStatus>({
    queryKey: ['/api/platform/operations/status'],
    refetchInterval: 30000,
  });

  const { 
    data: tenantHealthResponse, 
    isLoading: tenantsLoading, 
  } = useQuery<{ data: TenantHealth[]; pagination: any }>({
    queryKey: ['/api/platform/tenants/health-quick'],
    refetchInterval: 30000,
  });

  const { 
    data: ticketsResponse, 
    isLoading: ticketsLoading, 
  } = useQuery<{ data: SupportTicket[] }>({
    queryKey: ['/api/platform/communications/tickets/open'],
    refetchInterval: 60000,
  });

  const { 
    data: demoRequestsResponse, 
    isLoading: demosLoading, 
  } = useQuery<DemoRequest[]>({
    queryKey: ['/api/demo-requests'],
    refetchInterval: 60000,
  });

  const { 
    data: partnerApplicationsResponse, 
    isLoading: partnersLoading, 
  } = useQuery<{ data: PartnerApplication[] }>({
    queryKey: ['/api/reseller/applications'],
    refetchInterval: 60000,
  });

  const triggerEcosystemSync = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/platform/ecosystem-sync/trigger');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Ecosystem Sync Started",
        description: "Platform synchronization is now running.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/platform/ecosystem-sync/status'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Sync Failed",
        description: error.message || "Failed to start ecosystem sync.",
        variant: "destructive",
      });
    },
  });

  const tenantHealth = tenantHealthResponse?.data || [];
  const tickets = ticketsResponse?.data || [];
  const demoRequests = demoRequestsResponse || [];
  const partnerApplications = partnerApplicationsResponse?.data || [];
  const knownIssues = operationsStatus?.knownIssues || [];

  const criticalTenants = tenantHealth.filter(t => t.status === 'critical').length;
  const warningTenants = tenantHealth.filter(t => t.status === 'warning').length;
  const criticalIssues = knownIssues.filter(i => i.severity === 'critical').length;
  const highIssues = knownIssues.filter(i => i.severity === 'high').length;

  const pendingDemos = Array.isArray(demoRequests) 
    ? demoRequests.filter((d: DemoRequest) => d.status === 'pending').length 
    : 0;
  const pendingPartnerApps = partnerApplications.filter(p => p.status === 'pending').length;
  const openTickets = tickets.filter(t => t.status === 'open' || t.status === 'pending').length;
  const urgentTickets = tickets.filter(t => t.priority === 'high' || t.priority === 'urgent').length;

  const calculateHealthScore = () => {
    let score = 100;
    score -= criticalTenants * 15;
    score -= warningTenants * 5;
    score -= criticalIssues * 20;
    score -= highIssues * 10;
    score -= Math.min(urgentTickets * 5, 20);
    score -= Math.min(pendingDemos * 2, 10);
    return Math.max(0, Math.min(100, score));
  };

  const healthScore = calculateHealthScore();
  const totalPendingItems = openTickets + pendingDemos + criticalIssues + highIssues + pendingPartnerApps + criticalTenants;
  const isAnyLoading = statusLoading || tenantsLoading || ticketsLoading || demosLoading || partnersLoading;

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['/api/platform/operations/status'] });
    queryClient.invalidateQueries({ queryKey: ['/api/platform/tenants/health-quick'] });
    queryClient.invalidateQueries({ queryKey: ['/api/platform/communications/tickets/open'] });
    queryClient.invalidateQueries({ queryKey: ['/api/demo-requests'] });
    queryClient.invalidateQueries({ queryKey: ['/api/reseller/applications'] });
  };

  const systemHealth = operationsStatus?.systemHealth || 'healthy';

  const getSystemStatusBadge = () => {
    switch (systemHealth) {
      case 'healthy':
        return null;
      case 'degraded':
        return (
          <Badge variant="outline" className="border-amber-500/30 text-amber-400 bg-amber-500/10">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Degraded Performance
          </Badge>
        );
      case 'critical':
        return (
          <Badge variant="outline" className="border-red-500/30 text-red-400 bg-red-500/10">
            <XCircle className="h-3 w-3 mr-1" />
            Critical Issues
          </Badge>
        );
    }
  };

  return (
    <div
      className="min-h-screen p-6 space-y-6 bg-background"
      data-testid="command-center-dashboard"
    >
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3">
            <div
              className="p-2 rounded-lg bg-amber-500/15"
              style={{
                boxShadow: '0 0 15px 0 hsl(38 92% 50% / 0.3)',
              }}
            >
              <Shield className="h-6 w-6 text-amber-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
                  Command Center
                </h1>
                <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30" variant="outline">
                  ADMIN
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm">
                Queue-first operations dashboard
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {statusLoading ? (
            <Skeleton className="h-6 w-40 bg-muted" />
          ) : (
            getSystemStatusBadge()
          )}
          <Button
            variant="outline"
            size="sm"
            className="border-amber-500/30 text-amber-400 bg-transparent hover:bg-amber-500/10"
            onClick={handleRefresh}
            disabled={isAnyLoading}
            data-testid="button-refresh-dashboard"
          >
            {isAnyLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Refresh
          </Button>
        </div>
      </div>

      {statusError && (
        <Card className="border-red-500/30 bg-red-500/10">
          <CardContent className="py-4">
            <div className="flex items-center gap-2 text-red-400">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>Failed to load operations status. Please try refreshing.</span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card 
          className="lg:col-span-2 border-0 bg-card"
          style={{
            boxShadow: '0 0 20px 0 hsl(38 92% 50% / 0.1), inset 0 1px 0 0 hsl(var(--foreground) / 0.03)',
          }}
          data-testid="card-operations-queue"
        >
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg font-semibold text-foreground">Operations Queue</CardTitle>
                {totalPendingItems > 0 && (
                  <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30" variant="outline">
                    {totalPendingItems} pending
                  </Badge>
                )}
              </div>
              <ClipboardList className="h-5 w-5 text-amber-500" />
            </div>
            <CardDescription className="text-muted-foreground">
              Priority items requiring your attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isAnyLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full bg-muted rounded-lg" />
                ))}
              </div>
            ) : totalPendingItems === 0 ? (
              <AllClearCelebration />
            ) : (
              <div className="space-y-3">
                {(urgentTickets > 0 || openTickets > 0) && (
                  <QueueItem
                    icon={Ticket}
                    title="Support Tickets"
                    count={openTickets}
                    urgentCount={urgentTickets}
                    colorClass="bg-red-500/15 text-red-400"
                    href="/halogate-admin/ops-center"
                    testId="queue-item-tickets"
                  />
                )}
                {pendingDemos > 0 && (
                  <QueueItem
                    icon={Calendar}
                    title="Demo Requests"
                    count={pendingDemos}
                    colorClass="bg-indigo-500/15 text-indigo-400"
                    href="/halogate-admin/ops-center"
                    testId="queue-item-demos"
                  />
                )}
                {(criticalIssues > 0 || highIssues > 0) && (
                  <QueueItem
                    icon={AlertTriangle}
                    title="Platform Alerts"
                    count={criticalIssues + highIssues}
                    urgentCount={criticalIssues}
                    colorClass="bg-amber-500/15 text-amber-400"
                    href="/halogate-admin/ops-center"
                    testId="queue-item-alerts"
                  />
                )}
                {pendingPartnerApps > 0 && (
                  <QueueItem
                    icon={Handshake}
                    title="Partner Applications"
                    count={pendingPartnerApps}
                    colorClass="bg-emerald-500/15 text-emerald-400"
                    href="/halogate-admin/partners"
                    testId="queue-item-partners"
                  />
                )}
                {criticalTenants > 0 && (
                  <QueueItem
                    icon={Users}
                    title="Critical Tenants"
                    count={criticalTenants}
                    urgentCount={criticalTenants}
                    colorClass="bg-red-500/15 text-red-400"
                    href="/halogate-admin/tenant-health"
                    testId="queue-item-tenants"
                  />
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card 
          className="border-0 bg-card"
          style={{
            boxShadow: '0 0 20px 0 hsl(var(--primary) / 0.1), inset 0 1px 0 0 hsl(var(--foreground) / 0.03)',
          }}
          data-testid="card-platform-health"
        >
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <CardTitle className="text-lg font-semibold text-foreground">Platform Health</CardTitle>
              <Activity className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-4">
            <PlatformHealthArc score={healthScore} isLoading={isAnyLoading} />
            <div className="grid grid-cols-2 gap-4 w-full mt-6">
              <div className="text-center p-3 rounded-lg bg-muted/30">
                <span className="text-2xl font-bold text-foreground">{tenantHealth.length}</span>
                <p className="text-xs text-muted-foreground">Tenants</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/30">
                <span className="text-2xl font-bold text-foreground">
                  {operationsStatus?.warmUpStatus?.cacheHitRate || 99}%
                </span>
                <p className="text-xs text-muted-foreground">Cache Hit</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card
        className="border-0 bg-card"
        style={{
          boxShadow: '0 0 20px 0 hsl(var(--primary) / 0.1), inset 0 1px 0 0 hsl(var(--foreground) / 0.03)',
        }}
        data-testid="card-quick-actions"
      >
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle className="text-lg font-semibold text-foreground">Quick Actions</CardTitle>
            <Zap className="h-5 w-5 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickActionButton
              icon={Play}
              title="Run Morning Pulse"
              description="Execute health check"
              href="/halogate-admin/pulse"
              colorClass="bg-primary/20 text-primary"
              testId="button-action-pulse"
            />
            <QuickActionButton
              icon={BookOpen}
              title="View Ops Manual"
              description="Standard procedures"
              href="/halogate-admin/ops-manual"
              colorClass="bg-indigo-500/20 text-indigo-400"
              testId="button-action-ops-manual"
            />
            <QuickActionButton
              icon={Key}
              title="Check KMS Health"
              description="Key management status"
              href="/halogate-admin/kms"
              colorClass="bg-emerald-500/20 text-emerald-400"
              testId="button-action-kms"
            />
            <QuickActionButton
              icon={UserPlus}
              title="Review Onboardings"
              description="Client onboarding queue"
              href="/halogate-admin/onboarding"
              colorClass="bg-amber-500/20 text-amber-400"
              testId="button-action-onboarding"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card 
          className="border-0 bg-card"
          style={{
            boxShadow: '0 0 20px 0 hsl(var(--primary) / 0.1), inset 0 1px 0 0 hsl(var(--foreground) / 0.03)',
          }}
          data-testid="card-recent-issues"
        >
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <CardTitle className="text-lg font-semibold text-foreground">Recent Issues</CardTitle>
              <Badge
                variant="outline"
                className="border-amber-500/30 text-amber-400 bg-amber-500/10"
              >
                <Activity className="h-3 w-3 mr-1" />
                Live
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {statusLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full bg-muted rounded-lg" />
                ))}
              </div>
            ) : knownIssues.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-50 text-emerald-400" />
                <p>No active issues</p>
              </div>
            ) : (
              <Collapsible open={issuesExpanded} onOpenChange={setIssuesExpanded}>
                <div className="space-y-2">
                  {knownIssues.slice(0, 2).map((issue) => (
                    <div
                      key={issue.id}
                      className={`p-3 rounded-lg border-l-2 ${
                        issue.severity === 'critical' 
                          ? 'border-l-red-500 bg-red-500/5' 
                          : issue.severity === 'high'
                          ? 'border-l-amber-500 bg-amber-500/5'
                          : 'border-l-blue-500 bg-blue-500/5'
                      }`}
                      data-testid={`issue-item-${issue.id}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium text-foreground">{issue.title}</span>
                        <Badge 
                          variant="outline" 
                          className={
                            issue.severity === 'critical' 
                              ? 'bg-red-500/20 text-red-400 border-red-500/30' 
                              : issue.severity === 'high'
                              ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                              : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                          }
                        >
                          {issue.severity}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(issue.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
                {knownIssues.length > 2 && (
                  <>
                    <CollapsibleContent>
                      <div className="space-y-2 mt-2">
                        {knownIssues.slice(2, 5).map((issue) => (
                          <div
                            key={issue.id}
                            className={`p-3 rounded-lg border-l-2 ${
                              issue.severity === 'critical' 
                                ? 'border-l-red-500 bg-red-500/5' 
                                : issue.severity === 'high'
                                ? 'border-l-amber-500 bg-amber-500/5'
                                : 'border-l-blue-500 bg-blue-500/5'
                            }`}
                            data-testid={`issue-item-${issue.id}`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-sm font-medium text-foreground">{issue.title}</span>
                              <Badge 
                                variant="outline" 
                                className={
                                  issue.severity === 'critical' 
                                    ? 'bg-red-500/20 text-red-400 border-red-500/30' 
                                    : issue.severity === 'high'
                                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                                    : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                                }
                              >
                                {issue.severity}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(issue.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    </CollapsibleContent>
                    <CollapsibleTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full mt-3 text-muted-foreground"
                        data-testid="button-toggle-issues"
                      >
                        {issuesExpanded ? (
                          <>
                            <ChevronUp className="h-4 w-4 mr-1" />
                            Show less
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-4 w-4 mr-1" />
                            Show {Math.min(knownIssues.length - 2, 3)} more
                          </>
                        )}
                      </Button>
                    </CollapsibleTrigger>
                  </>
                )}
              </Collapsible>
            )}
          </CardContent>
        </Card>

        <Card 
          className="border-0 bg-card"
          style={{
            boxShadow: '0 0 20px 0 hsl(var(--primary) / 0.1), inset 0 1px 0 0 hsl(var(--foreground) / 0.03)',
          }}
          data-testid="card-tenant-overview"
        >
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <CardTitle className="text-lg font-semibold text-foreground">Tenant Overview</CardTitle>
              <Button variant="ghost" size="sm" className="text-primary" asChild>
                <Link href="/halogate-admin/tenant-health">
                  View All <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {tenantsLoading ? (
              <div className="grid grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full bg-muted rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-center">
                  <span className="text-2xl font-bold text-emerald-400">
                    {tenantHealth.filter(t => t.status === 'healthy').length}
                  </span>
                  <p className="text-xs text-muted-foreground mt-1">Healthy</p>
                </div>
                <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 text-center">
                  <span className="text-2xl font-bold text-amber-400">{warningTenants}</span>
                  <p className="text-xs text-muted-foreground mt-1">Warning</p>
                </div>
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-center">
                  <span className="text-2xl font-bold text-red-400">{criticalTenants}</span>
                  <p className="text-xs text-muted-foreground mt-1">Critical</p>
                </div>
              </div>
            )}
            {!tenantsLoading && tenantHealth.length > 0 && (
              <Collapsible open={tenantDetailsExpanded} onOpenChange={setTenantDetailsExpanded}>
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Total Active Tenants</span>
                    <span className="font-medium text-foreground">{tenantHealth.length}</span>
                  </div>
                </div>
                <CollapsibleContent>
                  <div className="mt-4 space-y-2">
                    {tenantHealth.slice(0, 5).map((tenant) => (
                      <div
                        key={tenant.tenantId}
                        className={`p-3 rounded-lg border flex items-center justify-between ${
                          tenant.status === 'critical'
                            ? 'border-red-500/30 bg-red-500/5'
                            : tenant.status === 'warning'
                            ? 'border-amber-500/30 bg-amber-500/5'
                            : 'border-border bg-muted/20'
                        }`}
                        data-testid={`tenant-item-${tenant.tenantId}`}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`h-2 w-2 rounded-full ${
                              tenant.status === 'critical'
                                ? 'bg-red-400'
                                : tenant.status === 'warning'
                                ? 'bg-amber-400'
                                : 'bg-emerald-400'
                            }`}
                          />
                          <span className="text-sm font-medium text-foreground">{tenant.tenantName}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span>{tenant.requestVolume.toLocaleString()} req</span>
                          <span>{tenant.avgLatencyMs}ms</span>
                          <Badge
                            variant="outline"
                            className={
                              tenant.status === 'critical'
                                ? 'bg-red-500/20 text-red-400 border-red-500/30'
                                : tenant.status === 'warning'
                                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                                : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            }
                          >
                            {tenant.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CollapsibleContent>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full mt-3 text-muted-foreground"
                    data-testid="button-toggle-tenant-details"
                  >
                    {tenantDetailsExpanded ? (
                      <>
                        <ChevronUp className="h-4 w-4 mr-1" />
                        Hide details
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4 mr-1" />
                        Show top 5 tenants
                      </>
                    )}
                  </Button>
                </CollapsibleTrigger>
              </Collapsible>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
