import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Clock, CreditCard, DollarSign, FileText } from "lucide-react";
import { OverviewTab } from "@/components/admin/billing/OverviewTab";
import { AccountsTab } from "@/components/admin/billing/AccountsTab";
import { InvoicesTab } from "@/components/admin/billing/InvoicesTab";
import { PaymentsTab } from "@/components/admin/billing/PaymentsTab";
import { AgingReportTab } from "@/components/admin/billing/AgingReportTab";

export default function BillingDashboard() {
  return (
    <div className="space-y-6" data-testid="billing-dashboard">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Billing Dashboard
        </h1>
        <p className="text-muted-foreground">Manage billing accounts, invoices, payments</p>
      </div>
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList data-testid="tabs-billing">
          <TabsTrigger value="overview" data-testid="tab-overview">
            <DollarSign className="h-4 w-4 mr-2" /> Overview
          </TabsTrigger>
          <TabsTrigger value="accounts" data-testid="tab-accounts">
            <Building2 className="h-4 w-4 mr-2" /> Accounts
          </TabsTrigger>
          <TabsTrigger value="invoices" data-testid="tab-invoices">
            <FileText className="h-4 w-4 mr-2" /> Invoices
          </TabsTrigger>
          <TabsTrigger value="payments" data-testid="tab-payments">
            <CreditCard className="h-4 w-4 mr-2" /> Payments
          </TabsTrigger>
          <TabsTrigger value="aging" data-testid="tab-aging">
            <Clock className="h-4 w-4 mr-2" /> Aging Report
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
