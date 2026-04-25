import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  Users,
  Shield,
  Bell,
  Clock,
  CheckCircle,
  Eye,
  Share2,
  TrendingUp,
  Award,
} from "lucide-react";
import { format } from "date-fns";

interface ConsortiumAlert {
  id: string;
  severity: "critical" | "high" | "medium" | "low";
  threatType: "wallet" | "contract" | "domain" | "ip" | "phishing" | "exploit";
  title: string;
  description: string;
  source: string;
  affectedChains: string[];
  createdAt: string;
  acknowledgedCount: number;
  status: "active" | "acknowledged" | "resolved";
}

interface ConsortiumMember {
  id: string;
  organizationName: string;
  memberSince: string;
  tier: "observer" | "member" | "contributor" | "founding";
  alertsShared: number;
  alertsAcknowledged: number;
  responseRate: number;
  lastActive: string;
}

interface AlertStats {
  activeAlerts: number;
  totalMembers: number;
  threatsShared: number;
  avgResponseRate: number;
}

const severityColors = {
  critical: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const tierColors = {
  observer: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  member: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  contributor: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  founding: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
};

const statusColors = {
  active: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  acknowledged: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  resolved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const threatTypeIcons = {
  wallet: Shield,
  contract: AlertTriangle,
  domain: Bell,
  ip: Eye,
  phishing: AlertTriangle,
  exploit: Shield,
};

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export default function ConsortiumAlerts() {
  const [activeTab, setActiveTab] = useState("alerts");
  const queryClient = useQueryClient();

  const acknowledgeMutation = useMutation({
    mutationFn: async (alertId: string) => {
      const res = await fetch(`/api/consortium/alerts/${alertId}/acknowledge`, {
        method: "PATCH",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to acknowledge alert");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consortium/alerts"] });
    },
  });

  const {
    data: alertsData,
    isLoading: isLoadingAlerts,
    isError: isErrorAlerts,
  } = useQuery<{
    alerts: ConsortiumAlert[];
    stats: AlertStats;
  }>({
    queryKey: ["/api/consortium/alerts"],
  });

  const {
    data: membersData,
    isLoading: isLoadingMembers,
    isError: isErrorMembers,
  } = useQuery<{
    members: ConsortiumMember[];
  }>({
    queryKey: ["/api/consortium/members"],
  });

  const stats = alertsData?.stats ?? {
    activeAlerts: 0,
    totalMembers: 0,
    threatsShared: 0,
    avgResponseRate: 0,
  };
  const alerts = alertsData?.alerts ?? [];
  const members = membersData?.members ?? [];

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-consortium-alerts">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-consortium-alerts"
        >
          {" "}
          <Bell className="h-8 w-8 text-primary" /> Consortium Threat Alerts
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-consortium-alerts">
          Real-time threat intelligence sharing
        </p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-active-alerts">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Active Alerts</p>{" "}
                <p className="text-3xl font-bold">{stats.activeAlerts}</p>{" "}
              </div>{" "}
              <AlertTriangle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-members">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Members</p>{" "}
                <p className="text-3xl font-bold">{stats.totalMembers}</p>{" "}
              </div>{" "}
              <Users className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-threats-shared">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Threats Shared</p>{" "}
                <p className="text-3xl font-bold">{stats.threatsShared.toLocaleString()}</p>{" "}
              </div>{" "}
              <Shield className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-response-rate">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Response Rate</p>{" "}
                <p className="text-3xl font-bold">{stats.avgResponseRate}%</p>{" "}
              </div>{" "}
              <Bell className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-consortium-alerts">
          {" "}
          <TabsTrigger value="alerts" data-testid="tab-alerts">
            {" "}
            <AlertTriangle className="h-4 w-4 mr-2" /> Active Alerts
          </TabsTrigger>{" "}
          <TabsTrigger value="members" data-testid="tab-members">
            {" "}
            <Users className="h-4 w-4 mr-2" /> Members
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="alerts" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5" /> Threat Alerts
              </CardTitle>{" "}
              <CardDescription>
                Real-time threat intelligence from consortium members
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingAlerts ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : alerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Shield className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No active alerts</p>{" "}
                  <p className="text-xs mt-1">
                    The consortium is actively monitoring for threats
                  </p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {alerts.map((alert) => {
                      const TypeIcon = threatTypeIcons[alert.threatType];
                      return (
                        <div
                          key={alert.id}
                          className="p-4 rounded-md border"
                          data-testid={`alert-${alert.id}`}
                        >
                          {" "}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <div className="p-2 rounded-md bg-muted">
                                {" "}
                                <TypeIcon className="h-5 w-5" />{" "}
                              </div>{" "}
                              <div>
                                {" "}
                                <p className="font-medium">{alert.title}</p>{" "}
                                <p className="text-xs text-muted-foreground">
                                  {" "}
                                  {alert.threatType} threat from {alert.source}
                                </p>{" "}
                              </div>{" "}
                            </div>{" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Badge className={severityColors[alert.severity]} variant="outline">
                                {" "}
                                {alert.severity}
                              </Badge>{" "}
                              <Badge className={statusColors[alert.status]} variant="outline">
                                {" "}
                                {formatStatus(alert.status)}
                              </Badge>{" "}
                            </div>{" "}
                          </div>{" "}
                          <p className="text-sm text-muted-foreground mb-3"> {alert.description}</p>{" "}
                          <div className="flex flex-wrap gap-1 mb-3">
                            {" "}
                            {alert.affectedChains.map((chain) => (
                              <Badge key={chain} variant="secondary" className="text-xs">
                                {" "}
                                {chain}
                              </Badge>
                            ))}
                          </div>{" "}
                          <div className="flex items-center justify-between">
                            {" "}
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              {" "}
                              <span className="flex items-center gap-1">
                                {" "}
                                <Clock className="h-3 w-3" /> {alert.createdAt}
                              </span>{" "}
                              <span className="flex items-center gap-1">
                                {" "}
                                <Eye className="h-3 w-3" /> {alert.acknowledgedCount} acknowledged
                              </span>{" "}
                            </div>{" "}
                            {alert.status === "active" && (
                              <Button
                                size="sm"
                                variant="outline"
                                data-testid={`button-acknowledge-${alert.id}`}
                                disabled={acknowledgeMutation.isPending}
                                onClick={() => acknowledgeMutation.mutate(alert.id)}
                              >
                                {" "}
                                <CheckCircle className="h-3 w-3 mr-1" /> Acknowledge
                              </Button>
                            )}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="members" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Users className="h-5 w-5" /> Consortium Members
              </CardTitle>{" "}
              <CardDescription>
                Participating organizations and their contribution stats
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingMembers ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-28" />
                  ))}
                </div>
              ) : members.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Users className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No members found</p>{" "}
                  <p className="text-xs mt-1">Consortium membership data is being loaded</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {members.map((member) => (
                      <div
                        key={member.id}
                        className="p-4 rounded-md border"
                        data-testid={`member-${member.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-3">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Award className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{member.organizationName}</p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {" "}
                                Member since {member.memberSince}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <Badge className={tierColors[member.tier]} variant="outline">
                            {" "}
                            {member.tier}
                          </Badge>{" "}
                        </div>{" "}
                        <div className="grid grid-cols-3 gap-4 mb-3">
                          {" "}
                          <div>
                            {" "}
                            <p className="text-xs text-muted-foreground">Alerts Shared</p>{" "}
                            <p className="text-lg font-semibold flex items-center gap-1">
                              {" "}
                              <Share2 className="h-4 w-4 text-muted-foreground" />{" "}
                              {member.alertsShared}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-xs text-muted-foreground">Acknowledged</p>{" "}
                            <p className="text-lg font-semibold flex items-center gap-1">
                              {" "}
                              <CheckCircle className="h-4 w-4 text-muted-foreground" />{" "}
                              {member.alertsAcknowledged}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-xs text-muted-foreground">Response Rate</p>{" "}
                            <p className="text-lg font-semibold flex items-center gap-1">
                              {" "}
                              <TrendingUp className="h-4 w-4 text-muted-foreground" />{" "}
                              {member.responseRate}%
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          {" "}
                          <span className="flex items-center gap-1">
                            {" "}
                            <Clock className="h-3 w-3" /> Last active: {member.lastActive}
                          </span>{" "}
                          <Progress value={member.responseRate} className="w-24 h-2" />{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
