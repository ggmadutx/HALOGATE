import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";
import {
  AlertCircle,
  Bell,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  Mail,
  Plus,
  RefreshCw,
  Trash2,
  TrendingUp,
} from "lucide-react";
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
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  BillingOverview,
  DunningSettings,
  MonthlyRevenue,
  PaymentMethodBreakdown,
  CHART_COLORS,
  DEFAULT_REMINDER_DAYS,
  formatCurrency,
  formatDate,
  formatStatus,
  getPaymentStatusBadgeVariant,
} from "./billingTypes";

// ─── DunningSettingsDialog ────────────────────────────────────────────────────

function DunningSettingsDialog({
  open,
  onOpenChange,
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
      toast({
        title: "Dunning settings saved",
        description: "Your dunning configuration updated.",
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to save settings",
        description: error.message,
        variant: "destructive",
      });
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
          <DialogDescription>Configure automated reminders for overdue invoices</DialogDescription>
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
                Send reminders when invoices are overdue by:
              </p>
              <div className="flex flex-wrap gap-2">
                {DEFAULT_REMINDER_DAYS.map((day) => (
                  <div key={day} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`day-${day}`}
                      checked={reminderDays.includes(day)}
                      onChange={() => toggleDays(day)}
                      data-testid={`checkbox-day-${day}`}
                      className="h-4 w-4"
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
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {reminderDays
                  .filter((d) => !DEFAULT_REMINDER_DAYS.includes(d))
                  .map((day) => (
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
                    placeholder={"Dear {{orgName}},\n\nThis is a reminder that invoice..."}
                    rows={5}
                    data-testid="input-reminder-body"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Available variables: {"{{invoiceNumber}}"}, {"{{orgName}}"}, {"{{amount}}"},{" "}
                  {"{{dueDate}}"}, {"{{daysOverdue}}"}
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
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-dunning"
          >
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

// ─── OverviewTab ──────────────────────────────────────────────────────────────

export function OverviewTab() {
  const [dunningDialogOpen, setDunningDialogOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery<BillingOverview>({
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

  if (isError) {
    return (
      <div
        className="flex flex-col items-center justify-center py-12 text-muted-foreground"
        data-testid="billing-overview-error"
      >
        <AlertCircle className="h-10 w-10 text-amber-500 mb-3" />
        <p className="text-sm font-medium">Failed to load billing overview</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DunningSettingsDialog open={dunningDialogOpen} onOpenChange={setDunningDialogOpen} />
      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => setDunningDialogOpen(true)}
          data-testid="button-dunning-settings"
        >
          <Bell className="h-4 w-4 mr-2" /> Dunning Settings
          {dunningSettings?.enabled && (
            <Badge variant="default" className="ml-2">
              Active
            </Badge>
          )}
        </Button>
        <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-overview">
          <RefreshCw className="h-4 w-4 mr-2" /> Refresh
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
                <p className="text-xl font-bold" data-testid="text-total-sent">
                  {dunningSettings.stats?.totalSentReminders || 0}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-xl font-bold" data-testid="text-pending">
                  {dunningSettings.stats?.pendingReminders || 0}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Overdue Invoices</p>
                <p
                  className="text-xl font-bold text-orange-600 dark:text-orange-400"
                  data-testid="text-overdue-count"
                >
                  {dunningSettings.stats?.overdueInvoicesCount || 0}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Reminders Due</p>
                <p
                  className="text-xl font-bold text-blue-600 dark:text-blue-400"
                  data-testid="text-due-count"
                >
                  {dunningSettings.stats?.remindersDueCount || 0}
                </p>
              </div>
            </div>
            {dunningSettings.reminderDays && dunningSettings.reminderDays.length > 0 && (
              <div className="mt-3 pt-3 border-t">
                <p className="text-xs text-muted-foreground mb-2">Reminder Schedule</p>
                <div className="flex flex-wrap gap-2">
                  {dunningSettings.reminderDays.map((day) => (
                    <Badge key={day} variant="outline">
                      {day} days
                    </Badge>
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
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(value: number) => [formatTooltipValue(value), "Revenue"]}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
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
            <CardDescription>Proportion of collected revenue vs outstanding</CardDescription>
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
                      borderRadius: "6px",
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
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="count"
                  nameKey="method"
                  label={({ method, percent }: any) => `${method} ${(percent * 100).toFixed(0)}%`}
                >
                  {paymentMethods.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, _name: string, props: any) => [
                    `${value} payments (${formatCurrency(props.payload.amount)})`,
                    props.payload.method,
                  ]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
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
