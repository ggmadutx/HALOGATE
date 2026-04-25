import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Globe, CheckCircle, Clock, AlertTriangle, ArrowRight, Plus, Pencil } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Transfer {
  id: number;
  transfer_type: string;
  source_jurisdiction: string;
  destination_jurisdiction: string;
  asset_type: string;
  amount: string;
  travel_rule_status: string;
  fatf_compliant: boolean;
}

interface TransferData {
  transfers: Transfer[];
  stats: { total_transfers: number; compliant: number; pending: number; flagged: number };
}

export default function CrossBorderTransfers() {
  const { toast } = useToast();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    direction: "outgoing",
    assetType: "BTC",
    amount: "",
    originatorCountry: "",
    beneficiaryCountry: "",
    originatorName: "",
    beneficiaryName: "",
    dataExchangeStatus: "pending",
    selfHostedWallet: false,
  });

  const { data, isLoading, isError } = useQuery<TransferData>({
    queryKey: ["/api/cross-border-transfers"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) =>
      apiRequest("POST", "/api/cross-border-transfers", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cross-border-transfers"] });
      setShowAddDialog(false);
      resetForm();
      toast({ title: "Transfer Logged", description: "Cross-border transfer recorded." });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to log transfer.", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...data }: Record<string, unknown>) =>
      apiRequest("PATCH", `/api/cross-border-transfers/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cross-border-transfers"] });
      setEditId(null);
      resetForm();
      toast({ title: "Transfer Updated" });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to update transfer.", variant: "destructive" }),
  });

  function resetForm() {
    setFormData({
      direction: "outgoing",
      assetType: "BTC",
      amount: "",
      originatorCountry: "",
      beneficiaryCountry: "",
      originatorName: "",
      beneficiaryName: "",
      dataExchangeStatus: "pending",
      selfHostedWallet: false,
    });
  }

  function handleSubmit() {
    if (editId) {
      updateMutation.mutate({ id: editId, dataExchangeStatus: formData.dataExchangeStatus });
    } else {
      createMutation.mutate(formData);
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "compliant":
      case "completed":
        return <Badge className="bg-green-500/10 text-green-500">Compliant</Badge>;
      case "pending":
      case "pending_verification":
        return <Badge className="bg-yellow-500/10 text-yellow-500">Pending</Badge>;
      case "documentation_required":
      case "flagged":
        return <Badge className="bg-orange-500/10 text-orange-500">Docs Required</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="transfers-loading">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="cross-border-page">
      {" "}
      <div className="flex items-center justify-between flex-wrap gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Cross-Border Transfer Rules
          </h1>{" "}
          <p className="text-muted-foreground">FATF Travel Rule compliance monitoring</p>{" "}
        </div>{" "}
        <Button
          onClick={() => {
            resetForm();
            setShowAddDialog(true);
          }}
          data-testid="button-log-transfer"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Log Transfer
        </Button>{" "}
      </div>{" "}
      <Dialog
        open={showAddDialog || !!editId}
        onOpenChange={(v) => {
          if (!v) {
            setShowAddDialog(false);
            setEditId(null);
          }
        }}
      >
        {" "}
        <DialogContent>
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              {editId ? "Update Transfer Status" : "Log Cross-Border Transfer"}
            </DialogTitle>{" "}
            <DialogDescription>
              {editId
                ? "Update the compliance status of this transfer."
                : "Record a new cross-border transfer for Travel Rule compliance."}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {editId ? (
            <div>
              {" "}
              <Label>Compliance Status</Label>{" "}
              <Select
                value={formData.dataExchangeStatus}
                onValueChange={(v) => setFormData((p) => ({ ...p, dataExchangeStatus: v }))}
              >
                {" "}
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="pending">Pending</SelectItem>{" "}
                  <SelectItem value="compliant">Compliant</SelectItem>{" "}
                  <SelectItem value="completed">Completed</SelectItem>{" "}
                  <SelectItem value="documentation_required">Documentation Required</SelectItem>{" "}
                  <SelectItem value="flagged">Flagged</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>
          ) : (
            <div className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  <Label>From Country</Label>
                  <Input
                    value={formData.originatorCountry}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, originatorCountry: e.target.value }))
                    }
                    placeholder="e.g. USA"
                    data-testid="input-from"
                  />
                </div>{" "}
                <div>
                  <Label>To Country</Label>
                  <Input
                    value={formData.beneficiaryCountry}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, beneficiaryCountry: e.target.value }))
                    }
                    placeholder="e.g. EU"
                    data-testid="input-to"
                  />
                </div>{" "}
              </div>{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  <Label>Asset</Label>{" "}
                  <Select
                    value={formData.assetType}
                    onValueChange={(v) => setFormData((p) => ({ ...p, assetType: v }))}
                  >
                    {" "}
                    <SelectTrigger data-testid="select-asset">
                      <SelectValue />
                    </SelectTrigger>{" "}
                    <SelectContent>
                      <SelectItem value="BTC">BTC</SelectItem>
                      <SelectItem value="ETH">ETH</SelectItem>
                      <SelectItem value="USDC">USDC</SelectItem>
                      <SelectItem value="USDT">USDT</SelectItem>
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
                <div>
                  <Label>Amount</Label>
                  <Input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData((p) => ({ ...p, amount: e.target.value }))}
                    placeholder="e.g. 125000"
                    data-testid="input-amount"
                  />
                </div>{" "}
              </div>{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  <Label>Originator</Label>
                  <Input
                    value={formData.originatorName}
                    onChange={(e) => setFormData((p) => ({ ...p, originatorName: e.target.value }))}
                    data-testid="input-originator"
                  />
                </div>{" "}
                <div>
                  <Label>Beneficiary</Label>
                  <Input
                    value={formData.beneficiaryName}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, beneficiaryName: e.target.value }))
                    }
                    data-testid="input-beneficiary"
                  />
                </div>{" "}
              </div>{" "}
            </div>
          )}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => {
                setShowAddDialog(false);
                setEditId(null);
              }}
              data-testid="button-cancel"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-transfer"
            >
              {" "}
              {createMutation.isPending || updateMutation.isPending
                ? "Saving..."
                : editId
                  ? "Update"
                  : "Log Transfer"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Total Transfers</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data?.stats.total_transfers?.toLocaleString()}
            </div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-compliant">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Compliant</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">
              {data?.stats.compliant?.toLocaleString()}
            </div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-pending">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500">{data?.stats.pending}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-flagged">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Flagged</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{data?.stats.flagged}</div>
          </CardContent>
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          <CardTitle>Transfer Registry</CardTitle>
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {(data?.transfers?.length || 0) === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <Globe className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No transfers recorded</p>{" "}
              <p className="text-xs mt-1">Log your first cross-border transfer</p>{" "}
              <Button
                className="mt-4"
                variant="outline"
                onClick={() => setShowAddDialog(true)}
                data-testid="button-log-first"
              >
                <Plus className="h-4 w-4 mr-2" />
                Log Transfer
              </Button>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Type</TableHead>
                  <TableHead>From</TableHead>
                  <TableHead>To</TableHead>
                  <TableHead>Asset</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Travel Rule</TableHead>
                  <TableHead>FATF</TableHead>
                  <TableHead>Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {data?.transfers.map((t) => (
                  <TableRow key={t.id} data-testid={`row-transfer-${t.id}`}>
                    {" "}
                    <TableCell>{t.transfer_type}</TableCell>{" "}
                    <TableCell>{t.source_jurisdiction}</TableCell>{" "}
                    <TableCell>{t.destination_jurisdiction}</TableCell>{" "}
                    <TableCell>
                      <Badge variant="outline">{t.asset_type}</Badge>
                    </TableCell>{" "}
                    <TableCell className="font-mono">{t.amount}</TableCell>{" "}
                    <TableCell>{getStatusBadge(t.travel_rule_status)}</TableCell>{" "}
                    <TableCell>
                      {t.fatf_compliant ? (
                        <Badge className="bg-green-500/10 text-green-500">Yes</Badge>
                      ) : (
                        <Badge className="bg-red-500/10 text-red-500">No</Badge>
                      )}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditId(t.id);
                          setFormData((p) => ({ ...p, dataExchangeStatus: t.travel_rule_status }));
                        }}
                        data-testid={`button-edit-transfer-${t.id}`}
                      >
                        {" "}
                        <Pencil className="h-3 w-3" />{" "}
                      </Button>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Navigate to related data transfer and regulatory tools</CardDescription>
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            <Link href="/travel-rule">
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-travel-rule"
              >
                <div>
                  <p className="font-medium">Travel Rule</p>
                  <p className="text-sm text-muted-foreground">FATF Travel Rule compliance</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>{" "}
            <Link href="/chain-integrations">
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-chain-integrations"
              >
                <div>
                  <p className="font-medium">Chain Integrations</p>
                  <p className="text-sm text-muted-foreground">Connect blockchain infrastructure</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>{" "}
            <Link href="/regional-compliance">
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-regional-compliance"
              >
                <div>
                  <p className="font-medium">Regional Compliance</p>
                  <p className="text-sm text-muted-foreground">
                    Jurisdiction-specific requirements
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
