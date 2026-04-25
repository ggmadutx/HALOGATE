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
import { Droplet, CheckCircle, AlertTriangle, DollarSign } from "lucide-react";

interface Pool {
  id: number;
  pool_name: string;
  dex_protocol: string;
  chain: string;
  tvl: string;
  compliance_status: string;
  aml_risk_score: number;
  sanctioned_exposure: number;
}

interface PoolData {
  pools: Pool[];
  stats: { total_pools: number; compliant: number; flagged: number; total_tvl: string };
}

export function LiquidityPoolTab() {
  const { data, isLoading, isError } = useQuery<PoolData>({ queryKey: ["/api/liquidity-pools"] });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "compliant":
        return <Badge className="bg-green-500/10 text-green-500">Compliant</Badge>;
      case "under_review":
        return <Badge className="bg-yellow-500/10 text-yellow-500">Under Review</Badge>;
      case "flagged":
        return <Badge className="bg-red-500/10 text-red-500">Flagged</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="pools-tab-loading">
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
    <div className="space-y-6" data-testid="liquidity-pools-tab">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Pools</CardTitle>{" "}
            <Droplet className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {data?.stats.total_pools?.toLocaleString()}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-compliant">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Compliant</CardTitle>{" "}
            <CheckCircle className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-green-500">
              {data?.stats.compliant?.toLocaleString()}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-flagged">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Flagged</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-red-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-red-500">{data?.stats.flagged}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-tvl">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total TVL</CardTitle>{" "}
            <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.total_tvl}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Pool Registry</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Pool</TableHead> <TableHead>DEX</TableHead> <TableHead>Chain</TableHead>{" "}
                <TableHead>TVL</TableHead> <TableHead>Status</TableHead>{" "}
                <TableHead>AML Risk</TableHead> <TableHead>Sanctioned</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {data?.pools && data.pools.length > 0 ? (
                data.pools.map((p) => (
                  <TableRow key={p.id} data-testid={`row-pool-${p.id}`}>
                    {" "}
                    <TableCell className="font-medium">{p.pool_name}</TableCell>{" "}
                    <TableCell>{p.dex_protocol}</TableCell> <TableCell>{p.chain}</TableCell>{" "}
                    <TableCell className="font-mono">{p.tvl}</TableCell>{" "}
                    <TableCell>{getStatusBadge(p.compliance_status)}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Progress value={p.aml_risk_score} className="w-12" />{" "}
                        <span className="text-sm">{p.aml_risk_score}</span>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      <Badge variant={p.sanctioned_exposure > 0.5 ? "destructive" : "outline"}>
                        {p.sanctioned_exposure}%
                      </Badge>
                    </TableCell>{" "}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No pools found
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

export default function LiquidityPoolCompliance() {
  const { data, isLoading, isError } = useQuery<PoolData>({ queryKey: ["/api/liquidity-pools"] });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "compliant":
        return <Badge className="bg-green-500/10 text-green-500">Compliant</Badge>;
      case "under_review":
        return <Badge className="bg-yellow-500/10 text-yellow-500">Under Review</Badge>;
      case "flagged":
        return <Badge className="bg-red-500/10 text-red-500">Flagged</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="pools-loading">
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
    <div className="space-y-6" data-testid="liquidity-pools-page">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Liquidity Pool Compliance
        </h1>{" "}
        <p className="text-muted-foreground">AMM/DEX regulatory monitoring</p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Pools</CardTitle>{" "}
            <Droplet className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {data?.stats.total_pools?.toLocaleString()}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-compliant">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Compliant</CardTitle>{" "}
            <CheckCircle className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-green-500">
              {data?.stats.compliant?.toLocaleString()}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-flagged">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Flagged</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-red-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-red-500">{data?.stats.flagged}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-tvl">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total TVL</CardTitle>{" "}
            <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{data?.stats.total_tvl}</div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Pool Registry</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Pool</TableHead> <TableHead>DEX</TableHead> <TableHead>Chain</TableHead>{" "}
                <TableHead>TVL</TableHead> <TableHead>Status</TableHead>{" "}
                <TableHead>AML Risk</TableHead> <TableHead>Sanctioned</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {data?.pools && data.pools.length > 0 ? (
                data.pools.map((p) => (
                  <TableRow key={p.id} data-testid={`row-pool-${p.id}`}>
                    {" "}
                    <TableCell className="font-medium">{p.pool_name}</TableCell>{" "}
                    <TableCell>{p.dex_protocol}</TableCell> <TableCell>{p.chain}</TableCell>{" "}
                    <TableCell className="font-mono">{p.tvl}</TableCell>{" "}
                    <TableCell>{getStatusBadge(p.compliance_status)}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Progress value={p.aml_risk_score} className="w-12" />{" "}
                        <span className="text-sm">{p.aml_risk_score}</span>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      <Badge variant={p.sanctioned_exposure > 0.5 ? "destructive" : "outline"}>
                        {p.sanctioned_exposure}%
                      </Badge>
                    </TableCell>{" "}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No pools found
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
