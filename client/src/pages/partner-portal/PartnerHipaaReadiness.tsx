import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Shield,
  ShieldCheck,
  AlertTriangle,
  Building2,
  FileText,
  CheckCircle2,
  XCircle,
  Users,
  TrendingUp,
  ClipboardCheck,
  GraduationCap,
  Lock,
  Stethoscope,
  RefreshCw,
} from "lucide-react";
import { Link } from "wouter";

interface ClientHipaaReadiness {
  clientId: string;
  clientName: string;
  tier: string;
  status: string;
  hasHipaaFramework: boolean;
  selectedFrameworks: string[];
  overallScore: number;
  safeguardScores: { admin: number; physical: number; technical: number };
  trainingRate: number;
  openFindings: number;
  criticalFindings: number;
  overdueItems: number;
  baaStatus: "current" | "expiring_soon" | "expired" | "not_signed";
  lastSnapshotDate: string | null;
  contractStartDate: string | null;
  contractEndDate: string | null;
}

const readinessChecklist = [
  {
    id: "sra",
    title: "Security Risk Assessment (SRA)",
    cfr: "164.308(a)(1)",
    description: "Annual risk analysis of all ePHI systems",
    critical: true,
  },
  {
    id: "policies",
    title: "Privacy & Security Policies",
    cfr: "164.316(a)",
    description: "Complete HIPAA policy library documented and distributed",
    critical: true,
  },
  {
    id: "training",
    title: "Workforce HIPAA Training",
    cfr: "164.308(a)(5)",
    description: "All workforce members trained",
    critical: true,
  },
  {
    id: "baa",
    title: "Business Associate Agreements",
    cfr: "164.308(b)(1)",
    description: "BAAs executed with all vendors handling PHI",
    critical: true,
  },
  {
    id: "contingency",
    title: "Contingency Plan",
    cfr: "164.308(a)(7)",
    description: "Data backup, disaster recovery, and emergency mode plans",
    critical: true,
  },
  {
    id: "access-controls",
    title: "Access Control Implementation",
    cfr: "164.312(a)(1)",
    description: "Unique user IDs, emergency access, automatic logoff, encryption",
    critical: true,
  },
  {
    id: "audit-controls",
    title: "Audit Controls",
    cfr: "164.312(b)",
    description: "System activity logging and review procedures",
    critical: false,
  },
  {
    id: "encryption",
    title: "ePHI Encryption",
    cfr: "164.312(e)(1)",
    description: "Encryption at rest and in transit for all ePHI",
    critical: false,
  },
  {
    id: "incident-response",
    title: "Incident Response Plan",
    cfr: "164.308(a)(6)",
    description: "Security incident identification and response procedures",
    critical: false,
  },
  {
    id: "npp",
    title: "Notice of Privacy Practices",
    cfr: "164.520",
    description: "NPP published and distributed to individuals",
    critical: false,
  },
  {
    id: "sanctions",
    title: "Sanctions Policy",
    cfr: "164.530(e)",
    description: "Workforce sanctions for policy violations documented",
    critical: false,
  },
  {
    id: "physical",
    title: "Physical Safeguards",
    cfr: "164.310",
    description: "Facility access controls, workstation security, device controls",
    critical: false,
  },
];

function BaaStatusBadge({ status }: { status: string }) {
  if (status === "current")
    return (
      <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
        Current
      </Badge>
    );
  if (status === "expiring_soon")
    return (
      <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
        Expiring Soon
      </Badge>
    );
  if (status === "expired")
    return (
      <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
        Expired
      </Badge>
    );
  return (
    <Badge className="bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
      Not Signed
    </Badge>
  );
}

function ScoreColor(score: number) {
  if (score >= 80) return "text-green-600 dark:text-green-400";
  if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
}

export default function PartnerHipaaReadiness() {
  const [activeTab, setActiveTab] = useState("overview");

  const {
    data: clientStatuses = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<ClientHipaaReadiness[]>({
    queryKey: ["/api/reseller/hipaa-readiness"],
  });

  const hipaaClients = clientStatuses.filter((c) => c.hasHipaaFramework);
  const displayClients = hipaaClients.length > 0 ? hipaaClients : clientStatuses;

  const avgScore =
    displayClients.length > 0
      ? Math.round(displayClients.reduce((s, c) => s + c.overallScore, 0) / displayClients.length)
      : 0;
  const atRiskClients = displayClients.filter(
    (c) => c.overallScore < 70 || c.baaStatus === "expired" || c.baaStatus === "not_signed",
  ).length;
  const avgTraining =
    displayClients.length > 0
      ? Math.round(displayClients.reduce((s, c) => s + c.trainingRate, 0) / displayClients.length)
      : 0;

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto" data-testid="partner-hipaa-readiness-page">
      {" "}
      <div className="flex items-center justify-between flex-wrap gap-4">
        {" "}
        <div>
          {" "}
          <div className="flex items-center gap-3 mb-1">
            {" "}
            <div className="p-2 rounded-lg bg-red-50 dark:bg-red-900/20">
              {" "}
              <Stethoscope className="h-6 w-6 text-red-600 dark:text-red-400" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
                HIPAA Readiness Center
              </h1>{" "}
              <p className="text-muted-foreground text-sm">
                Monitor HIPAA compliance readiness
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading}
            data-testid="button-refresh"
          >
            {" "}
            <RefreshCw className={`h-4 w-4 mr-1.5 ${isLoading ? "animate-spin" : ""}`} /> Refresh
          </Button>{" "}
          <Link href="/partners/governance-builder">
            {" "}
            <Button variant="outline" size="sm" data-testid="button-governance-builder">
              {" "}
              <ShieldCheck className="h-4 w-4 mr-1.5" /> Governance Builder
            </Button>{" "}
          </Link>{" "}
          <Link href="/partners/client-health">
            {" "}
            <Button variant="outline" size="sm" data-testid="button-client-health">
              {" "}
              <TrendingUp className="h-4 w-4 mr-1.5" /> Client Health
            </Button>{" "}
          </Link>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-avg-score">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                {" "}
                <Shield className="h-5 w-5 text-blue-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Avg. HIPAA Score</p>{" "}
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p
                    className={`text-2xl font-bold ${ScoreColor(avgScore)}`}
                    data-testid="text-avg-score"
                  >
                    {avgScore}%
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Across {displayClients.length} clients
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-at-risk">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div
                className={`p-2 rounded-lg ${atRiskClients > 0 ? "bg-red-50 dark:bg-red-900/20" : "bg-green-50 dark:bg-green-900/20"}`}
              >
                {" "}
                <AlertTriangle
                  className={`h-5 w-5 ${atRiskClients > 0 ? "text-red-500" : "text-green-500"}`}
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">At-Risk Clients</p>{" "}
                {isLoading ? (
                  <Skeleton className="h-8 w-8 mt-1" />
                ) : (
                  <p className="text-2xl font-bold" data-testid="text-at-risk-count">
                    {atRiskClients}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">Below 70% or expired BAA</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-avg-training">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-green-50 dark:bg-green-900/20">
                {" "}
                <GraduationCap className="h-5 w-5 text-green-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Avg. Training Rate</p>{" "}
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p className="text-2xl font-bold" data-testid="text-avg-training">
                    {avgTraining}%
                  </p>
                )}
                <p className="text-xs text-muted-foreground">Workforce compliance</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-total-clients">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-900/20">
                {" "}
                <Building2 className="h-5 w-5 text-purple-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Healthcare Clients</p>{" "}
                {isLoading ? (
                  <Skeleton className="h-8 w-8 mt-1" />
                ) : (
                  <p className="text-2xl font-bold" data-testid="text-total-clients">
                    {displayClients.length}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">Active HIPAA engagements</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-hipaa-readiness">
          {" "}
          <TabsTrigger value="overview" data-testid="tab-overview">
            {" "}
            <Users className="h-3.5 w-3.5 mr-1.5" /> Client Overview
          </TabsTrigger>{" "}
          <TabsTrigger value="checklist" data-testid="tab-checklist">
            {" "}
            <ClipboardCheck className="h-3.5 w-3.5 mr-1.5" /> Readiness Checklist
          </TabsTrigger>{" "}
          <TabsTrigger value="documents" data-testid="tab-documents">
            {" "}
            <FileText className="h-3.5 w-3.5 mr-1.5" /> HIPAA Document Kit
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="overview" className="space-y-4 mt-4">
          {" "}
          <Card data-testid="card-client-overview">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-base">Client HIPAA Compliance Status</CardTitle>{" "}
              <CardDescription>HIPAA readiness scores</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : isError ? (
                <div
                  className="flex items-center justify-center gap-2 py-8 text-destructive"
                  data-testid="error-hipaa-data"
                >
                  {" "}
                  <AlertTriangle className="h-5 w-5 shrink-0" />{" "}
                  <span className="text-sm">
                    Failed to load HIPAA readiness data. Please try again.
                  </span>{" "}
                </div>
              ) : displayClients.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No healthcare clients found
                </p>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Client</TableHead> <TableHead>Tier</TableHead>{" "}
                      <TableHead>HIPAA Score</TableHead>{" "}
                      <TableHead>Admin / Physical / Technical</TableHead> <TableHead>BAA</TableHead>{" "}
                      <TableHead>Training</TableHead> <TableHead>Open Findings</TableHead>{" "}
                      <TableHead>Last Snapshot</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {displayClients.map((client, i) => (
                      <TableRow
                        key={client.clientId}
                        className={
                          client.overallScore < 70 || client.baaStatus === "expired"
                            ? "bg-red-50/30 dark:bg-red-900/5"
                            : ""
                        }
                        data-testid={`row-client-${i}`}
                      >
                        {" "}
                        <TableCell className="font-medium">
                          {" "}
                          <div>
                            {" "}
                            {client.clientName}
                            {!client.hasHipaaFramework && (
                              <Badge
                                variant="outline"
                                className="ml-2 text-[10px] text-muted-foreground"
                              >
                                No HIPAA
                              </Badge>
                            )}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {client.tier}
                          </Badge>
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <span className={`font-bold ${ScoreColor(client.overallScore)}`}>
                              {client.overallScore}%
                            </span>{" "}
                            <Progress value={client.overallScore} className="h-2 w-16" />{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center gap-1 text-xs font-mono">
                            {" "}
                            <span className={ScoreColor(client.safeguardScores.admin)}>
                              {client.safeguardScores.admin}
                            </span>{" "}
                            <span className="text-muted-foreground">/</span>{" "}
                            <span className={ScoreColor(client.safeguardScores.physical)}>
                              {client.safeguardScores.physical}
                            </span>{" "}
                            <span className="text-muted-foreground">/</span>{" "}
                            <span className={ScoreColor(client.safeguardScores.technical)}>
                              {client.safeguardScores.technical}
                            </span>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          <BaaStatusBadge status={client.baaStatus} />
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <span
                            className={`text-sm font-medium ${ScoreColor(client.trainingRate)}`}
                          >
                            {client.trainingRate}%
                          </span>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {client.openFindings === 0 ? (
                            <span className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
                              {" "}
                              <CheckCircle2 className="h-3.5 w-3.5" /> None
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-red-600 dark:text-red-400 text-sm">
                              {" "}
                              <XCircle className="h-3.5 w-3.5" /> {client.openFindings}
                              {client.criticalFindings > 0 && (
                                <span className="text-xs">
                                  ({client.criticalFindings} critical)
                                </span>
                              )}
                            </span>
                          )}
                        </TableCell>{" "}
                        <TableCell className="text-sm text-muted-foreground">
                          {" "}
                          {client.lastSnapshotDate || "No data yet"}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="checklist" className="space-y-4 mt-4">
          {" "}
          <Card data-testid="card-readiness-checklist">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-base flex items-center gap-2">
                {" "}
                <ClipboardCheck className="h-5 w-5 text-blue-500" /> HIPAA Readiness Checklist
              </CardTitle>{" "}
              <CardDescription>Key compliance requirements to verify during</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-2">
                {" "}
                {readinessChecklist.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                    data-testid={`row-checklist-${item.id}`}
                  >
                    {" "}
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {" "}
                      {item.critical && (
                        <span className="inline-block w-2 h-2 rounded-full bg-red-500 shrink-0" />
                      )}
                      {!item.critical && (
                        <span className="inline-block w-2 h-2 rounded-full bg-yellow-500 shrink-0" />
                      )}
                      <div className="min-w-0">
                        {" "}
                        <div className="flex items-center gap-2 flex-wrap">
                          {" "}
                          <span className="text-sm font-medium">{item.title}</span>{" "}
                          <Badge variant="outline" className="text-[10px] font-mono px-1.5">
                            {item.cfr}
                          </Badge>{" "}
                          {item.critical && (
                            <Badge variant="destructive" className="text-[10px]">
                              Required
                            </Badge>
                          )}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.description}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="documents" className="space-y-4 mt-4">
          {" "}
          <Card data-testid="card-document-kit">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-base flex items-center gap-2">
                {" "}
                <FileText className="h-5 w-5 text-purple-500" /> HIPAA Document Kit for Clients
              </CardTitle>{" "}
              <CardDescription>Pre-built HIPAA policy templates</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {" "}
                {[
                  {
                    title: "Notice of Privacy Practices",
                    type: "Policy",
                    status: "Published",
                    cfr: "164.520",
                  },
                  {
                    title: "HIPAA Security Policies",
                    type: "Policy Set",
                    status: "Published",
                    cfr: "164.308-316",
                  },
                  {
                    title: "Breach Notification Procedures",
                    type: "Procedure",
                    status: "Published",
                    cfr: "164.400-414",
                  },
                  {
                    title: "Master BAA Template",
                    type: "Agreement",
                    status: "Published",
                    cfr: "164.504(e)",
                  },
                  {
                    title: "Contingency & DR Plan",
                    type: "Plan",
                    status: "Published",
                    cfr: "164.308(a)(7)",
                  },
                  {
                    title: "Workforce Training Program",
                    type: "Program",
                    status: "Published",
                    cfr: "164.308(a)(5)",
                  },
                  {
                    title: "ePHI Access & Encryption Policy",
                    type: "Policy",
                    status: "Under Review",
                    cfr: "164.312",
                  },
                  {
                    title: "Security Risk Assessment Template",
                    type: "Assessment",
                    status: "Published",
                    cfr: "164.308(a)(1)",
                  },
                ].map((doc, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent/50 transition-colors"
                    data-testid={`card-doc-${i}`}
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <FileText className="h-4 w-4 text-muted-foreground shrink-0" />{" "}
                      <div>
                        {" "}
                        <p className="text-sm font-medium">{doc.title}</p>{" "}
                        <div className="flex items-center gap-2 mt-0.5">
                          {" "}
                          <Badge variant="outline" className="text-[10px]">
                            {doc.type}
                          </Badge>{" "}
                          <span className="text-[10px] font-mono text-muted-foreground">
                            {doc.cfr}
                          </span>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Badge
                      className={
                        doc.status === "Published"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                      }
                    >
                      {" "}
                      {doc.status}
                    </Badge>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="mt-4 p-3 rounded-lg bg-muted/50 text-sm text-muted-foreground">
                {" "}
                <p className="flex items-center gap-2">
                  {" "}
                  <Lock className="h-4 w-4" /> All HIPAA documents are available in the Policy
                  Workspace for customization and deployment to client organizations.
                </p>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
