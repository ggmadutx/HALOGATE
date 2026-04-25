import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertCircle, Building2, CheckCircle, Clock, DollarSign, RefreshCw } from "lucide-react";
import { AgingReport, formatCurrency } from "./billingTypes";

export function AgingReportTab() {
  const { data, isLoading, isError, refetch } = useQuery<AgingReport>({
    queryKey: ["/api/admin/billing/aging-report"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex flex-col items-center justify-center py-12 text-muted-foreground"
        data-testid="aging-report-error"
      >
        <AlertCircle className="h-10 w-10 text-amber-500 mb-3" />
        <p className="text-sm font-medium">Failed to load aging report</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-aging">
          <RefreshCw className="h-4 w-4 mr-2" /> Refresh
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card data-testid="card-aging-current">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(data?.current || 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">0-30 days</p>
          </CardContent>
        </Card>
        <Card data-testid="card-aging-30days">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">30 Days</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {formatCurrency(data?.thirtyDays || 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">31-60 days</p>
          </CardContent>
        </Card>
        <Card data-testid="card-aging-60days">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">60 Days</CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {formatCurrency(data?.sixtyDays || 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">61-90 days</p>
          </CardContent>
        </Card>
        <Card data-testid="card-aging-90plus">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">90+ Days</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {formatCurrency(data?.ninetyPlusDays || 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Over 90 days</p>
          </CardContent>
        </Card>
        <Card data-testid="card-aging-total">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(data?.totalOutstanding || 0)}</div>
            <p className="text-xs text-muted-foreground mt-1">All receivables</p>
          </CardContent>
        </Card>
      </div>
      <Card data-testid="card-aging-breakdown">
        <CardHeader>
          <CardTitle>Accounts Receivable Breakdown</CardTitle>
          <CardDescription>Aging by organization</CardDescription>
        </CardHeader>
        <CardContent>
          {data?.accountsBreakdown && data.accountsBreakdown.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organization</TableHead>
                  <TableHead className="text-right">Current</TableHead>
                  <TableHead className="text-right">30 Days</TableHead>
                  <TableHead className="text-right">60 Days</TableHead>
                  <TableHead className="text-right">90+ Days</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.accountsBreakdown.map((account) => (
                  <TableRow key={account.orgId} data-testid={`row-aging-${account.orgId}`}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        {account.orgName}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{formatCurrency(account.current)}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(account.thirtyDays)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(account.sixtyDays)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(account.ninetyPlusDays)}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatCurrency(account.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-muted-foreground text-center py-8">No aging data available</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
