import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Shield, Building2, AlertTriangle, Clock } from "lucide-react";

interface CustodyOverviewData {
  arrangements: {
    id: string;
    orgProfileId: string;
    assetName: string;
    custodyModel: string | null;
    vendorName: string | null;
    criticality: string | null;
    status: string | null;
    createdAt: string;
  }[];
  outsourcing: {
    id: string;
    orgProfileId: string;
    functionName: string;
    vendorName: string | null;
    criticality: string | null;
    status: string | null;
    createdAt: string;
  }[];
  concentrationRisks: {
    id: string;
    orgProfileId: string;
    assessmentName: string;
    overallRiskLevel: string | null;
    overallRiskScore: number | null;
    createdAt: string;
  }[];
  summary: {
    totalArrangements: number;
    totalOutsourcing: number;
    totalConcentrationRisks: number;
    highRiskArrangements: number;
    criticalOutsourcing: number;
  };
}

const criticalityBadge = (level: string | null) => {
  switch (level) {
    case "critical":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    case "high":
      return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    case "medium":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    case "low":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    default:
      return "";
  }
};

const riskLevelBadge = (level: string | null) => {
  switch (level) {
    case "critical":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    case "high":
      return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    case "medium":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    case "low":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    default:
      return "";
  }
};

export default function CustodyOversight() {
  const [activeTab, setActiveTab] = useState("arrangements");

  const { data, isLoading, isError } = useQuery<CustodyOverviewData>({
    queryKey: ["/api/admin/custody-overview"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="custody-oversight-loading">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid gap-4 md:grid-cols-3">
          {" "}
          <Skeleton className="h-28" /> <Skeleton className="h-28" />{" "}
          <Skeleton className="h-28" />{" "}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 text-muted-foreground"
        data-testid="custody-oversight-error"
      >
        {" "}
        <AlertTriangle className="h-10 w-10 text-amber-500 mb-3" />{" "}
        <p className="text-sm font-medium">Failed to load custody data</p>{" "}
      </div>
    );
  }

  const summary = data?.summary || {
    totalArrangements: 0,
    totalOutsourcing: 0,
    totalConcentrationRisks: 0,
    highRiskArrangements: 0,
    criticalOutsourcing: 0,
  };

  return (
    <div className="space-y-6" data-testid="custody-oversight-page">
      {" "}
      <div>
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="text-page-title"
        >
          {" "}
          <Shield className="h-6 w-6" /> Custody Oversight
        </h1>{" "}
        <p className="text-muted-foreground" data-testid="text-page-subtitle">
          Platform-level custody arrangements
        </p>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-3">
        {" "}
        <Card data-testid="card-total-arrangements">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Custody Arrangements</CardTitle>{" "}
            <Shield className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-arrangements">
              {" "}
              {summary.totalArrangements}
            </div>{" "}
            {summary.highRiskArrangements > 0 && (
              <div className="flex items-center gap-1 mt-1">
                {" "}
                <AlertTriangle className="h-3 w-3 text-red-500" />{" "}
                <span className="text-xs text-red-500" data-testid="text-high-risk-count">
                  {" "}
                  {summary.highRiskArrangements} high risk
                </span>{" "}
              </div>
            )}
            {summary.highRiskArrangements === 0 && (
              <p className="text-xs text-muted-foreground mt-1">No high risk items</p>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-total-outsourcing">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Outsourcing Entries</CardTitle>{" "}
            <Building2 className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-outsourcing">
              {" "}
              {summary.totalOutsourcing}
            </div>{" "}
            {summary.criticalOutsourcing > 0 && (
              <div className="flex items-center gap-1 mt-1">
                {" "}
                <AlertTriangle className="h-3 w-3 text-red-500" />{" "}
                <span className="text-xs text-red-500" data-testid="text-critical-outsourcing">
                  {" "}
                  {summary.criticalOutsourcing} critical
                </span>{" "}
              </div>
            )}
            {summary.criticalOutsourcing === 0 && (
              <p className="text-xs text-muted-foreground mt-1">No critical items</p>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-total-concentration">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Concentration Risks</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-concentration">
              {" "}
              {summary.totalConcentrationRisks}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1">Across all tenants</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-custody-tabs">
        {" "}
        <CardContent className="pt-6">
          {" "}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            {" "}
            <TabsList data-testid="tabs-custody">
              {" "}
              <TabsTrigger value="arrangements" data-testid="tab-arrangements">
                {" "}
                Custody Arrangements
              </TabsTrigger>{" "}
              <TabsTrigger value="outsourcing" data-testid="tab-outsourcing">
                {" "}
                Outsourcing Register
              </TabsTrigger>{" "}
              <TabsTrigger value="concentration" data-testid="tab-concentration">
                {" "}
                Concentration Risks
              </TabsTrigger>{" "}
            </TabsList>{" "}
            <TabsContent value="arrangements" className="mt-4">
              {" "}
              {(data?.arrangements?.length || 0) === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  {" "}
                  <Shield className="h-10 w-10 text-muted-foreground mb-3" />{" "}
                  <p className="text-muted-foreground">No custody arrangements found</p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Asset Name</TableHead> <TableHead>Vendor</TableHead>{" "}
                      <TableHead>Custody Model</TableHead> <TableHead>Criticality</TableHead>{" "}
                      <TableHead>Status</TableHead> <TableHead>Created</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {data?.arrangements && data.arrangements.length > 0 ? (
                      data.arrangements.map((a) => (
                        <TableRow key={a.id} data-testid={`row-arrangement-${a.id}`}>
                          {" "}
                          <TableCell className="font-medium">{a.assetName}</TableCell>{" "}
                          <TableCell>{a.vendorName || "—"}</TableCell>{" "}
                          <TableCell>{a.custodyModel || "—"}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            {a.criticality ? (
                              <Badge className={criticalityBadge(a.criticality)}>
                                {" "}
                                {a.criticality}
                              </Badge>
                            ) : (
                              "—"
                            )}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant={a.status === "active" ? "default" : "secondary"}>
                              {" "}
                              {a.status || "—"}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-1 text-muted-foreground text-sm">
                              {" "}
                              <Clock className="h-3 w-3" />{" "}
                              {new Date(a.createdAt).toLocaleDateString()}
                            </div>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No custody arrangements found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>{" "}
                </Table>
              )}
            </TabsContent>{" "}
            <TabsContent value="outsourcing" className="mt-4">
              {" "}
              {(data?.outsourcing?.length || 0) === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  {" "}
                  <Building2 className="h-10 w-10 text-muted-foreground mb-3" />{" "}
                  <p className="text-muted-foreground">No outsourcing entries found</p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Function Name</TableHead> <TableHead>Vendor</TableHead>{" "}
                      <TableHead>Criticality</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>Created</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {data?.outsourcing && data.outsourcing.length > 0 ? (
                      data.outsourcing.map((o) => (
                        <TableRow key={o.id} data-testid={`row-outsourcing-${o.id}`}>
                          {" "}
                          <TableCell className="font-medium">{o.functionName}</TableCell>{" "}
                          <TableCell>{o.vendorName || "—"}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            {o.criticality ? (
                              <Badge className={criticalityBadge(o.criticality)}>
                                {" "}
                                {o.criticality}
                              </Badge>
                            ) : (
                              "—"
                            )}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant={o.status === "active" ? "default" : "secondary"}>
                              {" "}
                              {o.status || "—"}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-1 text-muted-foreground text-sm">
                              {" "}
                              <Clock className="h-3 w-3" />{" "}
                              {new Date(o.createdAt).toLocaleDateString()}
                            </div>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          No outsourcing entries found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>{" "}
                </Table>
              )}
            </TabsContent>{" "}
            <TabsContent value="concentration" className="mt-4">
              {" "}
              {(data?.concentrationRisks?.length || 0) === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  {" "}
                  <AlertTriangle className="h-10 w-10 text-muted-foreground mb-3" />{" "}
                  <p className="text-muted-foreground">
                    No concentration risk assessments found
                  </p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Assessment Name</TableHead> <TableHead>Risk Level</TableHead>{" "}
                      <TableHead>Risk Score</TableHead> <TableHead>Created</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {data?.concentrationRisks && data.concentrationRisks.length > 0 ? (
                      data.concentrationRisks.map((c) => (
                        <TableRow key={c.id} data-testid={`row-concentration-${c.id}`}>
                          {" "}
                          <TableCell className="font-medium">{c.assessmentName}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            {c.overallRiskLevel ? (
                              <Badge className={riskLevelBadge(c.overallRiskLevel)}>
                                {" "}
                                {c.overallRiskLevel}
                              </Badge>
                            ) : (
                              "—"
                            )}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {c.overallRiskScore != null ? (
                              <span
                                className={
                                  c.overallRiskScore >= 80
                                    ? "text-red-600 dark:text-red-400 font-medium"
                                    : c.overallRiskScore >= 60
                                      ? "text-amber-600 dark:text-amber-400 font-medium"
                                      : "text-emerald-600 dark:text-emerald-400 font-medium"
                                }
                              >
                                {" "}
                                {c.overallRiskScore}
                              </span>
                            ) : (
                              "—"
                            )}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-1 text-muted-foreground text-sm">
                              {" "}
                              <Clock className="h-3 w-3" />{" "}
                              {new Date(c.createdAt).toLocaleDateString()}
                            </div>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                          No concentration risk assessments found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>{" "}
                </Table>
              )}
            </TabsContent>{" "}
          </Tabs>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
