import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DollarSign,
  Clock,
  CheckCircle2,
  Download,
  Calendar,
  TrendingUp,
  ArrowUpRight,
  Wallet,
  FileText,
  CreditCard,
  AlertTriangle,
} from "lucide-react";
import { format, addDays } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import {
  formatCurrencyCents as formatCurrency,
  commissionStatusColors as statusColors,
} from "@/lib/adminUtils";

interface Commission {
  id: string;
  clientName: string;
  clientId: string;
  commissionType: "bounty" | "residual";
  status: "pending" | "approved" | "paid";
  amount: number;
  periodStart: Date;
  periodEnd: Date;
  paidAt: Date | null;
  invoiceNumber: string | null;
}

interface ApiCommission {
  id: string;
  clientName: string;
  clientId: string;
  commissionType: "bounty" | "residual";
  status: "pending" | "approved" | "paid";
  amount: number;
  periodStart: string;
  periodEnd: string;
  paidAt: string | null;
  invoiceNumber: string | null;
}

const commissionTypeColors: Record<string, string> = {
  bounty: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
  residual: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
};

function downloadCSV(data: Commission[]) {
  const headers = [
    "Client",
    "Type",
    "Period Start",
    "Period End",
    "Status",
    "Amount",
    "Invoice",
    "Paid At",
  ];
  const rows = data.map((c) => [
    c.clientName,
    c.commissionType,
    c.periodStart.toISOString().slice(0, 10),
    c.periodEnd.toISOString().slice(0, 10),
    c.status,
    (c.amount / 100).toFixed(2),
    c.invoiceNumber || "",
    c.paidAt ? c.paidAt.toISOString().slice(0, 10) : "",
  ]);
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `commission-statements-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function PartnerCommissions() {
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const {
    data: apiCommissions,
    isLoading,
    isError,
    error,
  } = useQuery<ApiCommission[]>({
    queryKey: ["/api/my-partner/commissions"],
  });

  const commissions: Commission[] = (apiCommissions || []).map((c) => ({
    ...c,
    periodStart: new Date(c.periodStart),
    periodEnd: new Date(c.periodEnd),
    paidAt: c.paidAt ? new Date(c.paidAt) : null,
  }));

  const pendingTotal = commissions
    .filter((c) => c.status === "pending")
    .reduce((sum, c) => sum + c.amount, 0);
  const approvedTotal = commissions
    .filter((c) => c.status === "approved")
    .reduce((sum, c) => sum + c.amount, 0);
  const paidTotal = commissions
    .filter((c) => c.status === "paid")
    .reduce((sum, c) => sum + c.amount, 0);

  const ytdBounty = commissions
    .filter((c) => c.commissionType === "bounty" && c.status === "paid")
    .reduce((sum, c) => sum + c.amount, 0);
  const ytdResidual = commissions
    .filter((c) => c.commissionType === "residual" && c.status === "paid")
    .reduce((sum, c) => sum + c.amount, 0);

  const nextPayoutDate = addDays(new Date(), 15);

  const filteredCommissions = commissions.filter((c) => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (typeFilter !== "all" && c.commissionType !== typeFilter) return false;
    return true;
  });

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        {" "}
        <AlertTriangle className="h-12 w-12 text-destructive" />{" "}
        <h2 className="text-xl font-semibold">Unable to load commissions</h2>{" "}
        <p className="text-muted-foreground text-center max-w-md">
          Please ensure you are logged in as a
        </p>{" "}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-commissions-title">
            {" "}
            Commissions
          </h1>{" "}
          <p className="text-muted-foreground">Track your earnings and payment history</p>{" "}
        </div>{" "}
        <Button
          variant="outline"
          onClick={() => {
            downloadCSV(commissions);
            toast({
              title: "Downloaded",
              description: "Commission statements saved to your downloads folder",
            });
          }}
          data-testid="button-download-statements"
        >
          {" "}
          <Download className="h-4 w-4 mr-2" /> Download Statements
        </Button>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {" "}
        <Card data-testid="card-pending-commissions">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-amber-500/10">
                {" "}
                <Clock className="h-5 w-5 text-amber-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-pending-total">
                  {" "}
                  {formatCurrency(pendingTotal)}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Pending</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-approved-commissions">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-blue-500/10">
                {" "}
                <CheckCircle2 className="h-5 w-5 text-blue-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-approved-total">
                  {" "}
                  {formatCurrency(approvedTotal)}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Approved</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-paid-commissions">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-green-500/10">
                {" "}
                <DollarSign className="h-5 w-5 text-green-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-paid-total">
                  {" "}
                  {formatCurrency(paidTotal)}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Paid YTD</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {" "}
        <Card className="lg:col-span-2" data-testid="card-ytd-breakdown">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <TrendingUp className="h-5 w-5 text-primary" /> Year-to-Date Earnings
            </CardTitle>{" "}
            <CardDescription>Breakdown by commission type</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="grid grid-cols-2 gap-6">
              {" "}
              <div className="p-6 rounded-lg bg-purple-500/10">
                {" "}
                <div className="flex items-center gap-3 mb-4">
                  {" "}
                  <ArrowUpRight className="h-6 w-6 text-purple-500" />{" "}
                  <span className="font-medium">Bounty Commissions</span>{" "}
                </div>{" "}
                <p className="text-3xl font-bold" data-testid="text-ytd-bounty">
                  {" "}
                  {formatCurrency(ytdBounty)}
                </p>{" "}
                <p className="text-sm text-muted-foreground mt-1">
                  {" "}
                  15% of first-year contract value
                </p>{" "}
              </div>{" "}
              <div className="p-6 rounded-lg bg-blue-500/10">
                {" "}
                <div className="flex items-center gap-3 mb-4">
                  {" "}
                  <TrendingUp className="h-6 w-6 text-blue-500" />{" "}
                  <span className="font-medium">Residual Commissions</span>{" "}
                </div>{" "}
                <p className="text-3xl font-bold" data-testid="text-ytd-residual">
                  {" "}
                  {formatCurrency(ytdResidual)}
                </p>{" "}
                <p className="text-sm text-muted-foreground mt-1"> 3% of recurring revenue</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-payment-schedule">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Calendar className="h-5 w-5 text-primary" /> Payment Schedule
            </CardTitle>{" "}
            <CardDescription>Upcoming payouts</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="p-4 rounded-lg bg-muted/50">
              {" "}
              <div className="flex items-center gap-2 mb-2">
                {" "}
                <CreditCard className="h-4 w-4 text-primary" />{" "}
                <span className="font-medium">Next Payout</span>{" "}
              </div>{" "}
              <p className="text-2xl font-bold" data-testid="text-next-payout-amount">
                {" "}
                {formatCurrency(approvedTotal)}
              </p>{" "}
              <p className="text-sm text-muted-foreground" data-testid="text-next-payout-date">
                {" "}
                {format(nextPayoutDate, "MMMM d, yyyy")}
              </p>{" "}
            </div>{" "}
            <div className="space-y-2 text-sm">
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <span className="text-muted-foreground">Payment Method</span>{" "}
                <span className="font-medium">ACH Transfer</span>{" "}
              </div>{" "}
              <div className="flex items-center justify-between">
                {" "}
                <span className="text-muted-foreground">Payment Frequency</span>{" "}
                <span className="font-medium">Monthly</span>{" "}
              </div>{" "}
              <div className="flex items-center justify-between">
                {" "}
                <span className="text-muted-foreground">Minimum Payout</span>{" "}
                <span className="font-medium">$100</span>{" "}
              </div>{" "}
            </div>{" "}
            <Button
              variant="outline"
              className="w-full"
              onClick={() =>
                window.open(
                  "mailto:billing@halogate.io?subject=Update%20Partner%20Payment%20Information",
                  "_blank",
                )
              }
              data-testid="button-update-payment"
            >
              {" "}
              <Wallet className="h-4 w-4 mr-2" /> Update Payment Info
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-commission-history">
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <FileText className="h-5 w-5 text-primary" /> Commission History
            </CardTitle>{" "}
            <CardDescription>All commission transactions</CardDescription>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              {" "}
              <SelectTrigger className="w-32" data-testid="select-status-filter">
                {" "}
                <SelectValue placeholder="Status" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Status</SelectItem>{" "}
                <SelectItem value="pending">Pending</SelectItem>{" "}
                <SelectItem value="approved">Approved</SelectItem>{" "}
                <SelectItem value="paid">Paid</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              {" "}
              <SelectTrigger className="w-32" data-testid="select-type-filter">
                {" "}
                <SelectValue placeholder="Type" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Types</SelectItem>{" "}
                <SelectItem value="bounty">Bounty</SelectItem>{" "}
                <SelectItem value="residual">Residual</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Client</TableHead> <TableHead>Type</TableHead>{" "}
                <TableHead>Period</TableHead> <TableHead>Status</TableHead>{" "}
                <TableHead className="text-right">Amount</TableHead>{" "}
                <TableHead>Invoice</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {filteredCommissions.map((commission) => (
                <TableRow key={commission.id} data-testid={`row-commission-${commission.id}`}>
                  {" "}
                  <TableCell className="font-medium" data-testid={`text-client-${commission.id}`}>
                    {" "}
                    {commission.clientName}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <Badge className={commissionTypeColors[commission.commissionType]}>
                      {" "}
                      {commission.commissionType.charAt(0).toUpperCase() +
                        commission.commissionType.slice(1)}
                    </Badge>{" "}
                  </TableCell>{" "}
                  <TableCell className="text-muted-foreground">
                    {" "}
                    {format(commission.periodStart, "MMM yyyy")}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <Badge
                      className={statusColors[commission.status]}
                      data-testid={`badge-status-${commission.id}`}
                    >
                      {" "}
                      {commission.status.charAt(0).toUpperCase() + commission.status.slice(1)}
                    </Badge>{" "}
                  </TableCell>{" "}
                  <TableCell
                    className="text-right font-medium"
                    data-testid={`text-amount-${commission.id}`}
                  >
                    {" "}
                    {formatCurrency(commission.amount)}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    {commission.invoiceNumber ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          window.open(`/api/invoices/${commission.invoiceNumber}/pdf`, "_blank")
                        }
                        data-testid={`button-invoice-${commission.id}`}
                      >
                        {" "}
                        <FileText className="h-4 w-4 mr-1" /> {commission.invoiceNumber}
                      </Button>
                    ) : (
                      <span className="text-muted-foreground">--</span>
                    )}
                  </TableCell>{" "}
                </TableRow>
              ))}
              {filteredCommissions.length === 0 && (
                <TableRow>
                  {" "}
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    {" "}
                    No commissions found matching your filters.
                  </TableCell>{" "}
                </TableRow>
              )}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
