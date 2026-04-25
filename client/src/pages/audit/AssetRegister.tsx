import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import {
  CertificationPageHeader,
  CertificationEmptyState,
} from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  HardDrive,
  Server,
  Database,
  Users,
  Network,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Pencil,
  Trash2,
  Package,
} from "lucide-react";

interface Asset {
  id: number;
  assetId: string;
  name: string;
  type: string;
  classification: string;
  owner: string;
  location: string;
  description: string;
  status: string;
  riskLevel: string;
  valueToOrganization: string;
  handlingRequirements: string;
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  Active: "bg-green-500/10 text-green-700 dark:text-green-400",
  Decommissioned: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
  "In Transit": "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
};

const CLASSIFICATION_COLORS: Record<string, string> = {
  Public: "bg-green-500/10 text-green-700 dark:text-green-400",
  Internal: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  Confidential: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  Restricted: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const TYPE_ICONS: Record<string, any> = {
  Hardware: HardDrive,
  Software: Server,
  Data: Database,
  People: Users,
  Network: Network,
  Service: Wrench,
};

const initialFormData = {
  assetId: "",
  name: "",
  type: "Hardware",
  classification: "Internal",
  owner: "",
  location: "",
  status: "Active",
  riskLevel: "Medium",
  valueToOrganization: "",
  handlingRequirements: "",
};

export function AssetRegisterTab() {
  return <AssetRegisterContent showHeader={false} />;
}

export default function AssetRegister() {
  return <AssetRegisterContent />;
}

function AssetRegisterContent({ showHeader = true }: { showHeader?: boolean }) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Asset | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const { toast } = useToast();

  const {
    data: assets,
    isLoading,
    isError,
  } = useQuery<Asset[]>({ queryKey: ["/api/asset-register"] });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/asset-register/seed"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/asset-register"] }),
  });

  useEffect(() => {
    if (assets && assets.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [assets]);

  const createMutation = useMutation({
    mutationFn: (data: typeof formData) => apiRequest("POST", "/api/asset-register", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/asset-register"] });
      setIsAddDialogOpen(false);
      setFormData(initialFormData);
      toast({ title: "Asset created successfully" });
    },
    onError: () => toast({ title: "Failed to create asset", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: (data: typeof formData & { id: number }) =>
      apiRequest("PATCH", `/api/asset-register/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/asset-register"] });
      setIsAddDialogOpen(false);
      setEditingItem(null);
      toast({ title: "Asset updated successfully" });
    },
    onError: () => toast({ title: "Failed to update asset", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/asset-register/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/asset-register"] });
      toast({ title: "Asset deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete asset", variant: "destructive" }),
  });

  const handleEdit = (item: Asset) => {
    setEditingItem(item);
    setFormData({
      assetId: item.assetId,
      name: item.name,
      type: item.type,
      classification: item.classification,
      owner: item.owner,
      location: item.location,
      description: item.description || "",
      status: item.status,
      riskLevel: item.riskLevel || "Medium",
      valueToOrganization: item.valueToOrganization || "",
      handlingRequirements: item.handlingRequirements || "",
    });
    setIsAddDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editingItem) {
      updateMutation.mutate({ ...formData, id: editingItem.id });
    } else {
      createMutation.mutate(formData);
    }
  };

  const certConfig = getCertificationConfig("asset-register");

  const totalAssets = assets?.length || 0;
  const activeCount = assets?.filter((a) => a.status === "Active").length || 0;
  const confidentialCount =
    assets?.filter((a) => a.classification === "Confidential" || a.classification === "Restricted")
      .length || 0;
  const typeBreakdown =
    assets?.reduce(
      (acc, a) => {
        acc[a.type] = (acc[a.type] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    ) || {};

  if (isLoading) {
    return (
      <div
        className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}
        data-testid="loading-skeleton"
      >
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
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
    <div className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}>
      {" "}
      {showHeader && <PageBreadcrumb className="mb-4" />}
      {showHeader && certConfig && (
        <CertificationPageHeader
          isoClause={certConfig.isoClause}
          clauseTitle={certConfig.clauseTitle}
          description={certConfig.description}
          standard={certConfig.standard}
          auditorExpects={certConfig.auditorExpects.map((e, i) => ({
            ...e,
            met:
              i === 0
                ? (assets?.length ?? 0) > 0
                : i === 1
                  ? (assets?.some((a) => a.classification && a.classification.length > 0) ?? false)
                  : i === 2
                    ? (assets?.some((a) => a.owner && a.owner.length > 0) ?? false)
                    : i === 3
                      ? (assets?.some(
                          (a) => a.handlingRequirements && a.handlingRequirements.length > 0,
                        ) ?? false)
                      : i === 4
                        ? (assets?.length ?? 0) > 5
                        : false,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={assets?.length ?? 0}
        />
      )}
      {showHeader && (
        <div className="flex flex-col gap-2">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            Asset Register
          </h1>{" "}
          <p className="text-muted-foreground">Maintain the information asset register for</p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-total-assets">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Assets</CardTitle>{" "}
            <Package className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-assets">
              {totalAssets}
            </div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-active-assets">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Active</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div
              className="text-2xl font-bold text-green-600 dark:text-green-400"
              data-testid="stat-active-assets"
            >
              {activeCount}
            </div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-sensitive-assets">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Confidential/Restricted</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div
              className="text-2xl font-bold text-orange-600 dark:text-orange-400"
              data-testid="stat-sensitive-assets"
            >
              {confidentialCount}
            </div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-asset-types">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Asset Types</CardTitle>{" "}
            <HardDrive className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-types-assets">
              {Object.keys(typeBreakdown).length}
            </div>
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <h2 className="text-lg font-medium">Asset Inventory</h2>{" "}
        <Button
          onClick={() => {
            setEditingItem(null);
            setFormData(initialFormData);
            setIsAddDialogOpen(true);
          }}
          data-testid="button-add-asset"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Add Asset
        </Button>{" "}
      </div>{" "}
      <Card>
        {" "}
        <Table>
          {" "}
          <TableHeader>
            {" "}
            <TableRow>
              {" "}
              <TableHead>Asset ID</TableHead> <TableHead>Name</TableHead>{" "}
              <TableHead>Type</TableHead> <TableHead>Classification</TableHead>{" "}
              <TableHead>Owner</TableHead> <TableHead>Location</TableHead>{" "}
              <TableHead>Status</TableHead> <TableHead>Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {assets?.map((asset) => {
              const TypeIcon = TYPE_ICONS[asset.type] || HardDrive;
              return (
                <TableRow key={asset.id} data-testid={`row-asset-${asset.id}`}>
                  {" "}
                  <TableCell className="font-medium">{asset.assetId}</TableCell>{" "}
                  <TableCell>{asset.name}</TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex items-center gap-1">
                      {" "}
                      <TypeIcon className="h-3 w-3 text-muted-foreground" /> {asset.type}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={CLASSIFICATION_COLORS[asset.classification] || ""}
                      data-testid={`badge-classification-asset-${asset.id}`}
                    >
                      {asset.classification}
                    </Badge>
                  </TableCell>{" "}
                  <TableCell>{asset.owner}</TableCell> <TableCell>{asset.location}</TableCell>{" "}
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={STATUS_COLORS[asset.status] || ""}
                      data-testid={`badge-status-asset-${asset.id}`}
                    >
                      {asset.status}
                    </Badge>
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex items-center gap-1">
                      {" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Edit"
                        onClick={() => handleEdit(asset)}
                        data-testid={`button-edit-asset-${asset.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Delete"
                        onClick={() => deleteMutation.mutate(asset.id)}
                        data-testid={`button-delete-asset-${asset.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>{" "}
                    </div>{" "}
                  </TableCell>{" "}
                </TableRow>
              );
            })}
            {(!assets || assets.length === 0) && (
              <TableRow>
                <TableCell colSpan={8} className="p-0">
                  {" "}
                  <CertificationEmptyState
                    title={certConfig?.emptyStateTitle ?? "No assets found"}
                    description={
                      certConfig?.emptyStateDescription ?? "Register your first information asset."
                    }
                    actionLabel="Add Asset"
                    onAction={() => {
                      setEditingItem(null);
                      setFormData(initialFormData);
                      setIsAddDialogOpen(true);
                    }}
                    steps={certConfig?.gettingStartedSteps}
                  />{" "}
                </TableCell>
              </TableRow>
            )}
          </TableBody>{" "}
        </Table>{" "}
      </Card>{" "}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        {" "}
        <DialogContent
          className="max-w-2xl max-h-[90vh] overflow-y-auto"
          data-testid="dialog-asset-form"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{editingItem ? "Edit Asset" : "Register New Asset"}</DialogTitle>{" "}
            <DialogDescription>
              Fill in the information asset details for the register.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Asset ID</Label>{" "}
              <Input
                value={formData.assetId}
                onChange={(e) => setFormData({ ...formData, assetId: e.target.value })}
                placeholder="ASSET-001"
                data-testid="input-asset-id"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Name</Label>{" "}
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Asset name"
                data-testid="input-name"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Type</Label>{" "}
              <Select
                value={formData.type}
                onValueChange={(v) => setFormData({ ...formData, type: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-type">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Hardware">Hardware</SelectItem>{" "}
                  <SelectItem value="Software">Software</SelectItem>{" "}
                  <SelectItem value="Data">Data</SelectItem>{" "}
                  <SelectItem value="People">People</SelectItem>{" "}
                  <SelectItem value="Network">Network</SelectItem>{" "}
                  <SelectItem value="Service">Service</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Classification</Label>{" "}
              <Select
                value={formData.classification}
                onValueChange={(v) => setFormData({ ...formData, classification: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-classification">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Public">Public</SelectItem>{" "}
                  <SelectItem value="Internal">Internal</SelectItem>{" "}
                  <SelectItem value="Confidential">Confidential</SelectItem>{" "}
                  <SelectItem value="Restricted">Restricted</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Owner</Label>{" "}
              <Input
                value={formData.owner}
                onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                placeholder="Asset owner"
                data-testid="input-owner"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Location</Label>{" "}
              <Input
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Physical/logical location"
                data-testid="input-location"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Status</Label>{" "}
              <Select
                value={formData.status}
                onValueChange={(v) => setFormData({ ...formData, status: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Active">Active</SelectItem>{" "}
                  <SelectItem value="Decommissioned">Decommissioned</SelectItem>{" "}
                  <SelectItem value="In Transit">In Transit</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Risk Level</Label>{" "}
              <Select
                value={formData.riskLevel}
                onValueChange={(v) => setFormData({ ...formData, riskLevel: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-risk-level">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Critical">Critical</SelectItem>{" "}
                  <SelectItem value="High">High</SelectItem>{" "}
                  <SelectItem value="Medium">Medium</SelectItem>{" "}
                  <SelectItem value="Low">Low</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Description</Label>{" "}
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the asset"
                rows={2}
                data-testid="input-description"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Value to Organization</Label>{" "}
              <Textarea
                value={formData.valueToOrganization}
                onChange={(e) => setFormData({ ...formData, valueToOrganization: e.target.value })}
                placeholder="Business value and importance"
                rows={2}
                data-testid="input-value"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Handling Requirements</Label>{" "}
              <Textarea
                value={formData.handlingRequirements}
                onChange={(e) => setFormData({ ...formData, handlingRequirements: e.target.value })}
                placeholder="Special handling procedures"
                rows={2}
                data-testid="input-handling"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setIsAddDialogOpen(false)}
              data-testid="button-cancel"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-submit"
            >
              {" "}
              {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
