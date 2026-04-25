import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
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
import {
  Coins,
  AlertTriangle,
  CheckCircle,
  Shield,
  TrendingUp,
  AlertCircle,
  FileCheck,
  Clock,
  Building,
  Ban,
  ArrowRight,
  Plus,
  Check,
  Pencil,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface StablecoinReserve {
  id: number;
  tokenName: string;
  symbol: string;
  tokenType: string;
  totalSupply: number;
  reserveAmount: number;
  reserveRatio: number;
  complianceStatus: string;
  lastAttestationDate: string;
  nextAttestationDate: string;
  auditorName: string;
  chain: string;
  stablecoinName: string;
}

interface ReserveAsset {
  id: string;
  reserveId: string;
  assetType: string;
  amount: number;
  percentage: number;
  liquidityScore: number;
  custodian: string;
  lastVerified: string;
}

interface TokenAlert {
  id: number;
  tokenSymbol: string;
  type: string;
  message: string;
  severity: string;
  createdAt: string;
  resolvedAt: string | null;
}

function getComplianceBadge(status: string) {
  switch (status) {
    case "compliant":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          <CheckCircle className="h-3 w-3 mr-1" />
          Compliant
        </Badge>
      );
    case "warning":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
        >
          <AlertCircle className="h-3 w-3 mr-1" />
          Warning
        </Badge>
      );
    case "non_compliant":
      return (
        <Badge variant="destructive">
          <Ban className="h-3 w-3 mr-1" />
          Non-Compliant
        </Badge>
      );
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

function getTypeBadge(type: string) {
  if (type === "art")
    return (
      <Badge
        variant="outline"
        className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border-0"
      >
        ART
      </Badge>
    );
  return (
    <Badge
      variant="outline"
      className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0"
    >
      EMT
    </Badge>
  );
}

function getAlertSeverityBadge(severity: string) {
  switch (severity) {
    case "low":
      return (
        <Badge
          variant="outline"
          className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0"
        >
          Low
        </Badge>
      );
    case "medium":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
        >
          Medium
        </Badge>
      );
    case "high":
      return (
        <Badge
          variant="outline"
          className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0"
        >
          High
        </Badge>
      );
    case "critical":
      return <Badge variant="destructive">Critical</Badge>;
    default:
      return <Badge variant="secondary">{severity}</Badge>;
  }
}

function getLiquidityBadge(score: number) {
  if (score >= 80)
    return (
      <Badge
        variant="outline"
        className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
      >
        High ({score})
      </Badge>
    );
  if (score >= 50)
    return (
      <Badge
        variant="outline"
        className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
      >
        Medium ({score})
      </Badge>
    );
  return (
    <Badge
      variant="outline"
      className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0"
    >
      Low ({score})
    </Badge>
  );
}

function formatSupply(supply: number): string {
  if (supply >= 1e9) return `$${(supply / 1e9).toFixed(2)}B`;
  if (supply >= 1e6) return `$${(supply / 1e6).toFixed(2)}M`;
  if (supply >= 1e3) return `$${(supply / 1e3).toFixed(2)}K`;
  return `$${supply.toFixed(2)}`;
}

function formatAmount(amount: number): string {
  if (amount >= 1e9) return `${(amount / 1e9).toFixed(2)}B`;
  if (amount >= 1e6) return `${(amount / 1e6).toFixed(2)}M`;
  if (amount >= 1e3) return `${(amount / 1e3).toFixed(2)}K`;
  return amount.toFixed(2);
}

export default function StablecoinReserves() {
  const { toast } = useToast();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editReserve, setEditReserve] = useState<StablecoinReserve | null>(null);
  const [formData, setFormData] = useState({
    stablecoinName: "",
    stablecoinSymbol: "",
    tokenType: "emt",
    totalSupply: "",
    reserveAmount: "",
    auditorName: "",
    chain: "ethereum",
  });

  const {
    data: reservesData,
    isLoading: reservesLoading,
    isError: reservesError,
  } = useQuery<{ reserves: StablecoinReserve[]; total: number }>({
    queryKey: ["/api/stablecoin/reserves"],
  });
  const {
    data: assetsData,
    isLoading: assetsLoading,
    isError: assetsError,
  } = useQuery<{ assets: ReserveAsset[]; total: number }>({
    queryKey: ["/api/stablecoin/assets"],
  });
  const {
    data: alertsData,
    isLoading: alertsLoading,
    isError: alertsError,
  } = useQuery<{ alerts: TokenAlert[]; total: number }>({
    queryKey: ["/api/stablecoin/alerts"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) =>
      apiRequest("POST", "/api/stablecoin/reserves", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stablecoin/reserves"] });
      setShowAddDialog(false);
      resetForm();
      toast({ title: "Reserve Added", description: "Stablecoin reserve created." });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to create reserve.", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...data }: Record<string, unknown>) =>
      apiRequest("PATCH", `/api/stablecoin/reserves/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stablecoin/reserves"] });
      setEditReserve(null);
      resetForm();
      toast({ title: "Reserve Updated" });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to update reserve.", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/stablecoin/reserves/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stablecoin/reserves"] });
      toast({ title: "Reserve Deleted" });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to delete reserve.", variant: "destructive" }),
  });

  const acknowledgeMutation = useMutation({
    mutationFn: async (id: number) =>
      apiRequest("PATCH", `/api/stablecoin/alerts/${id}/acknowledge`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stablecoin/alerts"] });
      toast({ title: "Alert Acknowledged" });
    },
    onError: () =>
      toast({
        title: "Error",
        description: "Failed to acknowledge alert.",
        variant: "destructive",
      }),
  });

  const reserves = reservesData?.reserves || [];
  const assets = assetsData?.assets || [];
  const alerts = alertsData?.alerts || [];
  const trackedStablecoins = reserves.length;
  const totalSupplyMonitored = reserves.reduce((sum, r) => sum + (Number(r.totalSupply) || 0), 0);
  const averageReserveRatio =
    reserves.length > 0
      ? reserves.reduce((sum, r) => sum + (Number(r.reserveRatio) || 0), 0) / reserves.length
      : 0;
  const unacknowledgedAlerts = alerts.filter((a) => !a.resolvedAt);

  function resetForm() {
    setFormData({
      stablecoinName: "",
      stablecoinSymbol: "",
      tokenType: "emt",
      totalSupply: "",
      reserveAmount: "",
      auditorName: "",
      chain: "ethereum",
    });
  }

  function openEdit(reserve: StablecoinReserve) {
    setEditReserve(reserve);
    setFormData({
      stablecoinName: reserve.stablecoinName || reserve.tokenName || "",
      stablecoinSymbol: reserve.symbol || "",
      tokenType: reserve.tokenType || "emt",
      totalSupply: String(reserve.totalSupply || ""),
      reserveAmount: String(reserve.reserveAmount || ""),
      auditorName: reserve.auditorName || "",
      chain: reserve.chain || "ethereum",
    });
  }

  function handleSubmit() {
    const payload = {
      stablecoinName: formData.stablecoinName,
      stablecoinSymbol: formData.stablecoinSymbol,
      tokenType: formData.tokenType,
      totalSupply: formData.totalSupply,
      reserveAmount: formData.reserveAmount,
      auditorName: formData.auditorName,
      chain: formData.chain,
      reserveRatio:
        formData.reserveAmount && formData.totalSupply
          ? ((Number(formData.reserveAmount) / Number(formData.totalSupply)) * 100).toFixed(2)
          : "100",
      complianceStatus: "compliant",
    };
    if (editReserve) {
      updateMutation.mutate({ id: editReserve.id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  const ReserveFormDialog = ({
    open,
    onOpenChange,
  }: {
    open: boolean;
    onOpenChange: (v: boolean) => void;
  }) => (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent>
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle>{editReserve ? "Edit Reserve" : "Add Stablecoin Reserve"}</DialogTitle>{" "}
          <DialogDescription>
            Track a new stablecoin for MiCA reserve compliance monitoring.
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <div className="space-y-4">
          {" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div>
              <Label>Token Name</Label>
              <Input
                value={formData.stablecoinName}
                onChange={(e) => setFormData((p) => ({ ...p, stablecoinName: e.target.value }))}
                placeholder="e.g. EuroHG"
                data-testid="input-token-name"
              />
            </div>{" "}
            <div>
              <Label>Symbol</Label>
              <Input
                value={formData.stablecoinSymbol}
                onChange={(e) => setFormData((p) => ({ ...p, stablecoinSymbol: e.target.value }))}
                placeholder="e.g. EURHG"
                data-testid="input-token-symbol"
              />
            </div>{" "}
          </div>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div>
              <Label>Token Type</Label>{" "}
              <Select
                value={formData.tokenType}
                onValueChange={(v) => setFormData((p) => ({ ...p, tokenType: v }))}
              >
                {" "}
                <SelectTrigger data-testid="select-token-type">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  <SelectItem value="emt">EMT</SelectItem>
                  <SelectItem value="art">ART</SelectItem>
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div>
              <Label>Chain</Label>
              <Input
                value={formData.chain}
                onChange={(e) => setFormData((p) => ({ ...p, chain: e.target.value }))}
                data-testid="input-chain"
              />
            </div>{" "}
          </div>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div>
              <Label>Total Supply ($)</Label>
              <Input
                type="number"
                value={formData.totalSupply}
                onChange={(e) => setFormData((p) => ({ ...p, totalSupply: e.target.value }))}
                data-testid="input-total-supply"
              />
            </div>{" "}
            <div>
              <Label>Reserve Amount ($)</Label>
              <Input
                type="number"
                value={formData.reserveAmount}
                onChange={(e) => setFormData((p) => ({ ...p, reserveAmount: e.target.value }))}
                data-testid="input-reserve-amount"
              />
            </div>{" "}
          </div>{" "}
          <div>
            <Label>Auditor</Label>
            <Input
              value={formData.auditorName}
              onChange={(e) => setFormData((p) => ({ ...p, auditorName: e.target.value }))}
              placeholder="e.g. Deloitte"
              data-testid="input-auditor"
            />
          </div>{" "}
        </div>{" "}
        <DialogFooter>
          {" "}
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel">
            Cancel
          </Button>{" "}
          <Button
            onClick={handleSubmit}
            disabled={
              createMutation.isPending || updateMutation.isPending || !formData.stablecoinName
            }
            data-testid="button-save-reserve"
          >
            {" "}
            {createMutation.isPending || updateMutation.isPending
              ? "Saving..."
              : editReserve
                ? "Update"
                : "Add Reserve"}
          </Button>{" "}
        </DialogFooter>{" "}
      </DialogContent>{" "}
    </Dialog>
  );

  return (
    <div className="space-y-6">
      {" "}
      <div
        className="flex items-center justify-between flex-wrap gap-4"
        data-testid="header-stablecoin-reserves"
      >
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="title-stablecoin-reserves">
            Stablecoin Reserve Management
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="description-stablecoin-reserves">
            Monitor ART/EMT reserves
          </p>{" "}
        </div>{" "}
        <Button
          onClick={() => {
            resetForm();
            setEditReserve(null);
            setShowAddDialog(true);
          }}
          data-testid="button-add-reserve"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Add Reserve
        </Button>{" "}
      </div>{" "}
      <ReserveFormDialog
        open={showAddDialog || !!editReserve}
        onOpenChange={(v) => {
          if (!v) {
            setShowAddDialog(false);
            setEditReserve(null);
          }
        }}
      />{" "}
      <div className="grid gap-4 md:grid-cols-3">
        {" "}
        <Card data-testid="stat-tracked-stablecoins">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tracked Stablecoins</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>{" "}
          <CardContent>
            <div className="text-2xl font-bold" data-testid="value-tracked-stablecoins">
              {trackedStablecoins}
            </div>
            <p className="text-xs text-muted-foreground">Active monitoring</p>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-total-supply">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Supply Monitored</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>{" "}
          <CardContent>
            <div className="text-2xl font-bold" data-testid="value-total-supply">
              {formatSupply(totalSupplyMonitored)}
            </div>
            <p className="text-xs text-muted-foreground">Combined circulation</p>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-average-reserve-ratio">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Reserve Ratio</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>{" "}
          <CardContent>
            <div className="text-2xl font-bold" data-testid="value-average-reserve-ratio">
              {averageReserveRatio.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">Across all tokens</p>
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {unacknowledgedAlerts.length > 0 && (
        <Card className="border-orange-500/50 bg-orange-50/50 dark:bg-orange-950/20">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
              <AlertTriangle className="h-5 w-5" />
              Significant Token Alerts
            </CardTitle>{" "}
            <CardDescription>
              {unacknowledgedAlerts.length} unacknowledged alert
              {unacknowledgedAlerts.length !== 1 ? "s" : ""} requiring attention
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-2">
              {" "}
              {unacknowledgedAlerts.slice(0, 5).map((alert) => (
                <div
                  key={alert.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-md bg-background/80"
                  data-testid={`alert-${alert.id}`}
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Badge variant="secondary">{alert.tokenSymbol}</Badge>{" "}
                    <span className="text-sm">{alert.message}</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    {getAlertSeverityBadge(alert.severity)}
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(alert.createdAt), "MMM d, HH:mm")}
                    </span>{" "}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => acknowledgeMutation.mutate(alert.id)}
                      disabled={acknowledgeMutation.isPending}
                      data-testid={`button-ack-${alert.id}`}
                    >
                      {" "}
                      <Check className="h-3 w-3 mr-1" />
                      Acknowledge
                    </Button>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            <Coins className="h-5 w-5" />
            Reserve Overview
          </CardTitle>{" "}
          <CardDescription>Stablecoin reserves with compliance status</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {reservesLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-56" />
              ))}
            </div>
          ) : reserves.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <Coins className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No stablecoins tracked</p>{" "}
              <p className="text-xs mt-1">Add stablecoins to monitor their reserves</p>{" "}
              <Button
                className="mt-4"
                variant="outline"
                onClick={() => {
                  resetForm();
                  setShowAddDialog(true);
                }}
                data-testid="button-add-first-reserve"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add First Reserve
              </Button>{" "}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {" "}
              {reserves.map((reserve) => (
                <div
                  key={reserve.id}
                  className="p-4 rounded-md border bg-card/50"
                  data-testid={`card-reserve-${reserve.id}`}
                >
                  {" "}
                  <div className="flex items-center justify-between mb-3">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <span className="font-medium">
                        {reserve.stablecoinName || reserve.tokenName}
                      </span>{" "}
                      <Badge variant="secondary">
                        {reserve.symbol || reserve.stablecoinName}
                      </Badge>{" "}
                    </div>{" "}
                    <div className="flex gap-2">
                      {" "}
                      {getTypeBadge(reserve.tokenType || "emt")}
                      {getComplianceBadge(reserve.complianceStatus)}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    {" "}
                    <div>
                      <p className="text-xs text-muted-foreground">Total Supply</p>
                      <p className="font-medium">
                        {formatSupply(Number(reserve.totalSupply) || 0)}
                      </p>
                    </div>{" "}
                    <div>
                      <p className="text-xs text-muted-foreground">Reserve Amount</p>
                      <p className="font-medium">
                        {formatSupply(Number(reserve.reserveAmount) || 0)}
                      </p>
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-2 mb-4">
                    {" "}
                    <div className="flex justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">Reserve Ratio</span>{" "}
                      <span
                        className={`font-medium ${Number(reserve.reserveRatio) >= 100 ? "text-green-600 dark:text-green-400" : Number(reserve.reserveRatio) >= 95 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400"}`}
                      >
                        {" "}
                        {Number(reserve.reserveRatio || 0).toFixed(2)}%
                      </span>{" "}
                    </div>{" "}
                    <Progress
                      value={Math.min(Number(reserve.reserveRatio) || 0, 100)}
                      className="h-2"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2 text-sm">
                    {" "}
                    {reserve.lastAttestationDate && (
                      <div className="flex items-center gap-2">
                        <FileCheck className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Last Attestation:</span>
                        <span>{format(new Date(reserve.lastAttestationDate), "MMM d, yyyy")}</span>
                      </div>
                    )}
                    {reserve.nextAttestationDate && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Next Attestation:</span>
                        <span>{format(new Date(reserve.nextAttestationDate), "MMM d, yyyy")}</span>
                      </div>
                    )}
                    {reserve.auditorName && (
                      <div className="flex items-center gap-2">
                        <Building className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Auditor:</span>
                        <span>{reserve.auditorName}</span>
                      </div>
                    )}
                  </div>{" "}
                  <div className="flex gap-2 mt-3 pt-3 border-t">
                    {" "}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEdit(reserve)}
                      data-testid={`button-edit-${reserve.id}`}
                    >
                      <Pencil className="h-3 w-3 mr-1" />
                      Edit
                    </Button>{" "}
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600"
                      onClick={() => deleteMutation.mutate(reserve.id)}
                      disabled={deleteMutation.isPending}
                      data-testid={`button-delete-${reserve.id}`}
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Remove
                    </Button>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Reserve Asset Breakdown
          </CardTitle>{" "}
          <CardDescription>Detailed composition of reserve assets with</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {assetsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : assets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <Shield className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No reserve assets</p>{" "}
              <p className="text-xs mt-1">
                Asset breakdown will appear when reserves are tracked
              </p>{" "}
            </div>
          ) : (
            <div className="overflow-x-auto">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Percentage</TableHead>
                    <TableHead>Liquidity Score</TableHead>
                    <TableHead>Custodian</TableHead>
                    <TableHead>Last Verified</TableHead>
                  </TableRow>
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {assets.map((asset) => (
                    <TableRow key={asset.id} data-testid={`row-asset-${asset.id}`}>
                      {" "}
                      <TableCell className="font-medium">{asset.assetType}</TableCell>{" "}
                      <TableCell>{formatAmount(asset.amount)}</TableCell>{" "}
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={asset.percentage} className="h-2 w-16" />
                          <span className="text-sm">{asset.percentage.toFixed(1)}%</span>
                        </div>
                      </TableCell>{" "}
                      <TableCell>{getLiquidityBadge(asset.liquidityScore)}</TableCell>{" "}
                      <TableCell>{asset.custodian}</TableCell>{" "}
                      <TableCell className="text-muted-foreground text-sm">
                        {format(new Date(asset.lastVerified), "MMM d, yyyy")}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>
            Navigate to related stablecoin and reserve compliance tools
          </CardDescription>
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            <Link href="/mica-dora">
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-mica-dora"
              >
                <div>
                  <p className="font-medium">MiCA & DORA</p>
                  <p className="text-sm text-muted-foreground">EU regulatory compliance</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>{" "}
            <Link href="/audit-center">
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-audit-center"
              >
                <div>
                  <p className="font-medium">Audit Center</p>
                  <p className="text-sm text-muted-foreground">
                    Track audit activity, findings, and remediation deadlines
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>{" "}
            <Link href="/evidence-library">
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-evidence-library"
              >
                <div>
                  <p className="font-medium">Evidence Hub</p>
                  <p className="text-sm text-muted-foreground">
                    Browse and manage all collected compliance evidence
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>{" "}
            <Link href="/certification-tracking">
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-certification-tracking"
              >
                <div>
                  <p className="font-medium">Certification Tracking</p>
                  <p className="text-sm text-muted-foreground">
                    Monitor reserve attestation status and certification renewals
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
