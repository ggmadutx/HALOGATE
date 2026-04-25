import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  Ticket,
  MessageSquare,
  Bell,
  AlertTriangle,
  ShieldCheck,
  Zap,
  Clock,
  CheckCircle2,
  Eye,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { SupportTicket, DemoRequest, CustomerAlert } from "@shared/schema";
import { cn } from "@/lib/utils";

interface CustomerSuccessStats {
  pendingAlerts: CustomerAlert[];
  atRiskCustomers: number;
  criticalAlerts: number;
  activeAlerts: number;
}

// Queue count badges
function QueueBadge({
  count,
  urgent = 0,
  variant = "default",
}: {
  count: number;
  urgent?: number;
  variant?: "default" | "warning" | "danger";
}) {
  if (count === 0) return null;

  const baseClass = "ml-1 text-xs h-5 px-1.5";
  const variantClass =
    variant === "danger"
      ? "bg-red-500/20 text-red-600 border-red-500/30"
      : variant === "warning"
        ? "bg-amber-500/20 text-amber-600 border-amber-500/30"
        : "";

  return (
    <Badge
      className={cn(baseClass, variantClass)}
      variant={variant === "default" ? "secondary" : "outline"}
    >
      {" "}
      {count}
      {urgent > 0 && <span className="ml-1 text-red-500">({urgent})</span>}
    </Badge>
  );
}

// Tickets Tab Content
function TicketsTabContent() {
  const {
    data: tickets,
    isLoading,
    isError,
  } = useQuery<SupportTicket[]>({
    queryKey: ["/api/support/tickets"],
  });

  const openTickets =
    tickets?.filter((t) => t.status !== "resolved" && t.status !== "closed") || [];
  const urgentTickets = openTickets.filter(
    (t) => t.priority === "critical" || t.priority === "urgent",
  );

  const getPriorityColor = (priority: string | null) => {
    switch (priority) {
      case "critical":
        return "bg-red-500/20 text-red-600";
      case "urgent":
        return "bg-orange-500/20 text-orange-600";
      case "high":
        return "bg-amber-500/20 text-amber-600";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "resolved":
      case "closed":
        return "bg-green-500/20 text-green-600";
      case "in_progress":
        return "bg-blue-500/20 text-blue-600";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {" "}
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex flex-col items-center justify-center py-12 text-muted-foreground"
        data-testid="tickets-error"
      >
        {" "}
        <AlertTriangle className="h-8 w-8 text-amber-500 mb-3" />{" "}
        <p className="text-sm font-medium">Failed to load support tickets</p>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h3 className="text-lg font-semibold">Support Tickets</h3>{" "}
          <p className="text-sm text-muted-foreground">
            {" "}
            {openTickets.length} open tickets, {urgentTickets.length} urgent
          </p>{" "}
        </div>{" "}
        <Button asChild>
          <Link href="/halogate-admin/helpdesk" data-testid="link-helpdesk">
            {" "}
            Full Helpdesk
            <ArrowUpRight className="h-4 w-4 ml-1" />{" "}
          </Link>
        </Button>{" "}
      </div>{" "}
      {openTickets.length === 0 ? (
        <Card className="border-emerald-500/20 bg-emerald-500/5">
          {" "}
          <CardContent className="py-8 text-center">
            {" "}
            <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-emerald-500" />{" "}
            <p className="font-medium">All tickets resolved</p>{" "}
            <p className="text-sm text-muted-foreground">No open support tickets</p>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <div className="space-y-2">
          {" "}
          {openTickets.slice(0, 10).map((ticket) => (
            <Card
              key={ticket.id}
              className="hover-elevate cursor-pointer"
              data-testid={`ticket-${ticket.id}`}
            >
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center justify-between gap-4">
                  {" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {" "}
                      <span className="font-medium truncate">{ticket.subject}</span>{" "}
                      {ticket.priority &&
                        ["critical", "urgent", "high"].includes(ticket.priority) && (
                          <Badge className={getPriorityColor(ticket.priority)}>
                            {ticket.priority}
                          </Badge>
                        )}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      {ticket.ticketNumber} - {ticket.category}
                    </p>{" "}
                  </div>{" "}
                  <Badge className={getStatusColor(ticket.status)}>
                    {" "}
                    {ticket.status?.replace(/_/g, " ")}
                  </Badge>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Demo Requests Tab Content
function DemoRequestsTabContent() {
  const {
    data: demoRequests,
    isLoading,
    isError,
  } = useQuery<DemoRequest[]>({
    queryKey: ["/api/demo-requests"],
  });

  const pendingDemos = demoRequests?.filter((d) => d.status === "new") || [];

  if (isLoading) {
    return (
      <div className="space-y-3">
        {" "}
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex flex-col items-center justify-center py-12 text-muted-foreground"
        data-testid="demos-error"
      >
        {" "}
        <AlertTriangle className="h-8 w-8 text-amber-500 mb-3" />{" "}
        <p className="text-sm font-medium">Failed to load demo requests</p>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h3 className="text-lg font-semibold">Demo Requests</h3>{" "}
          <p className="text-sm text-muted-foreground">
            {" "}
            {pendingDemos.length} pending, {demoRequests?.length || 0} total
          </p>{" "}
        </div>{" "}
        <Button asChild>
          <Link href="/halogate-admin/demo-requests" data-testid="link-demo-requests">
            {" "}
            All Requests
            <ArrowUpRight className="h-4 w-4 ml-1" />{" "}
          </Link>
        </Button>{" "}
      </div>{" "}
      {pendingDemos.length === 0 ? (
        <Card className="border-emerald-500/20 bg-emerald-500/5">
          {" "}
          <CardContent className="py-8 text-center">
            {" "}
            <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-emerald-500" />{" "}
            <p className="font-medium">All demos scheduled</p>{" "}
            <p className="text-sm text-muted-foreground">No pending demo requests</p>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <div className="space-y-2">
          {" "}
          {pendingDemos.slice(0, 10).map((demo) => (
            <Card
              key={demo.id}
              className="hover-elevate cursor-pointer"
              data-testid={`demo-${demo.id}`}
            >
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center justify-between gap-4">
                  {" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <p className="font-medium truncate">{demo.companyName}</p>{" "}
                    <p className="text-sm text-muted-foreground truncate">{demo.workEmail}</p>{" "}
                  </div>{" "}
                  <Badge variant="secondary">
                    {" "}
                    <Clock className="h-3 w-3 mr-1" /> {demo.status}
                  </Badge>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Customer Alerts Tab Content
function CustomerAlertsTabContent() {
  const { toast } = useToast();

  const {
    data: customerSuccessData,
    isLoading,
    isError,
  } = useQuery<{ success: boolean; data: CustomerSuccessStats }>({
    queryKey: ["/api/customer-success/admin/stats"],
  });

  const acknowledgeAlertMutation = useMutation({
    mutationFn: async (alertId: number) => {
      return apiRequest("POST", `/api/customer-success/alerts/${alertId}/acknowledge`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customer-success/admin/stats"] });
      toast({ title: "Alert Acknowledged" });
    },
  });

  const resolveAlertMutation = useMutation({
    mutationFn: async (alertId: number) => {
      return apiRequest("POST", `/api/customer-success/alerts/${alertId}/resolve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customer-success/admin/stats"] });
      toast({ title: "Alert Resolved" });
    },
  });

  const pendingAlerts = customerSuccessData?.data?.pendingAlerts || [];
  const atRiskCustomers = customerSuccessData?.data?.atRiskCustomers || 0;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-500/20 text-red-600";
      case "high":
        return "bg-amber-500/20 text-amber-600";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {" "}
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex flex-col items-center justify-center py-12 text-muted-foreground"
        data-testid="alerts-error"
      >
        {" "}
        <AlertTriangle className="h-8 w-8 text-amber-500 mb-3" />{" "}
        <p className="text-sm font-medium">Failed to load customer alerts</p>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h3 className="text-lg font-semibold">Customer Alerts</h3>{" "}
          <p className="text-sm text-muted-foreground">
            {" "}
            {pendingAlerts.length} active alerts, {atRiskCustomers} at-risk customers
          </p>{" "}
        </div>{" "}
        <Button asChild>
          <Link href="/halogate-admin/customer-health" data-testid="link-customer-health">
            {" "}
            Customer Health
            <ArrowUpRight className="h-4 w-4 ml-1" />{" "}
          </Link>
        </Button>{" "}
      </div>{" "}
      {pendingAlerts.length === 0 ? (
        <Card className="border-emerald-500/20 bg-emerald-500/5">
          {" "}
          <CardContent className="py-8 text-center">
            {" "}
            <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-emerald-500" />{" "}
            <p className="font-medium">No active alerts</p>{" "}
            <p className="text-sm text-muted-foreground">All customers are healthy</p>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <div className="space-y-2">
          {" "}
          {pendingAlerts.slice(0, 10).map((alert) => (
            <Card key={alert.id} className="hover-elevate" data-testid={`alert-${alert.id}`}>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center justify-between gap-4">
                  {" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {" "}
                      <span className="font-medium truncate">{alert.title}</span>{" "}
                      <Badge className={getSeverityColor(alert.severity)}>
                        {alert.severity}
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground truncate">
                      {alert.description}
                    </p>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-1 shrink-0">
                    {" "}
                    {alert.status === "active" && (
                      <>
                        {" "}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => acknowledgeAlertMutation.mutate(alert.id)}
                          disabled={acknowledgeAlertMutation.isPending}
                          title="Acknowledge"
                        >
                          {" "}
                          <Eye className="h-4 w-4" />{" "}
                        </Button>{" "}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => resolveAlertMutation.mutate(alert.id)}
                          disabled={resolveAlertMutation.isPending}
                          title="Resolve"
                        >
                          {" "}
                          <Check className="h-4 w-4" />{" "}
                        </Button>{" "}
                      </>
                    )}
                    {alert.status === "acknowledged" && (
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => resolveAlertMutation.mutate(alert.id)}
                        disabled={resolveAlertMutation.isPending}
                        title="Resolve"
                      >
                        {" "}
                        <Check className="h-4 w-4" />{" "}
                      </Button>
                    )}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function HalogateAdminOperationsCenter() {
  // Fetch counts for tab badges
  const { data: tickets } = useQuery<SupportTicket[]>({
    queryKey: ["/api/support/tickets"],
  });
  const { data: demoRequests } = useQuery<DemoRequest[]>({
    queryKey: ["/api/demo-requests"],
  });
  const { data: customerSuccessData } = useQuery<{ success: boolean; data: CustomerSuccessStats }>({
    queryKey: ["/api/customer-success/admin/stats"],
  });

  const openTickets =
    tickets?.filter((t) => t.status !== "resolved" && t.status !== "closed") || [];
  const urgentTickets = openTickets.filter(
    (t) => t.priority === "critical" || t.priority === "urgent",
  ).length;
  const pendingDemos = demoRequests?.filter((d) => d.status === "new").length || 0;
  const activeAlerts = customerSuccessData?.data?.activeAlerts || 0;
  const criticalAlerts =
    customerSuccessData?.data?.pendingAlerts?.filter(
      (a) => a.severity === "critical" || a.severity === "high",
    ).length || 0;

  return (
    <div className="space-y-6" data-testid="operations-center-page">
      {" "}
      {/* Admin Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <div className="p-2 rounded-md bg-amber-500/10 border border-amber-500/30">
            {" "}
            <Zap className="h-5 w-5 text-amber-500" />{" "}
          </div>{" "}
          <div>
            {" "}
            <h1
              className="text-2xl font-bold tracking-tight"
              data-testid="text-operations-center-title"
            >
              {" "}
              Operations Center
            </h1>{" "}
            <p className="text-muted-foreground">
              Manage tickets, demo requests, and customer alerts
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30">
          {" "}
          <ShieldCheck className="h-3 w-3 mr-1" /> Admin Mode
        </Badge>{" "}
      </div>{" "}
      <Tabs defaultValue="tickets" className="space-y-6" data-testid="tabs-operations-center">
        {" "}
        <TabsList className="grid w-full grid-cols-3" data-testid="tablist-operations-center">
          {" "}
          <TabsTrigger value="tickets" className="gap-2" data-testid="tab-tickets">
            {" "}
            <Ticket className="h-4 w-4" /> <span className="hidden sm:inline">Tickets</span>{" "}
            <QueueBadge
              count={openTickets.length}
              urgent={urgentTickets}
              variant={urgentTickets > 0 ? "danger" : "default"}
            />{" "}
          </TabsTrigger>{" "}
          <TabsTrigger value="demos" className="gap-2" data-testid="tab-demos">
            {" "}
            <MessageSquare className="h-4 w-4" />{" "}
            <span className="hidden sm:inline">Demo Requests</span>{" "}
            <QueueBadge
              count={pendingDemos}
              variant={pendingDemos > 3 ? "warning" : "default"}
            />{" "}
          </TabsTrigger>{" "}
          <TabsTrigger value="alerts" className="gap-2" data-testid="tab-alerts">
            {" "}
            <Bell className="h-4 w-4" /> <span className="hidden sm:inline">Alerts</span>{" "}
            <QueueBadge
              count={activeAlerts}
              urgent={criticalAlerts}
              variant={criticalAlerts > 0 ? "danger" : "default"}
            />{" "}
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="tickets" data-testid="tabcontent-tickets">
          {" "}
          <TicketsTabContent />{" "}
        </TabsContent>{" "}
        <TabsContent value="demos" data-testid="tabcontent-demos">
          {" "}
          <DemoRequestsTabContent />{" "}
        </TabsContent>{" "}
        <TabsContent value="alerts" data-testid="tabcontent-alerts">
          {" "}
          <CustomerAlertsTabContent />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
