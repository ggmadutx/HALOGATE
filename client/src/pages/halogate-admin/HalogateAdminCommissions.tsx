import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DollarSign,
  Plus,
  CheckCircle2,
  Clock,
  XCircle,
  CreditCard,
  TrendingUp,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  formatCurrencyCents as formatCurrency,
  commissionStatusColors as statusColors,
} from "@/lib/adminUtils";
import type { PartnerCommission, ResellerPartner } from "@shared/schema";
import { format } from "date-fns";

const commissionTypeLabels: Record<string, string> = {
  bounty: "Bounty (First Year)",
  residual: "Residual (Renewal)",
  bonus: "Performance Bonus",
  mdf: "Marketing Development Fund",
  clawback: "Clawback",
};

const statusIcons: Record<string, typeof Clock> = {
  pending: Clock,
  approved: CheckCircle2,
  paid: CreditCard,
  cancelled: XCircle,
};

interface CommissionsContentProps {
  showHeader?: boolean;
}

export function CommissionsContent({ showHeader = false }: CommissionsContentProps) {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedCommission, setSelectedCommission] = useState<PartnerCommission | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [formData, setFormData] = useState({
    partnerId: "",
    partnerCode: "",
    clientName: "",
    commissionType: "bounty",
    dealValue: "",
    commissionRate: "8",
  });

  const {
    data: commissionsResponse,
    isLoading: commissionsLoading,
    isError: commissionsError,
  } = useQuery<{ data: PartnerCommission[] }>({
    queryKey: ["/api/partner-commissions"],
  });
  const commissions = commissionsResponse?.data || [];

  const { data: partnersResponse } = useQuery<{ data: ResellerPartner[] }>({
    queryKey: ["/api/reseller-partners"],
  });
  const partners = partnersResponse?.data || [];

  const createMutation = useMutation({
    mutationFn: async (data: {
      partnerId: string;
      partnerCode: string;
      clientName: string;
      commissionType: string;
      dealValue: number;
      commissionRate: number;
      commissionAmount: number;
      description: string;
    }) => {
      return apiRequest("POST", "/api/partner-commissions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner-commissions"] });
      setIsCreateOpen(false);
      resetForm();
      toast({ title: "Created", description: "Commission record created." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create commission.",
        variant: "destructive",
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return apiRequest("PATCH", `/api/partner-commissions/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner-commissions"] });
      setSelectedCommission(null);
      toast({ title: "Updated", description: "Commission status updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      partnerId: "",
      partnerCode: "",
      clientName: "",
      commissionType: "bounty",
      dealValue: "",
      commissionRate: "8",
    });
  };

  const handlePartnerSelect = (partnerCode: string) => {
    const partner = partners?.find((p) => p.partnerCode === partnerCode);
    if (partner) {
      setFormData((prev) => ({
        ...prev,
        partnerId: partner.id,
        partnerCode: partner.partnerCode,
      }));
    }
  };

  const handleSubmit = () => {
    if (!formData.partnerId || !formData.dealValue || !formData.commissionRate) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const dealValueNum = parseFloat(formData.dealValue);
    const commissionRateNum = parseInt(formData.commissionRate);

    if (isNaN(dealValueNum) || dealValueNum <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid deal value.",
        variant: "destructive",
      });
      return;
    }

    if (isNaN(commissionRateNum) || commissionRateNum < 0 || commissionRateNum > 100) {
      toast({
        title: "Error",
        description: "Please enter a valid commission rate (0-100).",
        variant: "destructive",
      });
      return;
    }

    const dealValue = Math.round(dealValueNum * 100);
    const commissionAmount = Math.round((dealValue * commissionRateNum) / 100);

    createMutation.mutate({
      partnerId: formData.partnerId,
      partnerCode: formData.partnerCode,
      clientName: formData.clientName,
      commissionType: formData.commissionType,
      dealValue,
      commissionRate: commissionRateNum,
      commissionAmount,
      description: formData.description,
    });
  };

  const filteredCommissions =
    statusFilter === "all" ? commissions : commissions?.filter((c) => c.status === statusFilter);

  const totals = {
    pending:
      commissions
        ?.filter((c) => c.status === "pending")
        .reduce((sum, c) => sum + (c.commissionAmount || 0), 0) || 0,
    approved:
      commissions
        ?.filter((c) => c.status === "approved")
        .reduce((sum, c) => sum + (c.commissionAmount || 0), 0) || 0,
    paid:
      commissions
        ?.filter((c) => c.status === "paid")
        .reduce((sum, c) => sum + (c.commissionAmount || 0), 0) || 0,
  };

  return (
    <div className="space-y-6">
      {" "}
      {showHeader ? (
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-commissions-title">
              {" "}
              Commission Management
            </h1>{" "}
            <p className="text-muted-foreground">Track partner commission payouts</p>{" "}
          </div>{" "}
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-commission">
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Create Commission
          </Button>{" "}
        </div>
      ) : (
        <div className="flex justify-end">
          {" "}
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-commission">
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Create Commission
          </Button>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Pending Payout</CardTitle>{" "}
            <Clock className="h-4 w-4 text-amber-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-amber-600" data-testid="text-pending-total">
              {" "}
              {commissionsLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                formatCurrency(totals.pending)
              )}
            </div>{" "}
            <p className="text-xs text-muted-foreground"> Awaiting approval</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Approved</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-blue-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-blue-600" data-testid="text-approved-total">
              {" "}
              {commissionsLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                formatCurrency(totals.approved)
              )}
            </div>{" "}
            <p className="text-xs text-muted-foreground"> Ready for payment</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>{" "}
            <DollarSign className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-green-600" data-testid="text-paid-total">
              {" "}
              {commissionsLoading ? <Skeleton className="h-8 w-24" /> : formatCurrency(totals.paid)}
            </div>{" "}
            <p className="text-xs text-muted-foreground"> Paid to partners</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
          {" "}
          <div>
            {" "}
            <CardTitle>Commission Records</CardTitle>{" "}
            <CardDescription>All partner commission transactions</CardDescription>{" "}
          </div>{" "}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            {" "}
            <SelectTrigger className="w-40" data-testid="select-status-filter">
              {" "}
              <SelectValue placeholder="Filter by status" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="all">All Status</SelectItem>{" "}
              <SelectItem value="pending">Pending</SelectItem>{" "}
              <SelectItem value="approved">Approved</SelectItem>{" "}
              <SelectItem value="paid">Paid</SelectItem>{" "}
              <SelectItem value="cancelled">Cancelled</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {commissionsLoading ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : commissionsError ? (
            <div className="text-center py-12 text-muted-foreground">
              {" "}
              <AlertTriangle className="h-10 w-10 mx-auto mb-3 text-amber-500" />{" "}
              <p className="text-sm font-medium">Failed to load commission records</p>{" "}
            </div>
          ) : !filteredCommissions?.length ? (
            <div className="text-center py-12 text-muted-foreground">
              {" "}
              <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
              <p>No commission records found</p>{" "}
              <p className="text-sm">Create a commission to get started</p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Partner</TableHead> <TableHead>Type</TableHead>{" "}
                  <TableHead>Client</TableHead> <TableHead>Deal Value</TableHead>{" "}
                  <TableHead>Rate</TableHead> <TableHead>Commission</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Date</TableHead>{" "}
                  <TableHead>Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {filteredCommissions && filteredCommissions.length > 0 ? (
                  filteredCommissions.map((commission) => {
                    const StatusIcon = statusIcons[commission.status || "pending"];
                    return (
                      <TableRow key={commission.id} data-testid={`row-commission-${commission.id}`}>
                        {" "}
                        <TableCell>
                          {" "}
                          <code className="text-xs bg-muted px-2 py-1 rounded">
                            {" "}
                            {commission.partnerCode}
                          </code>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant="outline">
                            {" "}
                            {commissionTypeLabels[commission.commissionType] ||
                              commission.commissionType}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>{commission.clientName || "-"}</TableCell>{" "}
                        <TableCell>{formatCurrency(commission.dealValue)}</TableCell>{" "}
                        <TableCell>{commission.commissionRate}%</TableCell>{" "}
                        <TableCell className="font-medium">
                          {" "}
                          {formatCurrency(commission.commissionAmount)}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge className={statusColors[commission.status || "pending"]}>
                            {" "}
                            <StatusIcon className="h-3 w-3 mr-1" />{" "}
                            {(commission.status || "pending").charAt(0).toUpperCase() +
                              (commission.status || "pending").slice(1)}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground text-sm">
                          {" "}
                          {commission.createdAt
                            ? format(new Date(commission.createdAt), "MMM d, yyyy")
                            : "-"}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {commission.status === "pending" && (
                            <div className="flex gap-1">
                              {" "}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  updateStatusMutation.mutate({
                                    id: commission.id,
                                    status: "approved",
                                  })
                                }
                                data-testid={`button-approve-${commission.id}`}
                              >
                                {" "}
                                <CheckCircle2 className="h-4 w-4" />{" "}
                              </Button>{" "}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  updateStatusMutation.mutate({
                                    id: commission.id,
                                    status: "cancelled",
                                  })
                                }
                                data-testid={`button-cancel-${commission.id}`}
                              >
                                {" "}
                                <XCircle className="h-4 w-4" />{" "}
                              </Button>{" "}
                            </div>
                          )}
                          {commission.status === "approved" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                updateStatusMutation.mutate({ id: commission.id, status: "paid" })
                              }
                              data-testid={`button-mark-paid-${commission.id}`}
                            >
                              {" "}
                              <CreditCard className="h-4 w-4 mr-1" /> Pay
                            </Button>
                          )}
                        </TableCell>{" "}
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      No commissions found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Create Commission</DialogTitle>{" "}
            <DialogDescription> Record a new commission for a partner</DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 py-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Partner</Label>{" "}
              <Select value={formData.partnerCode} onValueChange={handlePartnerSelect}>
                {" "}
                <SelectTrigger data-testid="select-partner">
                  {" "}
                  <SelectValue placeholder="Select partner" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {partners?.map((partner) => (
                    <SelectItem key={partner.id} value={partner.partnerCode}>
                      {" "}
                      {partner.companyName} ({partner.partnerCode})
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Commission Type</Label>{" "}
              <Select
                value={formData.commissionType}
                onValueChange={(v) => setFormData((prev) => ({ ...prev, commissionType: v }))}
              >
                {" "}
                <SelectTrigger data-testid="select-type">
                  {" "}
                  <SelectValue placeholder="Select type" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="bounty">Bounty (First Year) - 8%</SelectItem>{" "}
                  <SelectItem value="residual">Residual (Renewal) - 4%</SelectItem>{" "}
                  <SelectItem value="bonus">Performance Bonus</SelectItem>{" "}
                  <SelectItem value="mdf">Marketing Development Fund</SelectItem>{" "}
                  <SelectItem value="clawback">Clawback (Negative)</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Client Name</Label>{" "}
              <Input
                value={formData.clientName}
                onChange={(e) => setFormData((prev) => ({ ...prev, clientName: e.target.value }))}
                placeholder="Client company name"
                data-testid="input-client-name"
              />{" "}
            </div>{" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <Label>Deal Value ($)</Label>{" "}
                <Input
                  type="number"
                  value={formData.dealValue}
                  onChange={(e) => setFormData((prev) => ({ ...prev, dealValue: e.target.value }))}
                  placeholder="10000"
                  data-testid="input-deal-value"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label>Commission Rate (%)</Label>{" "}
                <Input
                  type="number"
                  value={formData.commissionRate}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, commissionRate: e.target.value }))
                  }
                  placeholder="8"
                  data-testid="input-rate"
                />{" "}
              </div>{" "}
            </div>{" "}
            {formData.dealValue && formData.commissionRate && (
              <div className="p-3 bg-muted rounded-md">
                {" "}
                <p className="text-sm text-muted-foreground">Calculated Commission</p>{" "}
                <p className="text-lg font-bold">
                  {" "}
                  {formatCurrency(
                    Math.round(parseFloat(formData.dealValue) * parseInt(formData.commissionRate)),
                  )}
                </p>{" "}
              </div>
            )}
            <div className="space-y-2">
              {" "}
              <Label>Description (Optional)</Label>{" "}
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Additional notes about this commission..."
                rows={2}
                data-testid="textarea-description"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmit}
              disabled={!formData.partnerId || !formData.dealValue || createMutation.isPending}
              data-testid="button-submit-commission"
            >
              {" "}
              {createMutation.isPending ? "Creating..." : "Create Commission"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

export default function HalogateAdminCommissions() {
  return <CommissionsContent showHeader />;
}
