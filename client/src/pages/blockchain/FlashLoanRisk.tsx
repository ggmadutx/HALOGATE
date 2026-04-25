import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, DollarSign, Shield, Activity } from "lucide-react";

interface Assessment {
  id: number;
  protocol_name: string;
  chain: string;
  vulnerability_score: number;
  exposure_amount: string;
  mitigation_status: string;
  attack_vectors: string[];
  last_assessment_at: string;
}

interface FlashLoanData {
  assessments: Assessment[];
  stats: {
    protocols_assessed: number;
    high_risk: number;
    total_exposure: string;
    avg_vulnerability: number;
  };
}

export function FlashLoanTab() {
  const { data, isLoading, isError } = useQuery<FlashLoanData>({
    queryKey: ["/api/flash-loan-risk"],
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "protected":
        return <Badge className="bg-green-500/10 text-green-500">Protected</Badge>;
      case "review_required":
        return <Badge className="bg-red-500/10 text-red-500">Review Required</Badge>;
      case "monitoring":
        return <Badge className="bg-yellow-500/10 text-yellow-500">Monitoring</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="flash-loan-tab-loading">
        {" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="flash-loan-tab">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-assessed">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Protocols Assessed</CardTitle>{" "}
            <Shield className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.protocols_assessed}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-high-risk">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">High Risk</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-red-500">{data?.stats.high_risk}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-exposure">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Exposure</CardTitle>{" "}
            <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.total_exposure}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-avg">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Avg Vulnerability</CardTitle>{" "}
            <Activity className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.avg_vulnerability}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Risk Assessments</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Protocol</TableHead> <TableHead>Chain</TableHead>{" "}
                <TableHead>Vulnerability</TableHead> <TableHead>Exposure</TableHead>{" "}
                <TableHead>Status</TableHead> <TableHead>Attack Vectors</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {data?.assessments && data.assessments.length > 0 ? (
                data.assessments.map((a) => (
                  <TableRow key={a.id} data-testid={`row-assessment-${a.id}`}>
                    {" "}
                    <TableCell className="font-medium">{a.protocol_name}</TableCell>{" "}
                    <TableCell>{a.chain}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Progress value={a.vulnerability_score} className="w-16" />{" "}
                        <span className="text-sm">{a.vulnerability_score}</span>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell className="font-mono">{a.exposure_amount}</TableCell>{" "}
                    <TableCell>{getStatusBadge(a.mitigation_status)}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex flex-wrap gap-1">
                        {" "}
                        {a.attack_vectors.map((v, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {v}
                          </Badge>
                        ))}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No assessments found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

export default function FlashLoanRisk() {
  const { data, isLoading, isError } = useQuery<FlashLoanData>({
    queryKey: ["/api/flash-loan-risk"],
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "protected":
        return <Badge className="bg-green-500/10 text-green-500">Protected</Badge>;
      case "review_required":
        return <Badge className="bg-red-500/10 text-red-500">Review Required</Badge>;
      case "monitoring":
        return <Badge className="bg-yellow-500/10 text-yellow-500">Monitoring</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="flash-loan-loading">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="flash-loan-page">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Flash Loan Risk Assessment
        </h1>{" "}
        <p className="text-muted-foreground">Monitor and assess flash loan attack vectors</p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-assessed">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Protocols Assessed</CardTitle>{" "}
            <Shield className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.protocols_assessed}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-high-risk">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">High Risk</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-red-500">{data?.stats.high_risk}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-exposure">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Exposure</CardTitle>{" "}
            <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.total_exposure}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-avg">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Avg Vulnerability</CardTitle>{" "}
            <Activity className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.avg_vulnerability}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Risk Assessments</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Protocol</TableHead> <TableHead>Chain</TableHead>{" "}
                <TableHead>Vulnerability</TableHead> <TableHead>Exposure</TableHead>{" "}
                <TableHead>Status</TableHead> <TableHead>Attack Vectors</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {data?.assessments && data.assessments.length > 0 ? (
                data.assessments.map((a) => (
                  <TableRow key={a.id} data-testid={`row-assessment-${a.id}`}>
                    {" "}
                    <TableCell className="font-medium">{a.protocol_name}</TableCell>{" "}
                    <TableCell>{a.chain}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Progress value={a.vulnerability_score} className="w-16" />{" "}
                        <span className="text-sm">{a.vulnerability_score}</span>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell className="font-mono">{a.exposure_amount}</TableCell>{" "}
                    <TableCell>{getStatusBadge(a.mitigation_status)}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex flex-wrap gap-1">
                        {" "}
                        {a.attack_vectors.map((v, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {v}
                          </Badge>
                        ))}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No assessments found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
