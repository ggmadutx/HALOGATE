import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, FileText, ExternalLink, Bitcoin, Download } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Invoice {
  id: string;
  invoiceNumber: string;
  status: string;
  billingPeriodStart: string;
  billingPeriodEnd: string;
  subtotal: string;
  taxAmount: string;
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
}

export default function Invoices() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await fetch("/api/billing/invoices", {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setInvoices(data.invoices || []);
      }
    } catch (error) {
      console.error("Failed to fetch invoices:", error);
      toast({
        title: "Error",
        description: "Failed to load invoices",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      draft: { variant: "secondary", label: "Draft" },
      open: { variant: "default", label: "Open" },
      paid: { variant: "default", label: "Paid" },
      overdue: { variant: "destructive", label: "Overdue" },
      void: { variant: "secondary", label: "Void" },
    };

    const config = variants[status] || { variant: "secondary", label: status };
    return (
      <Badge variant={config.variant} className={status === "paid" ? "bg-green-600" : ""}>
        {" "}
        {config.label}
      </Badge>
    );
  };

  const formatCurrency = (amount: string, currency: string) => {
    const num = parseFloat(amount);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(num);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        {" "}
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />{" "}
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {" "}
      <div className="flex justify-between items-center">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold">Invoices</h1>{" "}
          <p className="text-gray-600 mt-2"> Manage your subscription invoices</p>{" "}
        </div>{" "}
        <Button onClick={() => navigate("/billing-settings")}> Billing Settings</Button>{" "}
      </div>{" "}
      {invoices.length === 0 ? (
        <Card>
          {" "}
          <CardContent className="py-12 text-center">
            {" "}
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />{" "}
            <h3 className="text-lg font-semibold mb-2">No Invoices Yet</h3>{" "}
            <p className="text-gray-600 mb-4">
              {" "}
              Invoices will appear here once your subscription is active
            </p>{" "}
            <Button onClick={() => navigate("/billing-settings")}> Set Up Billing</Button>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle>All Invoices</CardTitle>{" "}
            <CardDescription>
              {" "}
              {invoices.length} invoice{invoices.length !== 1 ? "s" : ""} total
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Invoice</TableHead> <TableHead>Date</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Amount</TableHead>{" "}
                  <TableHead>Due Date</TableHead>{" "}
                  <TableHead className="text-right">Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    {" "}
                    <TableCell className="font-medium">
                      {" "}
                      {invoice.invoiceNumber}
                      {invoice.reverseChargeApplied && (
                        <Badge variant="outline" className="ml-2 text-xs">
                          {" "}
                          Reverse Charge
                        </Badge>
                      )}
                    </TableCell>{" "}
                    <TableCell>{formatDate(invoice.invoiceDate)}</TableCell>{" "}
                    <TableCell>{getStatusBadge(invoice.status)}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div>
                        {" "}
                        <div className="font-semibold">
                          {" "}
                          {formatCurrency(invoice.total, invoice.currency)}
                        </div>{" "}
                        {invoice.paymentCurrency && (
                          <div className="text-xs text-gray-500">
                            {" "}
                            Paid with {invoice.paymentCurrency}
                          </div>
                        )}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {invoice.status === "paid" && invoice.paidAt
                        ? formatDate(invoice.paidAt)
                        : formatDate(invoice.dueDate)}
                    </TableCell>{" "}
                    <TableCell className="text-right">
                      {" "}
                      <div className="flex justify-end gap-2">
                        {" "}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            window.open(`/api/billing/invoices/${invoice.id}/pdf`, "_blank")
                          }
                        >
                          {" "}
                          <Download className="h-4 w-4" />{" "}
                        </Button>{" "}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/billing/invoices/${invoice.id}`)}
                        >
                          {" "}
                          <FileText className="h-4 w-4 mr-1" /> View
                        </Button>{" "}
                        {invoice.status === "open" && (
                          <Button
                            size="sm"
                            onClick={() => navigate(`/billing/invoices/${invoice.id}`)}
                          >
                            {" "}
                            <Bitcoin className="h-4 w-4 mr-1" /> Pay
                          </Button>
                        )}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>{" "}
          </CardContent>{" "}
        </Card>
      )}
    </div>
  );
}
