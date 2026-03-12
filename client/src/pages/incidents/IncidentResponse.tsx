import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  Shield,
  Bell,
  Clock,
  CheckCircle,
  TrendingUp,
  Target,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

import Incidents from "./Incidents";
import BreachManagement from "./BreachManagement";
import { CrossFeatureLinks, FEATURE_LINKS } from "@/components/compliance/CrossFeatureLinks";

type Incident = {
  id: string;
  status: string;
  severity: string;
};

type BreachIncident = {
  id: string;
  status: string;
  severity: string;
};

export default function IncidentResponse({ showHeader = true }: { showHeader?: boolean }) {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: incidents, isLoading: incidentsLoading } = useQuery<Incident[]>({
    queryKey: ["/api/incidents"],
  });

  const { data: breaches, isLoading: breachesLoading } = useQuery<BreachIncident[]>({
    queryKey: ["/api/enterprise/breach-incidents"],
  });

  const stats = {
    openIncidents: incidents?.filter((i) => i.status === "open").length || 0,
    criticalIncidents: incidents?.filter((i) => i.severity === "critical" || i.severity === "high").length || 0,
    openBreaches: breaches?.filter((b) => b.status !== "closed" && b.status !== "resolved").length || 0,
    criticalBreaches: breaches?.filter((b) => b.severity === "critical" || b.severity === "high").length || 0,
    totalIncidents: incidents?.length || 0,
    totalBreaches: breaches?.length || 0,
  };

  const isLoading = incidentsLoading || breachesLoading;

  return (
    <div className="flex flex-col h-full">
      {showHeader && (
        <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center justify-between gap-4 px-6 py-4">
            <div>
              <h1 className="text-2xl font-semibold flex items-center gap-2">
                <AlertTriangle className="h-6 w-6 text-primary" />
                Incident Response
              </h1>
              <p className="text-sm text-muted-foreground">
                Unified incident management, breach response, and regulatory notifications
              </p>
            </div>
          </div>
        </div>
      )}

      <div className={showHeader ? "flex-1 overflow-auto p-6" : "space-y-6"}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-xl grid-cols-3" data-testid="incident-tabs">
            <TabsTrigger value="overview" data-testid="tab-overview" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="incidents" data-testid="tab-incidents" className="gap-2">
              <AlertTriangle className="h-4 w-4" />
              Incidents
            </TabsTrigger>
            <TabsTrigger value="breaches" data-testid="tab-breaches" className="gap-2">
              <Shield className="h-4 w-4" />
              Breach Response
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {isLoading ? (
                <>
                  {[1, 2, 3, 4].map((i) => (
                    <Card key={i}>
                      <CardHeader className="pb-2">
                        <Skeleton className="h-4 w-24" />
                      </CardHeader>
                      <CardContent>
                        <Skeleton className="h-8 w-16" />
                      </CardContent>
                    </Card>
                  ))}
                </>
              ) : (
                <>
                  <Card data-testid="card-open-incidents">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Open Incidents</CardTitle>
                      <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.openIncidents}</div>
                      <p className="text-xs text-muted-foreground">
                        {stats.criticalIncidents} critical/high severity
                      </p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-open-breaches">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Open Breaches</CardTitle>
                      <Shield className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.openBreaches}</div>
                      <p className="text-xs text-muted-foreground">
                        {stats.criticalBreaches} critical/high severity
                      </p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-total-incidents">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Total Incidents</CardTitle>
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalIncidents}</div>
                      <p className="text-xs text-muted-foreground">
                        All time recorded
                      </p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-total-breaches">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                      <CardTitle className="text-sm font-medium">Total Breaches</CardTitle>
                      <Bell className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalBreaches}</div>
                      <p className="text-xs text-muted-foreground">
                        Reported to authorities
                      </p>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Card 
                className="cursor-pointer hover-elevate" 
                onClick={() => setActiveTab("incidents")}
                data-testid="card-goto-incidents"
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                      <AlertTriangle className="h-5 w-5 text-amber-500" />
                    </div>
                    <div>
                      <CardTitle className="text-base">Incident Tracking</CardTitle>
                      <CardDescription>Report and track privacy incidents</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    <span>Escalation flows, simulation drills</span>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer hover-elevate" 
                onClick={() => setActiveTab("breaches")}
                data-testid="card-goto-breaches"
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10">
                      <Shield className="h-5 w-5 text-red-500" />
                    </div>
                    <div>
                      <CardTitle className="text-base">Breach Response</CardTitle>
                      <CardDescription>Manage breach notifications and deadlines</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    <span>GDPR 72hr, jurisdiction timelines</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="border-primary/20 bg-primary/5" data-testid="card-risk-integration">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold">Risk Register Integration</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {stats.criticalIncidents > 0 
                        ? `${stats.criticalIncidents} critical incident${stats.criticalIncidents > 1 ? 's' : ''} may need risk entries`
                        : 'All incidents tracked — no critical risks to escalate'}
                    </p>
                  </div>
                  <Link href="/risk-assessment">
                    <Button variant="outline" size="sm" data-testid="button-goto-risk-register">
                      <Target className="h-4 w-4 mr-1" />
                      View Risks
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="incidents">
            <Incidents />
          </TabsContent>

          <TabsContent value="breaches">
            <BreachManagement />
          </TabsContent>
        </Tabs>

        <CrossFeatureLinks links={[
          FEATURE_LINKS.riskAssessment,
          FEATURE_LINKS.dsarManagement,
          FEATURE_LINKS.controlsLibrary,
          FEATURE_LINKS.complianceCalendar,
        ]} />
      </div>
    </div>
  );
}

export function IncidentResponseContent() {
  return <IncidentResponse showHeader={false} />;
}
