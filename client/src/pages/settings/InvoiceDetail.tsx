import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, CreditCard, Download, Check, Clock } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { fetchWithCsrf } from "@/lib/queryClient";

interface Invoice {
  id: string;
  invoiceNumber: string;
  status: string;
  billingPeriodStart: string;
  billingPeriodEnd: string;
  subtotal: string;
  taxAmount: string;
  discountAmount: string;
  total: string;
  amountPaid: string;
  amountDue: string;
  currency: string;
  invoiceDate: string;
  dueDate: string;
  paidAt?: string;
  paymentMethod?: string;
  paymentCurrency?: string;
  taxExempt: boolean;
  reverseChargeApplied: boolean;
  taxNote?: string;
  lineItems: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
    type: string;
  }>;
  customerNotes?: string;
}

interface PaymentTransaction {
  id: string;
  status: string;
  paymentCurrency: string;
  amountPaid?: string;
  paidAt?: string;
}

export default function InvoiceDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      const response = await fetch(`/api/billing/invoices/${id}`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setInvoice(data.invoice);
        setPayments(data.payments || []);
      } else {
        toast({
          title: "Error",
          description: "Invoice not found",
          variant: "destructive",
        });
        navigate("/invoices");
      }
    } catch (error) {
      console.error("Failed to fetch invoice:", error);
      toast({
        title: "Error",
        description: "Failed to load invoice",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async () => {
    setPaying(true);
    try {
      const response = await fetchWithCsrf(`/api/billing/invoices/${id}/pay`, {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json();
      if (data.success && data.checkoutUrl) {
        window.open(data.checkoutUrl, "_blank");
        setTimeout(fetchInvoice, 2000);
      } else {
        toast({
          title: "Payment",
          description:
            data.message || "Payment processing will be available once Stripe is configured.",
        });
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast({
        title: "Error",
        description: "Failed to generate payment link",
        variant: "destructive",
      });
    } finally {
      setPaying(false);
    }
  };

  const formatCurrency = (amount: string | number, currency: string = "USD") => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(num);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { color: string; icon: any; label: string }> = {
      draft: { color: "bg-gray-500", icon: Clock, label: "Draft" },
      open: { color: "bg-blue-500", icon: Clock, label: "Open" },
      paid: { color: "bg-green-600", icon: Check, label: "Paid" },
      overdue: { color: "bg-red-600", icon: Clock, label: "Overdue" },
    };

    const statusConfig = config[status] || config.draft;
    const Icon = statusConfig.icon;

    return (
      <Badge className={`${statusConfig.color} text-white`}>
        {" "}
        <Icon className="h-3 w-3 mr-1" /> {statusConfig.label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        {" "}
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />{" "}
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="container mx-auto py-6">
        {" "}
        <Alert variant="destructive">
          {" "}
          <AlertDescription>Invoice not found</AlertDescription>{" "}
        </Alert>{" "}
      </div>
    );
  }

  const latestPayment = payments.length > 0 ? payments[0] : null;

  return (
    <div className="container mx-auto py-6 space-y-6 max-w-4xl">
      {" "}
      <div className="flex items-center gap-4">
        {" "}
        <Button variant="ghost" size="sm" onClick={() => navigate("/invoices")}>
          {" "}
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Invoices
        </Button>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex justify-between items-start">
            {" "}
            <div>
              {" "}
              <CardTitle className="text-2xl">{invoice.invoiceNumber}</CardTitle>{" "}
              <CardDescription className="mt-2">
                {" "}
                Billing period: {formatDate(invoice.billingPeriodStart)} -{" "}
                {formatDate(invoice.billingPeriodEnd)}
              </CardDescription>{" "}
            </div>{" "}
            {getStatusBadge(invoice.status)}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-6">
          {" "}
          {/* Payment Status */}
          {invoice.status === "paid" && invoice.paidAt && (
            <Alert className="bg-green-50 border-green-200">
              {" "}
              <Check className="h-4 w-4 text-green-600" />{" "}
              <AlertDescription className="text-green-800">
                {" "}
                Paid on {formatDate(invoice.paidAt)}
                {invoice.paymentCurrency && ` via ${invoice.paymentCurrency}`}
              </AlertDescription>{" "}
            </Alert>
          )}
          {invoice.status === "open" && (
            <Alert>
              {" "}
              <CreditCard className="h-4 w-4" />{" "}
              <AlertDescription>
                {" "}
                This invoice is ready for payment.
                <div className="mt-3">
                  {" "}
                  <Button onClick={handlePay} disabled={paying} size="sm">
                    {" "}
                    {paying ? (
                      <>
                        {" "}
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Processing...
                      </>
                    ) : (
                      <>
                        {" "}
                        <CreditCard className="h-4 w-4 mr-2" /> Pay Invoice
                      </>
                    )}
                  </Button>{" "}
                </div>{" "}
              </AlertDescription>{" "}
            </Alert>
          )}
          {/* Active Payment Transaction */}
          {latestPayment && latestPayment.status !== "succeeded" && (
            <Alert>
              {" "}
              <Clock className="h-4 w-4" />{" "}
              <AlertDescription>
                {" "}
                <div className="flex justify-between items-center">
                  {" "}
                  <div>
                    {" "}
                    <strong>Payment in progress</strong>{" "}
                    <div className="text-sm mt-1"> Status: {latestPayment.status}</div>{" "}
                  </div>{" "}
                </div>{" "}
              </AlertDescription>{" "}
            </Alert>
          )}
          {/* Line Items */}
          <div>
            {" "}
            <h3 className="font-semibold mb-4">Items</h3>{" "}
            <div className="space-y-2">
              {" "}
              {invoice.lineItems.map((item, index) => (
                <div key={index} className="flex justify-between py-2">
                  {" "}
                  <div>
                    {" "}
                    <div className="font-medium">{item.description}</div>{" "}
                    <div className="text-sm text-gray-500">
                      {" "}
                      {item.quantity} × {formatCurrency(item.unitPrice, invoice.currency)}
                    </div>{" "}
                  </div>{" "}
                  <div className="font-medium">
                    {" "}
                    {formatCurrency(item.amount, invoice.currency)}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </div>{" "}
          <Separator /> {/* Totals */}
          <div className="space-y-2">
            {" "}
            <div className="flex justify-between">
              {" "}
              <span>Subtotal</span>{" "}
              <span>{formatCurrency(invoice.subtotal, invoice.currency)}</span>{" "}
            </div>{" "}
            {parseFloat(invoice.discountAmount) > 0 && (
              <div className="flex justify-between text-green-600">
                {" "}
                <span>Discount</span>{" "}
                <span>-{formatCurrency(invoice.discountAmount, invoice.currency)}</span>{" "}
              </div>
            )}
            {parseFloat(invoice.taxAmount) > 0 && (
              <div className="flex justify-between">
                {" "}
                <span>Tax</span>{" "}
                <span>{formatCurrency(invoice.taxAmount, invoice.currency)}</span>{" "}
              </div>
            )}
            {invoice.reverseChargeApplied && (
              <div className="flex justify-between text-sm text-gray-600">
                {" "}
                <span>VAT (Reverse Charge)</span>{" "}
                <span>{formatCurrency(0, invoice.currency)}</span>{" "}
              </div>
            )}
            <Separator />{" "}
            <div className="flex justify-between text-lg font-bold">
              {" "}
              <span>Total</span> <span>{formatCurrency(invoice.total, invoice.currency)}</span>{" "}
            </div>{" "}
            {parseFloat(invoice.amountPaid) > 0 && (
              <div className="flex justify-between text-green-600">
                {" "}
                <span>Amount Paid</span>{" "}
                <span>{formatCurrency(invoice.amountPaid, invoice.currency)}</span>{" "}
              </div>
            )}
            {parseFloat(invoice.amountDue) > 0 && (
              <div className="flex justify-between text-lg font-semibold">
                {" "}
                <span>Amount Due</span>{" "}
                <span>{formatCurrency(invoice.amountDue, invoice.currency)}</span>{" "}
              </div>
            )}
          </div>{" "}
          {/* Tax Notes */}
          {(invoice.reverseChargeApplied || invoice.taxNote) && (
            <>
              {" "}
              <Separator />{" "}
              <Alert>
                {" "}
                <AlertDescription className="text-sm">
                  {" "}
                  {invoice.reverseChargeApplied && (
                    <div className="mb-2">
                      {" "}
                      <strong>VAT Reverse Charge Applies</strong> - Article 44 of EU VAT Directive
                      2006/112/EC. You are responsible for accounting for VAT in your jurisdiction.
                    </div>
                  )}
                  {invoice.taxNote && <div>{invoice.taxNote}</div>}
                </AlertDescription>{" "}
              </Alert>{" "}
            </>
          )}
          {/* Customer Notes */}
          {invoice.customerNotes && (
            <>
              {" "}
              <Separator />{" "}
              <div>
                {" "}
                <h3 className="font-semibold mb-2">Notes</h3>{" "}
                <p className="text-sm text-gray-600">{invoice.customerNotes}</p>{" "}
              </div>{" "}
            </>
          )}
          {/* Payment History */}
          {payments.length > 0 && (
            <>
              {" "}
              <Separator />{" "}
              <div>
                {" "}
                <h3 className="font-semibold mb-4">Payment History</h3>{" "}
                <div className="space-y-3">
                  {" "}
                  {payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded"
                    >
                      {" "}
                      <div>
                        {" "}
                        <div className="font-medium">{payment.paymentCurrency}</div>{" "}
                        <div className="text-sm text-muted-foreground">
                          {" "}
                          Status: {payment.status}
                          {payment.paidAt && (
                            <span className="ml-2">
                              {" "}
                              • Paid: {new Date(payment.paidAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>{" "}
              </div>{" "}
            </>
          )}
        </CardContent>{" "}
      </Card>{" "}
      {/* Actions */}
      <div className="flex justify-between">
        {" "}
        <Button variant="outline" onClick={() => navigate("/invoices")}>
          {" "}
          Back to Invoices
        </Button>{" "}
        <div className="flex gap-2">
          {" "}
          <Button
            variant="outline"
            onClick={() => window.open(`/api/billing/invoices/${id}/pdf`, "_blank")}
          >
            {" "}
            <Download className="h-4 w-4 mr-2" /> Download PDF
          </Button>{" "}
          {invoice.status === "open" && (
            <Button onClick={handlePay} disabled={paying}>
              {" "}
              {paying ? (
                <>
                  {" "}
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Processing...
                </>
              ) : (
                <>
                  {" "}
                  <CreditCard className="h-4 w-4 mr-2" /> Pay Invoice
                </>
              )}
            </Button>
          )}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
