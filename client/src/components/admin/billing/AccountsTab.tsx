import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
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
} from "@/components/ui/dialog";
import { Building2, Ban, CheckCircle, RefreshCw, Save, Search, Settings, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  BillingAccount,
  formatCurrency,
  formatDate,
  formatStatus,
  getAccountStatusBadgeVariant,
} from "./billingTypes";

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
      toast({ title: "Account Updated", description: "Billing account settings updated." });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const suspendMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(
        "POST",
        `/api/admin/billing/accounts/${account?.id}/suspend`,
        {},
      );
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/accounts"] });
      toast({ title: "Account Suspended", description: "The billing account has been suspended." });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const activateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(
        "POST",
        `/api/admin/billing/accounts/${account?.id}/activate`,
        {},
      );
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/accounts"] });
      toast({ title: "Account Activated", description: "The billing account has been activated." });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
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
              <Ban className="h-4 w-4 mr-2" /> Suspend Account
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => activateMutation.mutate()}
              disabled={activateMutation.isPending}
              data-testid="button-activate-account"
            >
              <CheckCircle className="h-4 w-4 mr-2" /> Activate Account
            </Button>
          )}
          <Button
            onClick={() => updateMutation.mutate()}
            disabled={updateMutation.isPending}
            data-testid="button-save-account"
          >
            <Save className="h-4 w-4 mr-2" /> Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AccountsTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedAccount, setSelectedAccount] = useState<BillingAccount | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);

  const {
    data: accountsRaw,
    isLoading,
    isError,
    refetch,
  } = useQuery<any>({
    queryKey: ["/api/admin/billing/accounts"],
  });
  const data: BillingAccount[] = Array.isArray(accountsRaw)
    ? accountsRaw
    : (accountsRaw?.data ?? []);

  const handleViewAccount = (account: BillingAccount) => {
    setSelectedAccount(account);
    setIsDetailsDialogOpen(true);
  };

  const filteredAccounts = useMemo(() => {
    if (!data) return [];
    return data.filter((account) => {
      const matchesSearch =
        searchQuery === "" || account.orgName.toLowerCase().includes(searchQuery.toLowerCase());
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

  if (isError) {
    return (
      <Card>
        <CardContent
          className="flex flex-col items-center justify-center py-12 text-muted-foreground"
          data-testid="accounts-tab-error"
        >
          <Building2 className="h-8 w-8 text-amber-500 mb-3" />
          <p className="text-sm font-medium">Failed to load billing accounts</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>
            Retry
          </Button>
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
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              data-testid="button-clear-accounts-filters"
            >
              <X className="h-4 w-4 mr-1" /> Clear Filters
            </Button>
          )}
        </div>
        <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh-accounts">
          <RefreshCw className="h-4 w-4 mr-2" /> Refresh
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
