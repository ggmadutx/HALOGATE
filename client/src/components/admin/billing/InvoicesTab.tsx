import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, addDays } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertCircle,
  Ban,
  Calendar,
  CalendarIcon,
  CheckCircle,
  Clock,
  CreditCard,
  Download,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest, fetchWithCsrf } from "@/lib/queryClient";
import {
  Invoice,
  BillingAccount,
  invoiceFormSchema,
  InvoiceFormValues,
  QUICK_ADD_ITEMS,
  PAYMENT_TERMS_DAYS,
  formatCurrency,
  formatDate,
  formatStatus,
  getInvoiceStatusBadgeVariant,
} from "./billingTypes";

// ─── RecordPaymentDialog ──────────────────────────────────────────────────────

const recordPaymentFormSchema = z.object({
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  paymentMethod: z.enum(["ach", "wire", "check"]),
  paymentDate: z.date(),
  referenceNumber: z.string().optional(),
});

type RecordPaymentFormValues = z.infer<typeof recordPaymentFormSchema>;

function RecordPaymentDialog({
  open,
  onOpenChange,
  invoice,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice | null;
}) {
  const { toast } = useToast();

  const form = useForm<RecordPaymentFormValues>({
    resolver: zodResolver(recordPaymentFormSchema),
    defaultValues: {
      amount: invoice?.amount || 0,
      paymentMethod: "ach",
      paymentDate: new Date(),
      referenceNumber: "",
    },
  });

  useEffect(() => {
    if (invoice) {
      form.reset({
        amount: invoice.amount,
        paymentMethod: "ach",
        paymentDate: new Date(),
        referenceNumber: "",
      });
    }
  }, [invoice, form]);

  const recordPaymentMutation = useMutation({
    mutationFn: async (data: RecordPaymentFormValues) => {
      const response = await apiRequest(
        "POST",
        `/api/admin/billing/invoices/${invoice?.id}/payments`,
        {
          amount: data.amount.toString(),
          paymentMethod: data.paymentMethod,
          transactionId: data.referenceNumber || undefined,
          processedAt: format(data.paymentDate, "yyyy-MM-dd"),
        },
      );
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/overview"] });
      toast({ title: "Payment Recorded", description: "The payment has been recorded." });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record payment",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = form.handleSubmit((data) => recordPaymentMutation.mutate(data));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-record-payment">
        <DialogHeader>
          <DialogTitle data-testid="text-record-payment-title">Record Payment</DialogTitle>
          <DialogDescription>
            Record a payment for invoice {invoice?.invoiceNumber}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="0.00"
                      {...field}
                      data-testid="input-payment-amount"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Method</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-payment-method">
                        <SelectValue placeholder="Select method" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="ach">ACH</SelectItem>
                      <SelectItem value="wire">Wire Transfer</SelectItem>
                      <SelectItem value="check">Check</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="paymentDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Payment Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className="justify-start text-left font-normal"
                          data-testid="button-payment-date"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? format(field.value, "PPP") : "Pick a date"}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="referenceNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reference / Transaction ID (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., TXN123456"
                      {...field}
                      data-testid="input-payment-reference"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-payment"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={recordPaymentMutation.isPending}
                data-testid="button-submit-payment"
              >
                {recordPaymentMutation.isPending ? "Recording..." : "Record Payment"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// ─── CreateInvoiceDialog ──────────────────────────────────────────────────────

function CreateInvoiceDialog({
  open,
  onOpenChange,
  accounts,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accounts: BillingAccount[];
}) {
  const { toast } = useToast();

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      orgId: "",
      paymentTerms: "net-30",
      issueDate: new Date(),
      dueDate: addDays(new Date(), 30),
      notes: "",
      lineItems: [{ quantity: 1, unitPrice: 0 }],
      tax: 0,
      discount: 0,
    },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "lineItems" });

  const watchLineItems = form.watch("lineItems");
  const watchPaymentTerms = form.watch("paymentTerms");
  const watchIssueDate = form.watch("issueDate");
  const watchTax = form.watch("tax") || 0;
  const watchDiscount = form.watch("discount") || 0;

  useEffect(() => {
    if (watchPaymentTerms && watchIssueDate) {
      const days = PAYMENT_TERMS_DAYS[watchPaymentTerms];
      form.setValue("dueDate", addDays(watchIssueDate, days));
    }
  }, [watchPaymentTerms, watchIssueDate, form]);

  const subtotal = watchLineItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0,
  );
  const total = subtotal + watchTax - watchDiscount;

  const createInvoiceMutation = useMutation({
    mutationFn: async (
      data: InvoiceFormValues & { status: "draft" | "pending"; sendInvoice: boolean },
    ) => {
      const response = await apiRequest("POST", "/api/admin/billing/invoices", {
        ...data,
        issueDate: format(data.issueDate, "yyyy-MM-dd"),
        dueDate: format(data.dueDate, "yyyy-MM-dd"),
        subtotal,
        total,
      });
      return response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/invoices"] });
      toast({
        title: variables.sendInvoice ? "Invoice Created & Sent" : "Invoice Saved as Draft",
        description: variables.sendInvoice
          ? "The invoice created and sent to the organization."
          : "The invoice saved as a draft.",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create invoice",
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    onOpenChange(false);
    form.reset();
  };
  const handleSaveAsDraft = () =>
    form.handleSubmit((data) =>
      createInvoiceMutation.mutate({ ...data, status: "draft", sendInvoice: false }),
    )();
  const handleCreateAndSend = () =>
    form.handleSubmit((data) =>
      createInvoiceMutation.mutate({ ...data, status: "pending", sendInvoice: true }),
    )();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-3xl max-h-[90vh] overflow-hidden"
        data-testid="dialog-create-invoice"
      >
        <DialogHeader>
          <DialogTitle data-testid="text-dialog-title">Create Invoice</DialogTitle>
          <DialogDescription>
            Create a new invoice for an organization. Fill in the details below.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(90vh-180px)] pr-4">
          <Form {...form}>
            <form className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="orgId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Organization</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-organization">
                            <SelectValue placeholder="Select organization" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {accounts.map((a) => (
                            <SelectItem key={a.id} value={a.orgId}>
                              {a.orgName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="paymentTerms"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Terms</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-payment-terms">
                            <SelectValue placeholder="Select terms" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="net-15">Net-15</SelectItem>
                          <SelectItem value="net-30">Net-30</SelectItem>
                          <SelectItem value="net-60">Net-60</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="issueDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Issue Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className="justify-start text-left font-normal"
                              data-testid="button-issue-date"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? format(field.value, "PPP") : "Pick a date"}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dueDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Due Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className="justify-start text-left font-normal"
                              data-testid="button-due-date"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? format(field.value, "PPP") : "Pick a date"}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Separator />
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-medium">Line Items</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({ quantity: 1, unitPrice: 0 })}
                    data-testid="button-add-line-item"
                  >
                    <Plus className="h-4 w-4 mr-2" /> Add Line Item
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="text-sm text-muted-foreground">Quick add:</span>
                  {QUICK_ADD_ITEMS.map((item) => (
                    <Button
                      key={item.name}
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        append({
                          description: item.description,
                          quantity: 1,
                          unitPrice: item.unitPrice,
                        })
                      }
                      data-testid={`button-quick-add-${item.name.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {item.name}
                    </Button>
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="grid grid-cols-12 gap-2 text-sm font-medium text-muted-foreground">
                    <div className="col-span-5">Description</div>
                    <div className="col-span-2">Quantity</div>
                    <div className="col-span-2">Unit Price</div>
                    <div className="col-span-2">Amount</div>
                    <div className="col-span-1"></div>
                  </div>
                  {fields.map((field, index) => {
                    const qty = Number(watchLineItems[index]?.quantity) || 0;
                    const price = Number(watchLineItems[index]?.unitPrice) || 0;
                    return (
                      <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
                        <div className="col-span-5">
                          <FormField
                            control={form.control}
                            name={`lineItems.${index}.description`}
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <Input
                                    placeholder="Description"
                                    {...field}
                                    data-testid={`input-line-item-description-${index}`}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="col-span-2">
                          <FormField
                            control={form.control}
                            name={`lineItems.${index}.quantity`}
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    placeholder="1"
                                    {...field}
                                    data-testid={`input-line-item-quantity-${index}`}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="col-span-2">
                          <FormField
                            control={form.control}
                            name={`lineItems.${index}.unitPrice`}
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="0.00"
                                    {...field}
                                    data-testid={`input-line-item-unit-price-${index}`}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="col-span-2 flex items-center h-9">
                          <span
                            className="text-sm font-medium"
                            data-testid={`text-line-item-amount-${index}`}
                          >
                            {formatCurrency(qty * price)}
                          </span>
                        </div>
                        <div className="col-span-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(index)}
                            disabled={fields.length === 1}
                            data-testid={`button-remove-line-item-${index}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Summary</h3>
                <div className="grid grid-cols-2 gap-4 max-w-md ml-auto">
                  <div className="text-right text-sm text-muted-foreground">Subtotal:</div>
                  <div className="text-right font-medium" data-testid="text-summary-subtotal">
                    {formatCurrency(subtotal)}
                  </div>
                  <FormField
                    control={form.control}
                    name="tax"
                    render={({ field }) => (
                      <FormItem className="contents">
                        <FormLabel className="text-right text-sm">Tax Amount:</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            className="text-right"
                            {...field}
                            data-testid="input-tax"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="discount"
                    render={({ field }) => (
                      <FormItem className="contents">
                        <FormLabel className="text-right text-sm">Discount:</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            className="text-right"
                            {...field}
                            data-testid="input-discount"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <div className="text-right text-sm font-semibold border-t pt-2">Total:</div>
                  <div
                    className="text-right font-bold text-lg border-t pt-2"
                    data-testid="text-total"
                  >
                    {formatCurrency(total)}
                  </div>
                </div>
              </div>
              <Separator />
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes / Memo (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Add any additional notes or memo for this invoice..."
                        className="resize-none"
                        rows={3}
                        {...field}
                        data-testid="textarea-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </ScrollArea>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={handleClose} data-testid="button-cancel">
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={handleSaveAsDraft}
            disabled={createInvoiceMutation.isPending}
            data-testid="button-save-draft"
          >
            <Save className="h-4 w-4 mr-2" /> Save as Draft
          </Button>
          <Button
            type="button"
            onClick={handleCreateAndSend}
            disabled={createInvoiceMutation.isPending}
            data-testid="button-create-send"
          >
            <Send className="h-4 w-4 mr-2" /> Create & Send
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── InvoicesTab ──────────────────────────────────────────────────────────────

export function InvoicesTab() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isRecordPaymentDialogOpen, setIsRecordPaymentDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<Set<string>>(new Set());

  const {
    data: invoicesResponse,
    isLoading,
    isError,
    refetch,
  } = useQuery<any>({
    queryKey: ["/api/admin/billing/invoices"],
  });
  const data: Invoice[] = Array.isArray(invoicesResponse)
    ? invoicesResponse
    : (invoicesResponse?.data ?? invoicesResponse?.invoices ?? []);

  const { data: accountsDataRaw } = useQuery<any>({ queryKey: ["/api/admin/billing/accounts"] });
  const accountsData: BillingAccount[] = Array.isArray(accountsDataRaw)
    ? accountsDataRaw
    : (accountsDataRaw?.data ?? []);

  const batchSendMutation = useMutation({
    mutationFn: async (invoiceIds: string[]) => {
      const response = await apiRequest("POST", "/api/admin/billing/invoices/batch/send", {
        invoiceIds,
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/overview"] });
      const { results } = data;
      if (results.failed.length > 0) {
        toast({
          title: "Partial Success",
          description: `Sent ${results.success.length} invoice(s). ${results.failed.length} failed`,
        });
      } else {
        toast({ title: "Invoices Sent", description: `Sent ${results.success.length} invoice(s)` });
      }
      setSelectedInvoiceIds(new Set());
    },
    onError: (error: Error) =>
      toast({
        title: "Error",
        description: error.message || "Failed to send invoices",
        variant: "destructive",
      }),
  });

  const batchMarkPaidMutation = useMutation({
    mutationFn: async (invoiceIds: string[]) => {
      const response = await apiRequest("POST", "/api/admin/billing/invoices/batch/mark-paid", {
        invoiceIds,
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/overview"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/payments"] });
      const { results } = data;
      if (results.failed.length > 0) {
        toast({
          title: "Partial Success",
          description: `Marked ${results.success.length} invoice(s) as paid. ${results.failed.length} failed`,
        });
      } else {
        toast({
          title: "Invoices Marked Paid",
          description: `Marked ${results.success.length} invoice(s) as paid`,
        });
      }
      setSelectedInvoiceIds(new Set());
    },
    onError: (error: Error) =>
      toast({
        title: "Error",
        description: error.message || "Failed to mark invoices as paid",
        variant: "destructive",
      }),
  });

  const handleBatchExport = async () => {
    try {
      const response = await fetchWithCsrf("/api/admin/billing/invoices/batch/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ invoiceIds: Array.from(selectedInvoiceIds) }),
      });
      if (!response.ok) throw new Error("Failed to export invoices");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoices-export-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: "Export Complete",
        description: `Exported ${selectedInvoiceIds.size} invoice(s) to CSV`,
      });
    } catch {
      toast({ title: "Error", description: "Failed to export invoices", variant: "destructive" });
    }
  };

  const toggleSelectInvoice = (invoiceId: string) => {
    setSelectedInvoiceIds((prev) => {
      const next = new Set(prev);
      next.has(invoiceId) ? next.delete(invoiceId) : next.add(invoiceId);
      return next;
    });
  };

  const filteredInvoices = useMemo(() => {
    if (!data) return [];
    return data.filter((invoice) => {
      const matchesSearch =
        searchQuery === "" ||
        invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        invoice.orgName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;
      const invoiceDate = new Date(invoice.createdAt);
      const matchesDateFrom = !dateFrom || invoiceDate >= dateFrom;
      const matchesDateTo = !dateTo || invoiceDate <= dateTo;
      return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
    });
  }, [data, searchQuery, statusFilter, dateFrom, dateTo]);

  const hasActiveFilters =
    searchQuery !== "" || statusFilter !== "all" || dateFrom !== undefined || dateTo !== undefined;
  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setDateFrom(undefined);
    setDateTo(undefined);
  };

  const canSendSelected = useMemo(() => {
    if (selectedInvoiceIds.size === 0 || !data) return false;
    return Array.from(selectedInvoiceIds).some((id) => {
      const inv = data.find((i) => i.id === id);
      return inv && (inv.status === "draft" || inv.status === "pending");
    });
  }, [selectedInvoiceIds, data]);

  const sendInvoiceMutation = useMutation({
    mutationFn: async (invoiceId: string) => {
      const response = await apiRequest("POST", `/api/admin/billing/invoices/${invoiceId}/send`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/overview"] });
      toast({ title: "Invoice Sent", description: "The invoice has been sent successfully." });
    },
    onError: (error: Error) =>
      toast({
        title: "Error",
        description: error.message || "Failed to send invoice",
        variant: "destructive",
      }),
  });

  const voidInvoiceMutation = useMutation({
    mutationFn: async (invoiceId: string) => {
      const response = await apiRequest("PATCH", `/api/admin/billing/invoices/${invoiceId}/void`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/overview"] });
      toast({ title: "Invoice Voided", description: "The invoice has been marked as void." });
    },
    onError: (error: Error) =>
      toast({
        title: "Error",
        description: error.message || "Failed to void invoice",
        variant: "destructive",
      }),
  });

  const handleDownloadPdf = async (invoiceId: string, invoiceNumber: string) => {
    try {
      const response = await fetch(`/api/admin/billing/invoices/${invoiceId}/pdf`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to download PDF");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${invoiceNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: "Download Started",
        description: `Invoice ${invoiceNumber} PDF is downloading`,
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to download invoice PDF",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent
          className="flex flex-col items-center justify-center py-12 text-muted-foreground"
          data-testid="invoices-tab-error"
        >
          <AlertCircle className="h-8 w-8 text-amber-500 mb-3" />
          <p className="text-sm font-medium">Failed to load invoices</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search invoice # or org..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-56"
              data-testid="input-invoices-search"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40" data-testid="select-invoice-status-filter">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
              <SelectItem value="partially_paid">Partially Paid</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="justify-start text-left font-normal"
                data-testid="button-invoices-date-from"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateFrom ? format(dateFrom, "MMM d, yyyy") : "From Date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={dateFrom}
                onSelect={setDateFrom}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="justify-start text-left font-normal"
                data-testid="button-invoices-date-to"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateTo ? format(dateTo, "MMM d, yyyy") : "To Date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={dateTo}
                onSelect={setDateTo}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              data-testid="button-clear-invoices-filters"
            >
              <X className="h-4 w-4 mr-1" /> Clear Filters
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-invoice">
            <Plus className="h-4 w-4 mr-2" /> Create Invoice
          </Button>
          <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-invoices">
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </Button>
        </div>
      </div>

      <CreateInvoiceDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        accounts={accountsData || []}
      />
      <RecordPaymentDialog
        open={isRecordPaymentDialogOpen}
        onOpenChange={setIsRecordPaymentDialogOpen}
        invoice={selectedInvoice}
      />

      <Card data-testid="card-invoices">
        <CardHeader>
          <CardTitle>Invoices</CardTitle>
          <CardDescription>
            {filteredInvoices.length} of {data?.length || 0} invoice(s) shown
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredInvoices.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">
                    <Checkbox
                      checked={
                        filteredInvoices.length > 0 &&
                        selectedInvoiceIds.size === filteredInvoices.length
                      }
                      onCheckedChange={() => {
                        if (selectedInvoiceIds.size === filteredInvoices.length) {
                          setSelectedInvoiceIds(new Set());
                        } else {
                          setSelectedInvoiceIds(new Set(filteredInvoices.map((inv) => inv.id)));
                        }
                      }}
                      aria-label="Select all invoices"
                      data-testid="checkbox-select-all-invoices"
                    />
                  </TableHead>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Organization</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-[60px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow
                    key={invoice.id}
                    data-testid={`row-invoice-${invoice.id}`}
                    className={selectedInvoiceIds.has(invoice.id) ? "bg-muted/50" : ""}
                  >
                    <TableCell>
                      <Checkbox
                        checked={selectedInvoiceIds.has(invoice.id)}
                        onCheckedChange={() => toggleSelectInvoice(invoice.id)}
                        aria-label={`Select invoice ${invoice.invoiceNumber}`}
                        data-testid={`checkbox-invoice-${invoice.id}`}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                    <TableCell>{invoice.orgName}</TableCell>
                    <TableCell>{formatCurrency(invoice.amount)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {formatDate(invoice.dueDate)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getInvoiceStatusBadgeVariant(invoice.status)}>
                        {invoice.status === "paid" && <CheckCircle className="h-3 w-3 mr-1" />}
                        {invoice.status === "pending" && <Clock className="h-3 w-3 mr-1" />}
                        {invoice.status === "overdue" && <AlertCircle className="h-3 w-3 mr-1" />}
                        {formatStatus(invoice.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(invoice.createdAt)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            data-testid={`button-invoice-actions-${invoice.id}`}
                            aria-label="More actions"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          data-testid={`dropdown-invoice-actions-${invoice.id}`}
                        >
                          {(invoice.status === "draft" || invoice.status === "pending") && (
                            <DropdownMenuItem
                              onClick={() => sendInvoiceMutation.mutate(invoice.id)}
                              disabled={sendInvoiceMutation.isPending}
                              data-testid={`action-send-invoice-${invoice.id}`}
                            >
                              <Send className="h-4 w-4 mr-2" /> Send Invoice
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={() => handleDownloadPdf(invoice.id, invoice.invoiceNumber)}
                            data-testid={`action-download-pdf-${invoice.id}`}
                          >
                            <Download className="h-4 w-4 mr-2" /> Download PDF
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedInvoice(invoice);
                              setIsRecordPaymentDialogOpen(true);
                            }}
                            data-testid={`action-record-payment-${invoice.id}`}
                          >
                            <CreditCard className="h-4 w-4 mr-2" /> Record Payment
                          </DropdownMenuItem>
                          {invoice.status !== "paid" && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => voidInvoiceMutation.mutate(invoice.id)}
                                disabled={voidInvoiceMutation.isPending}
                                className="text-destructive"
                                data-testid={`action-void-invoice-${invoice.id}`}
                              >
                                <Ban className="h-4 w-4 mr-2" /> Mark as Void
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              {hasActiveFilters ? "No invoices match your filters" : "No invoices found"}
            </p>
          )}
        </CardContent>
      </Card>

      {selectedInvoiceIds.size > 0 && (
        <div
          className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-card border rounded-lg shadow-lg p-4 flex items-center gap-4 z-50"
          data-testid="batch-action-bar"
        >
          <span className="text-sm font-medium" data-testid="text-selected-count">
            {selectedInvoiceIds.size} invoice{selectedInvoiceIds.size !== 1 ? "s" : ""} selected
          </span>
          <Separator orientation="vertical" className="h-6" />
          <div className="flex items-center gap-2">
            {canSendSelected && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => batchSendMutation.mutate(Array.from(selectedInvoiceIds))}
                disabled={batchSendMutation.isPending}
                data-testid="button-batch-send"
              >
                <Send className="h-4 w-4 mr-2" /> Send Selected
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={handleBatchExport}
              data-testid="button-batch-export"
            >
              <Download className="h-4 w-4 mr-2" /> Export Selected
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => batchMarkPaidMutation.mutate(Array.from(selectedInvoiceIds))}
              disabled={batchMarkPaidMutation.isPending}
              data-testid="button-batch-mark-paid"
            >
              <CheckCircle className="h-4 w-4 mr-2" /> Mark Paid
            </Button>
          </div>
          <Separator orientation="vertical" className="h-6" />
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setSelectedInvoiceIds(new Set())}
            data-testid="button-clear-selection"
          >
            <X className="h-4 w-4 mr-2" /> Clear Selection
          </Button>
        </div>
      )}
    </div>
  );
}
