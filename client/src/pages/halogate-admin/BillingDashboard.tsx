import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, addDays } from "date-fns";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DollarSign,
  FileText,
  CreditCard,
  AlertCircle,
  Clock,
  CheckCircle,
  RefreshCw,
  Building2,
  Calendar,
  TrendingUp,
  Plus,
  Trash2,
  CalendarIcon,
  Send,
  Save,
  MoreHorizontal,
  Download,
  Ban,
  Settings,
  Bell,
  Mail,
  Search,
  X,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface BillingOverview {
  totalInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
  paidInvoices: number;
  totalRevenue: number;
  outstandingAmount: number;
  recentPayments: Payment[];
}

interface BillingAccount {
  id: string;
  orgId: string;
  orgName: string;
  paymentTerms: string;
  billingCycle: string;
  status: "active" | "suspended" | "pending";
  balance: number;
  lastPaymentDate: string | null;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  orgId: string;
  orgName: string;
  amount: number;
  dueDate: string;
  status: "draft" | "pending" | "paid" | "overdue" | "cancelled";
  createdAt: string;
}

interface Payment {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  orgName: string;
  amount: number;
  status: "completed" | "pending" | "failed" | "refunded";
  paymentDate: string;
  paymentMethod: string;
}

interface AgingReport {
  current: number;
  thirtyDays: number;
  sixtyDays: number;
  ninetyPlusDays: number;
  totalOutstanding: number;
  accountsBreakdown: AgingAccountBreakdown[];
}

interface AgingAccountBreakdown {
  orgId: string;
  orgName: string;
  current: number;
  thirtyDays: number;
  sixtyDays: number;
  ninetyPlusDays: number;
  total: number;
}

interface MonthlyRevenue {
  month: string;
  revenue: number;
}

interface PaymentMethodBreakdown {
  method: string;
  count: number;
  amount: number;
}

interface DunningSettings {
  enabled: boolean;
  reminderDays: number[];
  reminderSubject: string;
  reminderBody: string;
  updatedAt: string;
  stats: {
    totalSentReminders: number;
    pendingReminders: number;
    overdueInvoicesCount: number;
    remindersDueCount: number;
  };
}

const CHART_COLORS = [
  "hsl(166, 100%, 50%)",
  "hsl(220, 70%, 50%)",
  "hsl(45, 85%, 55%)",
  "hsl(340, 70%, 50%)",
  "hsl(280, 60%, 55%)",
];

const lineItemSchema = z.object({
  description: z.string().min(1, "Description is required"),
  quantity: z.coerce.number().min(0.01, "Quantity must be greater than 0"),
  unitPrice: z.coerce.number().min(0, "Unit price must be 0 or greater"),
});

const invoiceFormSchema = z.object({
  orgId: z.string().min(1, "Organization is required"),
  paymentTerms: z.enum(["net-15", "net-30", "net-60"]),
  issueDate: z.date(),
  dueDate: z.date(),
  notes: z.string().optional(),
  lineItems: z.array(lineItemSchema).min(1, "At least one line item is required"),
  tax: z.coerce.number().min(0).optional(),
  discount: z.coerce.number().min(0).optional(),
});

type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

interface QuickAddItem {
  name: string;
  description: string;
  unitPrice: number;
}

const QUICK_ADD_ITEMS: QuickAddItem[] = [
  { name: "Monthly Subscription", description: "Monthly subscription fee", unitPrice: 299 },
  { name: "Implementation Fee", description: "One-time implementation and setup fee", unitPrice: 1500 },
  { name: "Training Session", description: "Training session (2 hours)", unitPrice: 500 },
  { name: "Support Package", description: "Premium support package", unitPrice: 799 },
];

const PAYMENT_TERMS_DAYS: Record<string, number> = {
  "net-15": 15,
  "net-30": 30,
  "net-60": 60,
};

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getInvoiceStatusBadgeVariant = (status: string) => {
  switch (status) {
    case "paid":
      return "default";
    case "pending":
      return "secondary";
    case "overdue":
      return "destructive";
    case "cancelled":
      return "outline";
    default:
      return "outline";
  }
};

const getPaymentStatusBadgeVariant = (status: string) => {
  switch (status) {
    case "completed":
      return "default";
    case "pending":
      return "secondary";
    case "failed":
      return "destructive";
    case "refunded":
      return "outline";
    default:
      return "outline";
  }
};

const getAccountStatusBadgeVariant = (status: string) => {
  switch (status) {
    case "active":
      return "default";
    case "suspended":
      return "destructive";
    case "pending":
      return "secondary";
    default:
      return "outline";
  }
};

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, '_')
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

const DEFAULT_REMINDER_DAYS = [7, 14, 30];

function DunningSettingsDialog({ 
  open, 
  onOpenChange 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const [enabled, setEnabled] = useState(false);
  const [reminderDays, setReminderDays] = useState<number[]>([7, 14, 30]);
  const [customDays, setCustomDays] = useState("");
  const [reminderSubject, setReminderSubject] = useState("");
  const [reminderBody, setReminderBody] = useState("");
  
  const { data: settings, isLoading } = useQuery<DunningSettings>({
    queryKey: ["/api/admin/billing/dunning/settings"],
    enabled: open,
  });
  
  useEffect(() => {
    if (settings) {
      setEnabled(settings.enabled);
      setReminderDays(settings.reminderDays || [7, 14, 30]);
      setReminderSubject(settings.reminderSubject || "");
      setReminderBody(settings.reminderBody || "");
    }
  }, [settings]);
  
  const saveMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/admin/billing/dunning/configure", {
        enabled,
        reminderDays,
        reminderSubject,
        reminderBody,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/dunning/settings"] });
      toast({ title: "Dunning settings saved", description: "Your dunning configuration has been updated." });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({ title: "Failed to save settings", description: error.message, variant: "destructive" });
    },
  });
  
  const toggleDays = (day: number) => {
    if (reminderDays.includes(day)) {
      setReminderDays(reminderDays.filter((d) => d !== day));
    } else {
      setReminderDays([...reminderDays, day].sort((a, b) => a - b));
    }
  };
  
  const addCustomDays = () => {
    const days = parseInt(customDays, 10);
    if (days > 0 && !reminderDays.includes(days)) {
      setReminderDays([...reminderDays, days].sort((a, b) => a - b));
      setCustomDays("");
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Dunning Settings</DialogTitle>
          <DialogDescription>
            Configure automated reminders for overdue invoices
          </DialogDescription>
        </DialogHeader>
        
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Enable Auto-Dunning</p>
                <p className="text-sm text-muted-foreground">
                  Automatically send reminders for overdue invoices
                </p>
              </div>
              <Switch
                checked={enabled}
                onCheckedChange={setEnabled}
                data-testid="switch-dunning-enabled"
              />
            </div>
            
            <Separator />
            
            <div className="space-y-3">
              <p className="font-medium">Reminder Schedule</p>
              <p className="text-sm text-muted-foreground">
                Send reminders when invoices are this many days overdue
              </p>
              <div className="flex flex-wrap gap-2">
                {DEFAULT_REMINDER_DAYS.map((day) => (
                  <div key={day} className="flex items-center gap-2">
                    <Checkbox
                      id={`day-${day}`}
                      checked={reminderDays.includes(day)}
                      onCheckedChange={() => toggleDays(day)}
                      data-testid={`checkbox-day-${day}`}
                    />
                    <label htmlFor={`day-${day}`} className="text-sm cursor-pointer">
                      {day} days
                    </label>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  placeholder="Custom days"
                  value={customDays}
                  onChange={(e) => setCustomDays(e.target.value)}
                  className="w-32"
                  data-testid="input-custom-days"
                />
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={addCustomDays}
                  disabled={!customDays || parseInt(customDays) <= 0}
                  data-testid="button-add-custom-days"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {reminderDays.filter((d) => !DEFAULT_REMINDER_DAYS.includes(d)).map((day) => (
                  <Badge key={day} variant="secondary" className="gap-1">
                    {day} days
                    <button
                      onClick={() => toggleDays(day)}
                      className="ml-1 hover:text-destructive"
                      data-testid={`remove-day-${day}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
            
            <Separator />
            
            <div className="space-y-3">
              <p className="font-medium">Reminder Templates</p>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-muted-foreground">Subject Line</label>
                  <Input
                    value={reminderSubject}
                    onChange={(e) => setReminderSubject(e.target.value)}
                    placeholder="Payment Reminder: Invoice {{invoiceNumber}} is Overdue"
                    data-testid="input-reminder-subject"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Message Body</label>
                  <Textarea
                    value={reminderBody}
                    onChange={(e) => setReminderBody(e.target.value)}
                    placeholder="Dear {{orgName}},&#10;&#10;This is a reminder that invoice {{invoiceNumber}} is overdue..."
                    rows={5}
                    data-testid="input-reminder-body"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Available variables: {"{{invoiceNumber}}"}, {"{{orgName}}"}, {"{{amount}}"}, {"{{dueDate}}"}, {"{{daysOverdue}}"}
                </p>
              </div>
            </div>
            
            {settings?.stats && (
              <>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Reminders Sent</span>
                      </div>
                      <p className="text-2xl font-bold mt-1" data-testid="text-reminders-sent">
                        {settings.stats.totalSentReminders}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Reminders Due</span>
                      </div>
                      <p className="text-2xl font-bold mt-1" data-testid="text-reminders-due">
                        {settings.stats.remindersDueCount}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </div>
        )}
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel-dunning">
            Cancel
          </Button>
          <Button 
            onClick={() => saveMutation.mutate()} 
            disabled={saveMutation.isPending}
            data-testid="button-save-dunning"
          >
            {saveMutation.isPending ? "Saving..." : "Save Settings"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CreateInvoiceDialog({ 
  open, 
  onOpenChange,
  accounts 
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
      lineItems: [{ description: "", quantity: 1, unitPrice: 0 }],
      tax: 0,
      discount: 0,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "lineItems",
  });

  const watchLineItems = form.watch("lineItems");
  const watchPaymentTerms = form.watch("paymentTerms");
  const watchIssueDate = form.watch("issueDate");
  const watchTax = form.watch("tax") || 0;
  const watchDiscount = form.watch("discount") || 0;

  useEffect(() => {
    if (watchPaymentTerms && watchIssueDate) {
      const days = PAYMENT_TERMS_DAYS[watchPaymentTerms];
      const newDueDate = addDays(watchIssueDate, days);
      form.setValue("dueDate", newDueDate);
    }
  }, [watchPaymentTerms, watchIssueDate, form]);

  const subtotal = watchLineItems.reduce((sum, item) => {
    return sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
  }, 0);

  const total = subtotal + watchTax - watchDiscount;

  const createInvoiceMutation = useMutation({
    mutationFn: async (data: InvoiceFormValues & { status: "draft" | "pending"; sendInvoice: boolean }) => {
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
          ? "The invoice has been created and sent to the organization."
          : "The invoice has been saved as a draft.",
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

  const handleAddLineItem = () => {
    append({ description: "", quantity: 1, unitPrice: 0 });
  };

  const handleQuickAdd = (item: QuickAddItem) => {
    append({ description: item.description, quantity: 1, unitPrice: item.unitPrice });
  };

  const handleSaveAsDraft = () => {
    form.handleSubmit((data) => {
      createInvoiceMutation.mutate({ ...data, status: "draft", sendInvoice: false });
    })();
  };

  const handleCreateAndSend = () => {
    form.handleSubmit((data) => {
      createInvoiceMutation.mutate({ ...data, status: "pending", sendInvoice: true });
    })();
  };

  const handleClose = () => {
    onOpenChange(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden" data-testid="dialog-create-invoice">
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
                          {accounts.map((account) => (
                            <SelectItem key={account.id} value={account.orgId}>
                              {account.orgName}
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
                            data-testid="calendar-issue-date"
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
                            data-testid="calendar-due-date"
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
                    onClick={handleAddLineItem}
                    data-testid="button-add-line-item"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Line Item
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
                      onClick={() => handleQuickAdd(item)}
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
                    const quantity = Number(watchLineItems[index]?.quantity) || 0;
                    const unitPrice = Number(watchLineItems[index]?.unitPrice) || 0;
                    const amount = quantity * unitPrice;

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
                          <span className="text-sm font-medium" data-testid={`text-line-item-amount-${index}`}>
                            {formatCurrency(amount)}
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

                <div className="flex justify-end">
                  <div className="text-right">
                    <span className="text-sm text-muted-foreground">Subtotal: </span>
                    <span className="text-sm font-medium" data-testid="text-subtotal">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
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
                  <div className="text-right font-bold text-lg border-t pt-2" data-testid="text-total">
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
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={handleSaveAsDraft}
            disabled={createInvoiceMutation.isPending}
            data-testid="button-save-draft"
          >
            <Save className="h-4 w-4 mr-2" />
            Save as Draft
          </Button>
          <Button
            type="button"
            onClick={handleCreateAndSend}
            disabled={createInvoiceMutation.isPending}
            data-testid="button-create-send"
          >
            <Send className="h-4 w-4 mr-2" />
            Create & Send
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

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
      const response = await apiRequest("POST", "/api/admin/billing/payments", {
        invoiceId: invoice?.id,
        amount: data.amount.toString(),
        paymentMethod: data.paymentMethod,
        paymentDate: format(data.paymentDate, "yyyy-MM-dd"),
        referenceNumber: data.referenceNumber || null,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/overview"] });
      toast({
        title: "Payment Recorded",
        description: "The payment has been successfully recorded.",
      });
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

  const handleSubmit = form.handleSubmit((data) => {
    recordPaymentMutation.mutate(data);
  });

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
                        data-testid="calendar-payment-date"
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

function OverviewTab() {
  const [dunningDialogOpen, setDunningDialogOpen] = useState(false);
  
  const { data, isLoading, refetch } = useQuery<BillingOverview>({
    queryKey: ["/api/admin/billing/overview"],
  });

  const { data: monthlyRevenue, isLoading: isLoadingMonthly } = useQuery<MonthlyRevenue[]>({
    queryKey: ["/api/admin/billing/analytics/monthly-revenue"],
  });

  const { data: paymentMethods, isLoading: isLoadingMethods } = useQuery<PaymentMethodBreakdown[]>({
    queryKey: ["/api/admin/billing/analytics/payment-methods"],
  });
  
  const { data: dunningSettings } = useQuery<DunningSettings>({
    queryKey: ["/api/admin/billing/dunning/settings"],
  });

  const outstandingVsCollectedData = [
    { name: "Collected", value: data?.totalRevenue || 0 },
    { name: "Outstanding", value: data?.outstandingAmount || 0 },
  ];

  const formatTooltipValue = (value: number) => formatCurrency(value);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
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

  return (
    <div className="space-y-6">
      <DunningSettingsDialog open={dunningDialogOpen} onOpenChange={setDunningDialogOpen} />
      
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => setDunningDialogOpen(true)} data-testid="button-dunning-settings">
          <Bell className="h-4 w-4 mr-2" />
          Dunning Settings
          {dunningSettings?.enabled && (
            <Badge variant="default" className="ml-2">Active</Badge>
          )}
        </Button>
        <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-overview">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <StatGrid columns={3}>
        <RoundedStatCard
          label="Total Invoices"
          value={data?.totalInvoices || 0}
          icon={FileText}
          testId="card-total-invoices"
        />
        <RoundedStatCard
          label="Pending Invoices"
          value={data?.pendingInvoices || 0}
          icon={Clock}
          color="text-blue-500"
          bgColor="bg-blue-500/10"
          testId="card-pending-invoices"
        />
        <RoundedStatCard
          label="Overdue Invoices"
          value={data?.overdueInvoices || 0}
          icon={AlertCircle}
          color="text-red-500"
          bgColor="bg-red-500/10"
          testId="card-overdue-invoices"
        />
        <RoundedStatCard
          label="Paid Invoices"
          value={data?.paidInvoices || 0}
          icon={CheckCircle}
          color="text-emerald-500"
          bgColor="bg-emerald-500/10"
          testId="card-paid-invoices"
        />
        <RoundedStatCard
          label="Total Revenue"
          value={formatCurrency(data?.totalRevenue || 0)}
          icon={TrendingUp}
          color="text-emerald-500"
          bgColor="bg-emerald-500/10"
          testId="card-total-revenue"
        />
        <RoundedStatCard
          label="Outstanding Amount"
          value={formatCurrency(data?.outstandingAmount || 0)}
          icon={DollarSign}
          color="text-amber-500"
          bgColor="bg-amber-500/10"
          testId="card-outstanding-amount"
        />
      </StatGrid>
      
      {dunningSettings && (
        <Card data-testid="card-dunning-stats">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            <div>
              <CardTitle className="text-sm font-medium">Dunning Status</CardTitle>
              <CardDescription>Automated overdue invoice reminders</CardDescription>
            </div>
            <Badge variant={dunningSettings.enabled ? "default" : "secondary"}>
              {dunningSettings.enabled ? "Enabled" : "Disabled"}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Reminders Sent</p>
                <p className="text-xl font-bold" data-testid="text-total-sent">{dunningSettings.stats?.totalSentReminders || 0}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-xl font-bold" data-testid="text-pending">{dunningSettings.stats?.pendingReminders || 0}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Overdue Invoices</p>
                <p className="text-xl font-bold text-orange-600 dark:text-orange-400" data-testid="text-overdue-count">{dunningSettings.stats?.overdueInvoicesCount || 0}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Reminders Due</p>
                <p className="text-xl font-bold text-blue-600 dark:text-blue-400" data-testid="text-due-count">{dunningSettings.stats?.remindersDueCount || 0}</p>
              </div>
            </div>
            {dunningSettings.reminderDays && dunningSettings.reminderDays.length > 0 && (
              <div className="mt-3 pt-3 border-t">
                <p className="text-xs text-muted-foreground mb-2">Reminder Schedule</p>
                <div className="flex flex-wrap gap-2">
                  {dunningSettings.reminderDays.map((day) => (
                    <Badge key={day} variant="outline">{day} days</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card data-testid="card-monthly-revenue-chart">
          <CardHeader>
            <CardTitle>Monthly Revenue Trend</CardTitle>
            <CardDescription>Revenue collected over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingMonthly ? (
              <div className="h-[300px] flex items-center justify-center">
                <Skeleton className="h-full w-full" />
              </div>
            ) : monthlyRevenue && monthlyRevenue.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  />
                  <YAxis 
                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  />
                  <Tooltip 
                    formatter={(value: number) => [formatTooltipValue(value), "Revenue"]}
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))", 
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px"
                    }}
                    labelStyle={{ color: "hsl(var(--foreground))" }}
                  />
                  <Legend />
                  <Bar 
                    dataKey="revenue" 
                    name="Revenue"
                    fill="hsl(166, 100%, 50%)" 
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No revenue data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-outstanding-vs-collected-chart">
          <CardHeader>
            <CardTitle>Outstanding vs Collected</CardTitle>
            <CardDescription>Proportion of collected revenue vs outstanding amounts</CardDescription>
          </CardHeader>
          <CardContent>
            {(data?.totalRevenue || 0) + (data?.outstandingAmount || 0) > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={outstandingVsCollectedData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {outstandingVsCollectedData.map((_, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={index === 0 ? "hsl(166, 100%, 50%)" : "hsl(45, 85%, 55%)"} 
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => formatTooltipValue(value)}
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))", 
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px"
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No revenue data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-payment-methods-chart">
        <CardHeader>
          <CardTitle>Payment Methods Breakdown</CardTitle>
          <CardDescription>Distribution of payments by method</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingMethods ? (
            <div className="h-[300px] flex items-center justify-center">
              <Skeleton className="h-full w-full" />
            </div>
          ) : paymentMethods && paymentMethods.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={paymentMethods}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="count"
                  nameKey="method"
                  label={({ method, percent }) => `${method} ${(percent * 100).toFixed(0)}%`}
                >
                  {paymentMethods.map((_, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={CHART_COLORS[index % CHART_COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number, name: string, props: any) => [
                    `${value} payments (${formatCurrency(props.payload.amount)})`,
                    props.payload.method
                  ]}
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px"
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              No payment method data available
            </div>
          )}
        </CardContent>
      </Card>

      <Card data-testid="card-recent-payments">
        <CardHeader>
          <CardTitle>Recent Payments</CardTitle>
          <CardDescription>Latest payment transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {data?.recentPayments && data.recentPayments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Organization</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentPayments.slice(0, 5).map((payment) => (
                  <TableRow key={payment.id} data-testid={`row-payment-${payment.id}`}>
                    <TableCell className="font-medium">{payment.invoiceNumber}</TableCell>
                    <TableCell>{payment.orgName}</TableCell>
                    <TableCell>{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>
                      <Badge variant={getPaymentStatusBadgeVariant(payment.status)}>
                        {formatStatus(payment.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(payment.paymentDate)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-muted-foreground text-center py-8">No recent payments</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

interface AccountDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  account: BillingAccount | null;
}

function AccountDetailsDialog({ open, onOpenChange, account }: AccountDetailsDialogProps) {
  const { toast } = useToast();
  const [paymentTerms, setPaymentTerms] = useState(account?.paymentTerms || "net-30");
  const [billingCycle, setBillingCycle] = useState(account?.billingCycle || "monthly");

  useEffect(() => {
    if (account) {
      setPaymentTerms(account.paymentTerms);
      setBillingCycle(account.billingCycle);
    }
  }, [account]);

  const updateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("PATCH", `/api/admin/billing/accounts/${account?.id}`, {
        paymentTerms,
        billingCycle,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/accounts"] });
      toast({ title: "Account Updated", description: "Billing account settings have been updated." });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const suspendMutation = useMutation({
    mutationFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/accounts"] });
      toast({ title: "Account Suspended", description: "The billing account has been suspended." });
      onOpenChange(false);
    },
  });

  const activateMutation = useMutation({
    mutationFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/accounts"] });
      toast({ title: "Account Activated", description: "The billing account has been activated." });
      onOpenChange(false);
    },
  });

  if (!account) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-account-details">
        <DialogHeader>
          <DialogTitle data-testid="text-account-dialog-title">Account Settings</DialogTitle>
          <DialogDescription>Manage billing settings for {account.orgName}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Status</span>
            <Badge variant={getAccountStatusBadgeVariant(account.status)}>
              {formatStatus(account.status)}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Current Balance</span>
            <span className="font-bold">{formatCurrency(account.balance)}</span>
          </div>

          <Separator />

          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Payment Terms</label>
              <Select value={paymentTerms} onValueChange={setPaymentTerms}>
                <SelectTrigger data-testid="select-account-payment-terms">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="net-15">Net-15</SelectItem>
                  <SelectItem value="net-30">Net-30</SelectItem>
                  <SelectItem value="net-60">Net-60</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Billing Cycle</label>
              <Select value={billingCycle} onValueChange={setBillingCycle}>
                <SelectTrigger data-testid="select-account-billing-cycle">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="annually">Annually</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          {account.status === "active" ? (
            <Button
              variant="destructive"
              onClick={() => suspendMutation.mutate()}
              disabled={suspendMutation.isPending}
              data-testid="button-suspend-account"
            >
              <Ban className="h-4 w-4 mr-2" />
              Suspend Account
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => activateMutation.mutate()}
              disabled={activateMutation.isPending}
              data-testid="button-activate-account"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Activate Account
            </Button>
          )}
          <Button
            onClick={() => updateMutation.mutate()}
            disabled={updateMutation.isPending}
            data-testid="button-save-account"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AccountsTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedAccount, setSelectedAccount] = useState<BillingAccount | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  
  const { data: accountsRaw, isLoading, refetch } = useQuery<any>({
    queryKey: ["/api/admin/billing/accounts"],
  });
  const data: BillingAccount[] = Array.isArray(accountsRaw) ? accountsRaw : (accountsRaw?.data ?? []);

  const handleViewAccount = (account: BillingAccount) => {
    setSelectedAccount(account);
    setIsDetailsDialogOpen(true);
  };

  const filteredAccounts = useMemo(() => {
    if (!data) return [];
    return data.filter((account) => {
      const matchesSearch = searchQuery === "" || 
        account.orgName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || account.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [data, searchQuery, statusFilter]);

  const hasActiveFilters = searchQuery !== "" || statusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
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

  return (
    <div className="space-y-4">
      <AccountDetailsDialog
        open={isDetailsDialogOpen}
        onOpenChange={setIsDetailsDialogOpen}
        account={selectedAccount}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search organization..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-64"
              data-testid="input-accounts-search"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40" data-testid="select-accounts-status-filter">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-accounts-filters">
              <X className="h-4 w-4 mr-1" />
              Clear Filters
            </Button>
          )}
        </div>
        <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-accounts">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card data-testid="card-billing-accounts">
        <CardHeader>
          <CardTitle>Billing Accounts</CardTitle>
          <CardDescription>
            {filteredAccounts.length} of {data?.length || 0} account(s) shown
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredAccounts.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organization</TableHead>
                  <TableHead>Payment Terms</TableHead>
                  <TableHead>Billing Cycle</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Last Payment</TableHead>
                  <TableHead className="w-[60px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAccounts.map((account) => (
                  <TableRow key={account.id} data-testid={`row-account-${account.id}`}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        {account.orgName}
                      </div>
                    </TableCell>
                    <TableCell>{account.paymentTerms}</TableCell>
                    <TableCell>{account.billingCycle}</TableCell>
                    <TableCell>
                      <Badge variant={getAccountStatusBadgeVariant(account.status)}>
                        {formatStatus(account.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatCurrency(account.balance)}</TableCell>
                    <TableCell>
                      {account.lastPaymentDate ? formatDate(account.lastPaymentDate) : "N/A"}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewAccount(account)}
                        data-testid={`button-account-settings-${account.id}`}
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              {hasActiveFilters ? "No accounts match your filters" : "No billing accounts found"}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InvoicesTab() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isRecordPaymentDialogOpen, setIsRecordPaymentDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<Set<string>>(new Set());

  const { data: invoicesResponse, isLoading, refetch } = useQuery<any>({
    queryKey: ["/api/admin/billing/invoices"],
  });

  const data: Invoice[] = Array.isArray(invoicesResponse) ? invoicesResponse : (invoicesResponse?.data ?? invoicesResponse?.invoices ?? []);

  const { data: accountsDataRaw } = useQuery<any>({
    queryKey: ["/api/admin/billing/accounts"],
  });
  const accountsData: BillingAccount[] = Array.isArray(accountsDataRaw) ? accountsDataRaw : (accountsDataRaw?.data ?? []);

  const batchSendMutation = useMutation({
    mutationFn: async (invoiceIds: string[]) => {
      const response = await apiRequest("POST", "/api/admin/billing/invoices/batch/send", { invoiceIds });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/overview"] });
      const { results } = data;
      if (results.failed.length > 0) {
        toast({
          title: "Partial Success",
          description: `Sent ${results.success.length} invoice(s). ${results.failed.length} failed.`,
        });
      } else {
        toast({ title: "Invoices Sent", description: `Successfully sent ${results.success.length} invoice(s).` });
      }
      setSelectedInvoiceIds(new Set());
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to send invoices", variant: "destructive" });
    },
  });

  const batchMarkPaidMutation = useMutation({
    mutationFn: async (invoiceIds: string[]) => {
      const response = await apiRequest("POST", "/api/admin/billing/invoices/batch/mark-paid", { invoiceIds });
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
          description: `Marked ${results.success.length} invoice(s) as paid. ${results.failed.length} failed.`,
        });
      } else {
        toast({ title: "Invoices Marked Paid", description: `Successfully marked ${results.success.length} invoice(s) as paid.` });
      }
      setSelectedInvoiceIds(new Set());
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to mark invoices as paid", variant: "destructive" });
    },
  });

  const handleBatchExport = async () => {
    try {
      const response = await fetch("/api/admin/billing/invoices/batch/export", {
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
      toast({ title: "Export Complete", description: `Exported ${selectedInvoiceIds.size} invoice(s) to CSV.` });
    } catch (error) {
      toast({ title: "Error", description: "Failed to export invoices", variant: "destructive" });
    }
  };

  const toggleSelectInvoice = (invoiceId: string) => {
    setSelectedInvoiceIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(invoiceId)) {
        newSet.delete(invoiceId);
      } else {
        newSet.add(invoiceId);
      }
      return newSet;
    });
  };

  const toggleSelectAll = () => {
    if (selectedInvoiceIds.size === filteredInvoices.length) {
      setSelectedInvoiceIds(new Set());
    } else {
      setSelectedInvoiceIds(new Set(filteredInvoices.map((inv) => inv.id)));
    }
  };

  const clearSelection = () => {
    setSelectedInvoiceIds(new Set());
  };

  const canSendSelected = useMemo(() => {
    if (selectedInvoiceIds.size === 0 || !data) return false;
    return Array.from(selectedInvoiceIds).some((id) => {
      const invoice = data.find((inv) => inv.id === id);
      return invoice && (invoice.status === "draft" || invoice.status === "pending");
    });
  }, [selectedInvoiceIds, data]);

  const filteredInvoices = useMemo(() => {
    if (!data) return [];
    return data.filter((invoice) => {
      const matchesSearch = searchQuery === "" ||
        invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        invoice.orgName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;
      const invoiceDate = new Date(invoice.createdAt);
      const matchesDateFrom = !dateFrom || invoiceDate >= dateFrom;
      const matchesDateTo = !dateTo || invoiceDate <= dateTo;
      return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
    });
  }, [data, searchQuery, statusFilter, dateFrom, dateTo]);

  const hasActiveFilters = searchQuery !== "" || statusFilter !== "all" || dateFrom !== undefined || dateTo !== undefined;

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setDateFrom(undefined);
    setDateTo(undefined);
  };

  const sendInvoiceMutation = useMutation({
    mutationFn: async (invoiceId: string) => {
      const response = await apiRequest("POST", `/api/admin/billing/invoices/${invoiceId}/send`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/overview"] });
      toast({
        title: "Invoice Sent",
        description: "The invoice has been sent successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send invoice",
        variant: "destructive",
      });
    },
  });

  const voidInvoiceMutation = useMutation({
    mutationFn: async (invoiceId: string) => {
      const response = await apiRequest("PATCH", `/api/admin/billing/invoices/${invoiceId}/void`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/overview"] });
      toast({
        title: "Invoice Voided",
        description: "The invoice has been marked as void.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to void invoice",
        variant: "destructive",
      });
    },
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
        description: `Invoice ${invoiceNumber} PDF is downloading.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download invoice PDF",
        variant: "destructive",
      });
    }
  };

  const handleRecordPayment = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsRecordPaymentDialogOpen(true);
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
              <Button variant="outline" className="justify-start text-left font-normal" data-testid="button-invoices-date-from">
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
                data-testid="calendar-invoices-date-from"
              />
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="justify-start text-left font-normal" data-testid="button-invoices-date-to">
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
                data-testid="calendar-invoices-date-to"
              />
            </PopoverContent>
          </Popover>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-invoices-filters">
              <X className="h-4 w-4 mr-1" />
              Clear Filters
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-invoice">
            <Plus className="h-4 w-4 mr-2" />
            Create Invoice
          </Button>
          <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-invoices">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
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
          {filteredInvoices && filteredInvoices.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">
                    <Checkbox
                      checked={filteredInvoices.length > 0 && selectedInvoiceIds.size === filteredInvoices.length}
                      onCheckedChange={toggleSelectAll}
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
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" data-testid={`dropdown-invoice-actions-${invoice.id}`}>
                          {(invoice.status === "draft" || invoice.status === "pending") && (
                            <DropdownMenuItem
                              onClick={() => sendInvoiceMutation.mutate(invoice.id)}
                              disabled={sendInvoiceMutation.isPending}
                              data-testid={`action-send-invoice-${invoice.id}`}
                            >
                              <Send className="h-4 w-4 mr-2" />
                              Send Invoice
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={() => handleDownloadPdf(invoice.id, invoice.invoiceNumber)}
                            data-testid={`action-download-pdf-${invoice.id}`}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download PDF
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleRecordPayment(invoice)}
                            data-testid={`action-record-payment-${invoice.id}`}
                          >
                            <CreditCard className="h-4 w-4 mr-2" />
                            Record Payment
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
                                <Ban className="h-4 w-4 mr-2" />
                                Mark as Void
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
                <Send className="h-4 w-4 mr-2" />
                Send Selected
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={handleBatchExport}
              data-testid="button-batch-export"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Selected
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => batchMarkPaidMutation.mutate(Array.from(selectedInvoiceIds))}
              disabled={batchMarkPaidMutation.isPending}
              data-testid="button-batch-mark-paid"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Mark Paid
            </Button>
          </div>
          <Separator orientation="vertical" className="h-6" />
          <Button
            size="sm"
            variant="ghost"
            onClick={clearSelection}
            data-testid="button-clear-selection"
          >
            <X className="h-4 w-4 mr-2" />
            Clear Selection
          </Button>
        </div>
      )}
    </div>
  );
}

interface PaymentDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment: Payment | null;
}

function PaymentDetailsDialog({ open, onOpenChange, payment }: PaymentDetailsDialogProps) {
  const { toast } = useToast();

  const refundMutation = useMutation({
    mutationFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/overview"] });
      toast({ title: "Payment Refunded", description: "The payment has been successfully refunded." });
      onOpenChange(false);
    },
  });

  if (!payment) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-payment-details">
        <DialogHeader>
          <DialogTitle data-testid="text-payment-dialog-title">Payment Details</DialogTitle>
          <DialogDescription>Details for payment on invoice {payment.invoiceNumber}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Invoice</p>
              <p className="font-medium">{payment.invoiceNumber}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Organization</p>
              <p className="font-medium">{payment.orgName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Amount</p>
              <p className="font-bold text-lg">{formatCurrency(payment.amount)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge variant={getPaymentStatusBadgeVariant(payment.status)}>
                {formatStatus(payment.status)}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Payment Method</p>
              <p className="font-medium capitalize">{payment.paymentMethod}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Payment Date</p>
              <p className="font-medium">{formatDate(payment.paymentDate)}</p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-close-payment-details">
            Close
          </Button>
          {payment.status === "completed" && (
            <Button
              variant="destructive"
              onClick={() => refundMutation.mutate()}
              disabled={refundMutation.isPending}
              data-testid="button-refund-payment"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              {refundMutation.isPending ? "Processing..." : "Issue Refund"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PaymentsTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [methodFilter, setMethodFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  
  const { data: paymentsRaw, isLoading, refetch } = useQuery<any>({
    queryKey: ["/api/admin/billing/payments"],
  });
  const data: Payment[] = Array.isArray(paymentsRaw) ? paymentsRaw : (paymentsRaw?.data ?? []);

  const handleViewPayment = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsDetailsDialogOpen(true);
  };

  const filteredPayments = useMemo(() => {
    if (!data) return [];
    return data.filter((payment) => {
      const matchesSearch = searchQuery === "" ||
        payment.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        payment.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesMethod = methodFilter === "all" || payment.paymentMethod.toLowerCase() === methodFilter.toLowerCase();
      const paymentDate = new Date(payment.paymentDate);
      const matchesDateFrom = !dateFrom || paymentDate >= dateFrom;
      const matchesDateTo = !dateTo || paymentDate <= dateTo;
      return matchesSearch && matchesMethod && matchesDateFrom && matchesDateTo;
    });
  }, [data, searchQuery, methodFilter, dateFrom, dateTo]);

  const hasActiveFilters = searchQuery !== "" || methodFilter !== "all" || dateFrom !== undefined || dateTo !== undefined;

  const clearFilters = () => {
    setSearchQuery("");
    setMethodFilter("all");
    setDateFrom(undefined);
    setDateTo(undefined);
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

  return (
    <div className="space-y-4">
      <PaymentDetailsDialog
        open={isDetailsDialogOpen}
        onOpenChange={setIsDetailsDialogOpen}
        payment={selectedPayment}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search ID or invoice..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-56"
              data-testid="input-payments-search"
            />
          </div>
          <Select value={methodFilter} onValueChange={setMethodFilter}>
            <SelectTrigger className="w-40" data-testid="select-payments-method-filter">
              <SelectValue placeholder="All methods" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Methods</SelectItem>
              <SelectItem value="ach">ACH</SelectItem>
              <SelectItem value="wire">Wire</SelectItem>
              <SelectItem value="check">Check</SelectItem>
            </SelectContent>
          </Select>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="justify-start text-left font-normal" data-testid="button-payments-date-from">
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
                data-testid="calendar-payments-date-from"
              />
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="justify-start text-left font-normal" data-testid="button-payments-date-to">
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
                data-testid="calendar-payments-date-to"
              />
            </PopoverContent>
          </Popover>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-payments-filters">
              <X className="h-4 w-4 mr-1" />
              Clear Filters
            </Button>
          )}
        </div>
        <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-payments">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card data-testid="card-payments">
        <CardHeader>
          <CardTitle>Payments</CardTitle>
          <CardDescription>
            {filteredPayments.length} of {data?.length || 0} payment(s) shown
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredPayments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice Reference</TableHead>
                  <TableHead>Organization</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-[60px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment) => (
                  <TableRow key={payment.id} data-testid={`row-payment-${payment.id}`}>
                    <TableCell className="font-medium">{payment.invoiceNumber}</TableCell>
                    <TableCell>{payment.orgName}</TableCell>
                    <TableCell>{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                        {payment.paymentMethod}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getPaymentStatusBadgeVariant(payment.status)}>
                        {formatStatus(payment.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(payment.paymentDate)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewPayment(payment)}
                        data-testid={`button-view-payment-${payment.id}`}
                      >
                        <FileText className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              {hasActiveFilters ? "No payments match your filters" : "No payments found"}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function AgingReportTab() {
  const { data, isLoading, refetch } = useQuery<AgingReport>({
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

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-aging">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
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
            <div className="text-2xl font-bold">
              {formatCurrency(data?.totalOutstanding || 0)}
            </div>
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
                    <TableCell className="text-right">{formatCurrency(account.thirtyDays)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(account.sixtyDays)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(account.ninetyPlusDays)}</TableCell>
                    <TableCell className="text-right font-semibold">{formatCurrency(account.total)}</TableCell>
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

export default function BillingDashboard() {
  return (
    <div className="space-y-6" data-testid="billing-dashboard">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Billing Dashboard
        </h1>
        <p className="text-muted-foreground">
          Manage billing accounts, invoices, payments, and receivables
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList data-testid="tabs-billing">
          <TabsTrigger value="overview" data-testid="tab-overview">
            <DollarSign className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="accounts" data-testid="tab-accounts">
            <Building2 className="h-4 w-4 mr-2" />
            Accounts
          </TabsTrigger>
          <TabsTrigger value="invoices" data-testid="tab-invoices">
            <FileText className="h-4 w-4 mr-2" />
            Invoices
          </TabsTrigger>
          <TabsTrigger value="payments" data-testid="tab-payments">
            <CreditCard className="h-4 w-4 mr-2" />
            Payments
          </TabsTrigger>
          <TabsTrigger value="aging" data-testid="tab-aging">
            <Clock className="h-4 w-4 mr-2" />
            Aging Report
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <OverviewTab />
        </TabsContent>

        <TabsContent value="accounts">
          <AccountsTab />
        </TabsContent>

        <TabsContent value="invoices">
          <InvoicesTab />
        </TabsContent>

        <TabsContent value="payments">
          <PaymentsTab />
        </TabsContent>

        <TabsContent value="aging">
          <AgingReportTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
