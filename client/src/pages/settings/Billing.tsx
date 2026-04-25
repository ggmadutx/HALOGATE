import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CreditCard,
  FileText,
  Download,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  Calendar,
  Receipt,
  Banknote,
  ArrowUpRight,
  Mail,
} from "lucide-react";
import { format } from "date-fns";
import { type InvoiceStatus, getInvoiceBadgeVariant, getInvoiceLabel } from "@shared/status-enums";

interface Invoice {
  id: string;
  invoiceNumber: string;
  orgProfileId: string;
  billingAccountId: string;
  totalAmount: string;
  amountPaid: string;
  amountDue: string;
  status: "pending" | "partially_paid" | "paid" | "overdue" | "cancelled" | "draft";
  dueDate: string;
  issueDate: string;
  periodStart: string;
  periodEnd: string;
  subscriptionTier: string;
  notes?: string;
  createdAt: string;
  paidDate?: string;
}

interface InvoiceDetails {
  invoice: Invoice;
  lineItems: Array<{
    id: string;
    description: string;
    quantity: number;
    unitPrice: string;
    total: string;
  }>;
  payments: Payment[];
  billingAccount: any;
  organizationName: string;
}

interface Payment {
  id: string;
  invoiceId: string;
  billingAccountId: string;
  amount: string;
  method: "ach" | "wire" | "check" | "card";
  referenceNumber?: string;
  receiptNumber: string;
  notes?: string;
  createdAt: string;
  processedAt: string;
}

interface BillingSummary {
  account: {
    id: string;
    orgProfileId: string;
    billingName: string;
    billingEmail: string;
    status: string;
    billingCycle: string;
  } | null;
  outstandingBalance: number;
  totalPaid: number;
  invoiceCount: number;
  overdueCount: number;
}

interface InvoicesResponse {
  invoices: Invoice[];
  total: number;
}

const tierLabels: Record<string, string> = {
  free: "DIY Free",
  starter: "Starter",
  professional: "Professional",
  enterprise: "Enterprise",
  custom: "Custom",
};

const methodLabels: Record<string, string> = {
  ach: "ACH Transfer",
  wire: "Wire Transfer",
  check: "Check",
  card: "Card",
};

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  testId,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: typeof DollarSign;
  testId: string;
}) {
  return (
    <Card data-testid={testId}>
      {" "}
      <CardContent className="pt-6">
        {" "}
        <div className="flex items-center justify-between gap-2">
          {" "}
          <div>
            {" "}
            <p className="text-sm text-muted-foreground">{title}</p>{" "}
            <p className="text-2xl font-bold">{value}</p>{" "}
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>{" "}
          <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
            {" "}
            <Icon className="h-5 w-5 text-primary" />{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function InvoiceDetailsDialog({ invoice }: { invoice: Invoice }) {
  const {
    data: details,
    isLoading,
    isError,
  } = useQuery<InvoiceDetails>({
    queryKey: [`/api/billing/invoices/${invoice.id}`],
  });

  return (
    <Dialog>
      {" "}
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" data-testid={`button-view-invoice-${invoice.id}`}>
          {" "}
          <FileText className="h-4 w-4" />{" "}
        </Button>
      </DialogTrigger>{" "}
      <DialogContent className="max-w-2xl">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle className="flex items-center gap-2">
            {" "}
            <Receipt className="h-5 w-5" /> Invoice {invoice.invoiceNumber}
          </DialogTitle>{" "}
          <DialogDescription>
            {" "}
            {tierLabels[invoice.subscriptionTier] || invoice.subscriptionTier} subscription for{" "}
            {format(new Date(invoice.periodStart), "MMM d")} -{" "}
            {format(new Date(invoice.periodEnd), "MMM d, yyyy")}
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <div className="space-y-6">
          {" "}
          <div className="flex items-center justify-between gap-4 p-4 bg-muted/50 rounded-md flex-wrap">
            {" "}
            <div>
              {" "}
              <p className="text-sm text-muted-foreground">Total Amount</p>{" "}
              <p className="text-2xl font-bold">
                ${parseFloat(invoice.totalAmount || "0").toLocaleString()}
              </p>{" "}
            </div>{" "}
            <div>
              {" "}
              <p className="text-sm text-muted-foreground">Amount Due</p>{" "}
              <p className="text-xl font-semibold">
                ${parseFloat(invoice.amountDue || "0").toLocaleString()}
              </p>{" "}
            </div>{" "}
            <div>
              {" "}
              <p className="text-sm text-muted-foreground">Status</p>{" "}
              <Badge
                variant={getInvoiceBadgeVariant((invoice.status as InvoiceStatus) || "pending")}
              >
                {" "}
                {getInvoiceLabel((invoice.status as InvoiceStatus) || "pending")}
              </Badge>{" "}
            </div>{" "}
            <div>
              {" "}
              <p className="text-sm text-muted-foreground">Due Date</p>{" "}
              <p className="font-medium">{format(new Date(invoice.dueDate), "MMM d, yyyy")}</p>{" "}
            </div>{" "}
          </div>{" "}
          {isLoading ? (
            <div className="space-y-2">
              {" "}
              <Skeleton className="h-8" /> <Skeleton className="h-24" />{" "}
            </div>
          ) : isError ? (
            <div className="flex items-center gap-2 py-4 text-destructive">
              {" "}
              <AlertCircle className="h-4 w-4" />{" "}
              <p className="text-sm">Failed to load invoice details.</p>{" "}
            </div>
          ) : details ? (
            <>
              {" "}
              <div>
                {" "}
                <h4 className="font-medium mb-3">Line Items</h4>{" "}
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Description</TableHead>{" "}
                      <TableHead className="text-right">Qty</TableHead>{" "}
                      <TableHead className="text-right">Unit Price</TableHead>{" "}
                      <TableHead className="text-right">Total</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {details.lineItems?.map((item) => (
                      <TableRow key={item.id}>
                        {" "}
                        <TableCell>{item.description}</TableCell>{" "}
                        <TableCell className="text-right">{item.quantity}</TableCell>{" "}
                        <TableCell className="text-right">
                          ${parseFloat(item.unitPrice || "0").toLocaleString()}
                        </TableCell>{" "}
                        <TableCell className="text-right font-medium">
                          ${parseFloat(item.total || "0").toLocaleString()}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                    {(!details.lineItems || details.lineItems.length === 0) && (
                      <TableRow>
                        {" "}
                        <TableCell colSpan={4} className="text-center text-muted-foreground">
                          {" "}
                          No line items
                        </TableCell>{" "}
                      </TableRow>
                    )}
                  </TableBody>{" "}
                </Table>{" "}
              </div>{" "}
              {details.payments && details.payments.length > 0 && (
                <div>
                  {" "}
                  <h4 className="font-medium mb-3">Payment History</h4>{" "}
                  <div className="space-y-2">
                    {" "}
                    {details.payments.map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between gap-2 p-3 border rounded-md"
                      >
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
                          <div>
                            {" "}
                            <p className="text-sm font-medium">
                              ${parseFloat(payment.amount || "0").toLocaleString()}
                            </p>{" "}
                            <p className="text-xs text-muted-foreground">
                              {" "}
                              {methodLabels[payment.method]}{" "}
                              {payment.referenceNumber && `- Ref: ${payment.referenceNumber}`}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground">
                          {" "}
                          {format(
                            new Date(payment.processedAt || payment.createdAt),
                            "MMM d, yyyy",
                          )}
                        </p>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </div>
              )}
            </>
          ) : null}
          {invoice.notes && (
            <div>
              {" "}
              <h4 className="font-medium mb-2">Notes</h4>{" "}
              <p className="text-sm text-muted-foreground">{invoice.notes}</p>{" "}
            </div>
          )}
          <div className="flex justify-end gap-2 pt-4 border-t">
            {" "}
            <Button
              variant="outline"
              size="sm"
              data-testid={`button-download-invoice-${invoice.id}`}
              onClick={() => {
                window.open(`/api/billing/invoices/${invoice.id}/pdf`, "_blank");
              }}
            >
              {" "}
              <Download className="h-4 w-4 mr-2" /> Download PDF
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

export default function Billing() {
  const { toast } = useToast();
  const {
    data: summary,
    isLoading: summaryLoading,
    isError: isErrorSummary,
  } = useQuery<BillingSummary>({
    queryKey: ["/api/billing/summary"],
  });

  const {
    data: invoicesResponse,
    isLoading: invoicesLoading,
    isError: isErrorInvoices,
  } = useQuery<InvoicesResponse>({
    queryKey: ["/api/billing/invoices"],
  });

  const invoices = invoicesResponse?.invoices || [];
  const pendingInvoices = invoices.filter(
    (inv) => inv.status === "pending" || inv.status === "partially_paid",
  );

  if (summaryLoading) {
    return (
      <div className="container mx-auto py-8 px-4 space-y-8">
        {" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (isErrorSummary) {
    return (
      <div className="container mx-auto py-8 px-4">
        {" "}
        <div className="flex items-center gap-2 text-destructive">
          {" "}
          <AlertCircle className="h-5 w-5" />{" "}
          <p>Failed to load billing information. Please try again later.</p>{" "}
        </div>{" "}
      </div>
    );
  }

  const subscriptionTier = summary?.account?.billingName?.includes("Enterprise")
    ? "enterprise"
    : summary?.account?.billingName?.includes("Professional")
      ? "professional"
      : summary?.account?.billingName?.includes("Starter")
        ? "starter"
        : "free";

  return (
    <div className="container mx-auto py-8 px-4 space-y-8" data-testid="page-billing">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold"> Billing & Invoices</h1>{" "}
          <p className="text-muted-foreground">
            Manage your subscription and view payment history
          </p>{" "}
        </div>{" "}
        <Badge variant="outline" className="text-sm">
          {" "}
          <Building2 className="h-3 w-3 mr-1" /> {tierLabels[subscriptionTier] || subscriptionTier}{" "}
          Plan
        </Badge>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <StatCard
          title="Outstanding Balance"
          value={`$${(summary?.outstandingBalance || 0).toLocaleString()}`}
          subtitle="Amount due"
          icon={DollarSign}
          testId="card-stat-balance"
        />{" "}
        <StatCard
          title="Total Paid"
          value={`$${(summary?.totalPaid || 0).toLocaleString()}`}
          subtitle="All-time payments"
          icon={CheckCircle2}
          testId="card-stat-paid"
        />{" "}
        <StatCard
          title="Pending Invoices"
          value={pendingInvoices.length}
          subtitle="Awaiting payment"
          icon={Clock}
          testId="card-stat-pending"
        />{" "}
        <StatCard
          title="Overdue Invoices"
          value={summary?.overdueCount || 0}
          subtitle={(summary?.overdueCount || 0) > 0 ? "Action needed" : "All clear"}
          icon={(summary?.overdueCount || 0) > 0 ? AlertCircle : CheckCircle2}
          testId="card-stat-overdue"
        />{" "}
      </div>{" "}
      <Card data-testid="card-payment-info">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Payment Information</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {" "}
            <div className="space-y-4">
              {" "}
              <div>
                {" "}
                <p className="text-sm font-medium">ACH Transfer</p>{" "}
                <div className="mt-2 p-3 bg-muted/50 rounded-md text-sm space-y-1">
                  {" "}
                  <p>
                    Bank Name: <span className="font-medium">First National Bank</span>
                  </p>{" "}
                  <p>
                    Routing Number: <span className="font-medium">021000021</span>
                  </p>{" "}
                  <p>
                    Account Number: <span className="font-medium">****4829</span>
                  </p>{" "}
                  <p>
                    Account Name: <span className="font-medium">Halogate</span>
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm font-medium">Wire Transfer</p>{" "}
                <div className="mt-2 p-3 bg-muted/50 rounded-md text-sm space-y-1">
                  {" "}
                  <p>
                    SWIFT Code: <span className="font-medium">FNBBUS33</span>
                  </p>{" "}
                  <p>
                    Reference: <span className="font-medium">Include Invoice Number</span>
                  </p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <div className="space-y-4">
              {" "}
              <div>
                {" "}
                <p className="text-sm font-medium">Mail Check To</p>{" "}
                <div className="mt-2 p-3 bg-muted/50 rounded-md text-sm space-y-1">
                  {" "}
                  <p>Halogate</p> <p>Accounts Receivable</p> <p>Dallas, TX 75228</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="p-3 border rounded-md">
                {" "}
                <p className="text-sm font-medium">Questions?</p>{" "}
                <p className="text-sm text-muted-foreground">Contact billing@halogate.io</p>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-invoices">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Invoice History</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {invoicesLoading ? (
            <div className="space-y-2">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14" />
              ))}
            </div>
          ) : invoices.length > 0 ? (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Invoice</TableHead> <TableHead>Period</TableHead>{" "}
                  <TableHead>Amount</TableHead> <TableHead>Due Date</TableHead>{" "}
                  <TableHead>Status</TableHead>{" "}
                  <TableHead className="text-right">Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id} data-testid={`row-invoice-${invoice.id}`}>
                    {" "}
                    <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>{" "}
                    <TableCell className="text-sm text-muted-foreground">
                      {" "}
                      {format(new Date(invoice.periodStart), "MMM d")} -{" "}
                      {format(new Date(invoice.periodEnd), "MMM d, yyyy")}
                    </TableCell>{" "}
                    <TableCell className="font-medium">
                      {" "}
                      ${parseFloat(invoice.totalAmount || "0").toLocaleString()}
                    </TableCell>{" "}
                    <TableCell className="text-sm">
                      {" "}
                      {format(new Date(invoice.dueDate), "MMM d, yyyy")}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant={getInvoiceBadgeVariant(
                          (invoice.status as InvoiceStatus) || "pending",
                        )}
                      >
                        {" "}
                        {getInvoiceLabel((invoice.status as InvoiceStatus) || "pending")}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-right">
                      {" "}
                      <div className="flex items-center justify-end gap-1">
                        {" "}
                        <InvoiceDetailsDialog invoice={invoice} />{" "}
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`button-download-pdf-${invoice.id}`}
                          onClick={() => {
                            window.open(`/api/billing/invoices/${invoice.id}/pdf`, "_blank");
                          }}
                        >
                          {" "}
                          <Download className="h-4 w-4" />{" "}
                        </Button>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>
          ) : (
            <div className="text-center py-12">
              {" "}
              <Receipt className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
              <h3 className="font-medium">No invoices yet</h3>{" "}
              <p className="text-sm text-muted-foreground mt-1">
                {" "}
                Your invoices will appear here once generated
              </p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-subscription">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Upgrade Your Plan</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div>
              {" "}
              <p className="text-sm text-muted-foreground">Current Plan</p>{" "}
              <p className="text-lg font-medium">
                {" "}
                {tierLabels[subscriptionTier] || subscriptionTier}
              </p>{" "}
            </div>{" "}
            <Button
              data-testid="button-view-plans"
              onClick={() =>
                toast({
                  title: "Plans & Pricing",
                  description: "Contact sales@halogate.io for enterprise plan options and pricing",
                })
              }
            >
              {" "}
              View Available Plans
            </Button>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
