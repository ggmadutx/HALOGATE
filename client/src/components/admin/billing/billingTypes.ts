import { z } from "zod";

// ─── Domain interfaces ────────────────────────────────────────────────────────

export interface BillingOverview {
  totalInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
  paidInvoices: number;
  totalRevenue: number;
  outstandingAmount: number;
  recentPayments: Payment[];
}

export interface BillingAccount {
  id: string;
  orgId: string;
  orgName: string;
  paymentTerms: string;
  billingCycle: string;
  status: "active" | "suspended" | "pending";
  balance: number;
  lastPaymentDate: string | null;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orgId: string;
  orgName: string;
  amount: number;
  dueDate: string;
  status: "draft" | "pending" | "paid" | "overdue" | "cancelled";
  createdAt: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  orgName: string;
  amount: number;
  status: "completed" | "pending" | "failed" | "refunded";
  paymentDate: string;
  paymentMethod: string;
}

export interface AgingReport {
  current: number;
  thirtyDays: number;
  sixtyDays: number;
  ninetyPlusDays: number;
  totalOutstanding: number;
  accountsBreakdown: AgingAccountBreakdown[];
}

export interface AgingAccountBreakdown {
  orgId: string;
  orgName: string;
  current: number;
  thirtyDays: number;
  sixtyDays: number;
  ninetyPlusDays: number;
  total: number;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
}

export interface PaymentMethodBreakdown {
  method: string;
  count: number;
  amount: number;
}

export interface DunningSettings {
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

// ─── Form schemas ─────────────────────────────────────────────────────────────

export const lineItemSchema = z.object({
  description: z.string().min(1, "Description is required"),
  quantity: z.coerce.number().min(0.01, "Quantity must be greater than 0"),
  unitPrice: z.coerce.number().min(0, "Unit price must be 0 or greater"),
});

export const invoiceFormSchema = z.object({
  orgId: z.string().min(1, "Organization is required"),
  paymentTerms: z.enum(["net-15", "net-30", "net-60"]),
  issueDate: z.date(),
  dueDate: z.date(),
  notes: z.string().optional(),
  lineItems: z.array(lineItemSchema).min(1, "At least one line item is required"),
  tax: z.coerce.number().min(0).optional(),
  discount: z.coerce.number().min(0).optional(),
});

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

// ─── Constants ────────────────────────────────────────────────────────────────

export interface QuickAddItem {
  name: string;
  description: string;
  unitPrice: number;
}

export const QUICK_ADD_ITEMS: QuickAddItem[] = [
  { name: "Monthly Subscription", description: "Monthly subscription fee", unitPrice: 299 },
  {
    name: "Implementation Fee",
    description: "One-time implementation and setup fee",
    unitPrice: 1500,
  },
  { name: "Training Session", description: "Training session (2 hours)", unitPrice: 500 },
  { name: "Support Package", description: "Premium support package", unitPrice: 799 },
];

export const PAYMENT_TERMS_DAYS: Record<string, number> = {
  "net-15": 15,
  "net-30": 30,
  "net-60": 60,
};

export const DEFAULT_REMINDER_DAYS = [7, 14, 30];

export const CHART_COLORS = [
  "hsl(166, 100%, 50%)",
  "hsl(220, 70%, 50%)",
  "hsl(45, 85%, 55%)",
  "hsl(340, 70%, 50%)",
  "hsl(280, 60%, 55%)",
];

// ─── Formatters & badge helpers ───────────────────────────────────────────────

export const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);

export const formatDate = (dateString: string): string =>
  new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export const getInvoiceStatusBadgeVariant = (status: string) => {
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

export const getPaymentStatusBadgeVariant = (status: string) => {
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

export const getAccountStatusBadgeVariant = (status: string) => {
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

export const formatStatus = (status: string): string =>
  status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
