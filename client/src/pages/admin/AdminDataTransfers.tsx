import { useState, useMemo, useEffect, useRef } from "react";
import { useSearch } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Download,
  Package,
  Clock,
  FileArchive,
  RefreshCw,
  XCircle,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  ArrowUpDown,
  BarChart3,
  Loader2,
  Send,
} from "lucide-react";

const DATA_CATEGORIES = [
  {
    key: "policies",
    label: "Policies & Governance",
    help: "All approved policies, procedures, and governance documents",
  },
  {
    key: "controls",
    label: "Security & Privacy Controls",
    help: "Control definitions, implementation status, and test results",
  },
  {
    key: "evidence",
    label: "Evidence Library",
    help: "Uploaded evidence files, screenshots, and attestations",
  },
  {
    key: "risk_assessments",
    label: "Risk Assessments",
    help: "Risk registers, impact assessments, and mitigation plans",
  },
  {
    key: "audit_findings",
    label: "Audit Findings",
    help: "Internal and external audit results and remediation tracking",
  },
  {
    key: "training_records",
    label: "Training Records",
    help: "Employee training completions, scores, and certifications",
  },
  {
    key: "dsar_history",
    label: "DSAR History",
    help: "Data subject access request logs and response records",
  },
  {
    key: "vendor_registry",
    label: "Vendor Management",
    help: "Third-party vendor assessments, contracts, and risk ratings",
  },
  {
    key: "data_inventory",
    label: "Data Inventory",
    help: "Records of all personal data collected, stored, and processed",
  },
  {
    key: "consent_records",
    label: "Consent Records",
    help: "User consent logs, preferences, and opt-in/opt-out history",
  },
  {
    key: "capa",
    label: "CAPA Register",
    help: "Corrective and preventive action items and their resolution",
  },
  {
    key: "bcdr",
    label: "Business Continuity",
    help: "Disaster recovery plans, backup records, and test results",
  },
  {
    key: "incidents",
    label: "Incident Register",
    help: "Security and privacy incident reports and response timelines",
  },
  {
    key: "privacy_controls",
    label: "Privacy Controls",
    help: "Privacy-specific controls, PIAs, and DPIAs",
  },
  {
    key: "assessments",
    label: "Compliance Assessments",
    help: "Framework compliance scores, gap analysis, and readiness checks",
  },
  {
    key: "documents",
    label: "Documents & Certificates",
    help: "Certificates, signed agreements, and regulatory filings",
  },
];

interface TenantExport {
  id: string;
  orgProfileId: string;
  requestedBy: string;
  requestedByRole?: string;
  status: string;
  categories: string[];
  totalRecords: number;
  fileSizeBytes: number;
  createdAt: string;
  expiresAt: string;
  downloadCount?: number;
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) return "\u2014";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "\u2014";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

function getStatusBadgeVariant(
  status: string,
): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "ready":
    case "downloaded":
      return "default";
    case "requested":
    case "aggregating":
    case "packaging":
      return "secondary";
    case "failed":
    case "expired":
      return "destructive";
    default:
      return "outline";
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case "requested":
      return "Requested";
    case "aggregating":
      return "Aggregating";
    case "packaging":
      return "Packaging";
    case "ready":
      return "Ready";
    case "downloaded":
      return "Downloaded";
    case "expired":
      return "Expired";
    case "failed":
      return "Failed";
    default:
      return status;
  }
}

function isInProgress(status: string): boolean {
  return ["requested", "aggregating", "packaging"].includes(status);
}

function isExpired(expiresAt: string): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt) < new Date();
}

export default function AdminDataTransfers() {
  const { toast } = useToast();
  const searchString = useSearch();
  const { deepLinkExportId, deepLinkTenantId } = useMemo(() => {
    const params = new URLSearchParams(searchString);
    return {
      deepLinkExportId: params.get("id") ?? undefined,
      deepLinkTenantId: params.get("tenantId") ?? undefined,
    };
  }, [searchString]);
  const [orgProfileId, setOrgProfileId] = useState(deepLinkTenantId ?? "");
  const [reason, setReason] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    DATA_CATEGORIES.map((c) => c.key),
  );

  const {
    data: exports,
    isLoading,
    isError,
  } = useQuery<TenantExport[]>({
    queryKey: ["/api/tenant-exports", "all"],
    queryFn: async () => {
      const res = await fetch("/api/tenant-exports?all=true");
      if (!res.ok) throw new Error("Failed to fetch exports");
      return res.json();
    },
    refetchInterval: (query) => {
      const data = query.state.data as TenantExport[] | undefined;
      if (data?.some((e) => isInProgress(e.status))) return 5000;
      return false;
    },
  });

  const visibleExports = useMemo(() => {
    if (!exports) return [] as TenantExport[];
    if (!deepLinkTenantId) return exports;
    return exports.filter((e) => e.orgProfileId === deepLinkTenantId);
  }, [exports, deepLinkTenantId]);

  const stats = useMemo(() => {
    if (!visibleExports.length) return { total: 0, active: 0, ready: 0, expiredFailed: 0 };
    return {
      total: visibleExports.length,
      active: visibleExports.filter((e) => isInProgress(e.status)).length,
      ready: visibleExports.filter((e) => e.status === "ready").length,
      expiredFailed: visibleExports.filter((e) => e.status === "expired" || e.status === "failed")
        .length,
    };
  }, [visibleExports]);

  // Scroll the deep-linked export row into view once present.
  const scrolledRef = useRef<string | null>(null);
  useEffect(() => {
    if (!deepLinkExportId || scrolledRef.current === deepLinkExportId) return;
    if (!visibleExports.some((e) => e.id === deepLinkExportId)) return;
    scrolledRef.current = deepLinkExportId;
    requestAnimationFrame(() => {
      const el = document.querySelector(`[data-testid="row-export-${deepLinkExportId}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }, [deepLinkExportId, visibleExports]);

  const hasInProgress = useMemo(
    () => visibleExports.some((e) => isInProgress(e.status)) ?? false,
    [visibleExports],
  );

  const createExportMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/tenant-exports", {
        orgProfileId,
        categories: selectedCategories,
        requestedByRole: "admin",
        reason,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tenant-exports", "all"] });
      setOrgProfileId("");
      setReason("");
      toast({
        title: "Transfer Initiated",
        description: "The data export has been initiated for the",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Transfer Failed",
        description: error?.message || "Failed to initiate data transfer.",
        variant: "destructive",
      });
    },
  });

  const cancelExportMutation = useMutation({
    mutationFn: async (exportId: string) => {
      return apiRequest("POST", `/api/tenant-exports/${exportId}/cancel`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tenant-exports", "all"] });
      toast({
        title: "Export Cancelled",
        description: "The export request cancelled.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to cancel export.",
        variant: "destructive",
      });
    },
  });

  const handleToggleCategory = (key: string) => {
    setSelectedCategories((prev) =>
      prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key],
    );
  };

  const handleSelectAll = () => {
    if (selectedCategories.length === DATA_CATEGORIES.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(DATA_CATEGORIES.map((c) => c.key));
    }
  };

  const handleDownload = (exportItem: TenantExport) => {
    window.open(`/api/tenant-exports/${exportItem.id}/download`, "_blank");
  };

  return (
    <div className="space-y-6">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">
          Tenant Data Transfers
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="text-page-description">
          Initiate, monitor, and manage data portability
        </p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-muted">
                {" "}
                <BarChart3 className="h-5 w-5 text-muted-foreground" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Total Exports</p>{" "}
                <p className="text-2xl font-semibold" data-testid="stat-total-exports">
                  {" "}
                  {isLoading ? <Skeleton className="h-8 w-12 inline-block" /> : stats.total}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-muted">
                {" "}
                <Loader2 className="h-5 w-5 text-muted-foreground" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Active Exports</p>{" "}
                <p className="text-2xl font-semibold" data-testid="stat-active-exports">
                  {" "}
                  {isLoading ? <Skeleton className="h-8 w-12 inline-block" /> : stats.active}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-muted">
                {" "}
                <Download className="h-5 w-5 text-muted-foreground" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Ready for Download</p>{" "}
                <p className="text-2xl font-semibold" data-testid="stat-ready-exports">
                  {" "}
                  {isLoading ? <Skeleton className="h-8 w-12 inline-block" /> : stats.ready}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-muted">
                {" "}
                <AlertCircle className="h-5 w-5 text-muted-foreground" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Expired / Failed</p>{" "}
                <p className="text-2xl font-semibold" data-testid="stat-expired-failed">
                  {" "}
                  {isLoading ? <Skeleton className="h-8 w-12 inline-block" /> : stats.expiredFailed}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2 flex-wrap">
            {" "}
            <Send className="h-5 w-5" /> Initiate Transfer
          </CardTitle>{" "}
          <CardDescription>Create a new data export for a specific</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="org-profile-id">Organization Profile ID</Label>{" "}
              <Input
                id="org-profile-id"
                placeholder="Enter orgProfileId"
                value={orgProfileId}
                onChange={(e) => setOrgProfileId(e.target.value)}
                data-testid="input-org-profile-id"
              />{" "}
              <p className="text-xs text-muted-foreground">
                The unique identifier for the tenant organization
              </p>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="reason">Reason for Transfer</Label>{" "}
              <Input
                id="reason"
                placeholder="e.g., Client offboarding, Regulatory request"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                data-testid="input-transfer-reason"
              />{" "}
            </div>{" "}
          </div>{" "}
          <div>
            {" "}
            <Label className="mb-2 block">Data Categories</Label>{" "}
            <div className="flex items-center gap-2 mb-2">
              {" "}
              <Checkbox
                id="admin-select-all"
                checked={selectedCategories.length === DATA_CATEGORIES.length}
                onCheckedChange={handleSelectAll}
                data-testid="checkbox-select-all"
              />{" "}
              <label htmlFor="admin-select-all" className="text-sm font-medium cursor-pointer">
                {" "}
                Select All ({selectedCategories.length}/{DATA_CATEGORIES.length})
              </label>{" "}
            </div>{" "}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {" "}
              {DATA_CATEGORIES.map((category) => (
                <div key={category.key} className="flex items-start gap-2">
                  {" "}
                  <Checkbox
                    id={`admin-cat-${category.key}`}
                    checked={selectedCategories.includes(category.key)}
                    onCheckedChange={() => handleToggleCategory(category.key)}
                    data-testid={`checkbox-category-${category.key}`}
                    className="mt-0.5"
                  />{" "}
                  <label htmlFor={`admin-cat-${category.key}`} className="cursor-pointer">
                    {" "}
                    <span className="text-sm font-medium block">{category.label}</span>{" "}
                    <span className="text-xs text-muted-foreground block">{category.help}</span>
                  </label>{" "}
                </div>
              ))}
            </div>{" "}
          </div>{" "}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4">
            {" "}
            <p className="text-sm text-muted-foreground flex items-start gap-2">
              {" "}
              <Info className="h-4 w-4 mt-0.5 shrink-0" /> Export will be generated in the
              background. Download link expires after 72 hours. All actions are audit-logged.
            </p>{" "}
            <Button
              onClick={() => createExportMutation.mutate()}
              disabled={
                createExportMutation.isPending ||
                !orgProfileId.trim() ||
                !reason.trim() ||
                selectedCategories.length === 0
              }
              data-testid="button-initiate-transfer"
            >
              {" "}
              <Package className="h-4 w-4 mr-2" />{" "}
              {createExportMutation.isPending ? "Initiating..." : "Initiate Data Transfer"}
            </Button>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            {" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2 flex-wrap">
                {" "}
                <FileArchive className="h-5 w-5" /> All Transfers
              </CardTitle>{" "}
              <CardDescription>
                {" "}
                {visibleExports.length} transfer{visibleExports.length !== 1 ? "s" : ""}{" "}
                {deepLinkTenantId ? "for the selected tenant" : "across all tenants"}
              </CardDescription>{" "}
            </div>{" "}
            {hasInProgress && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {" "}
                <RefreshCw className="h-4 w-4 animate-spin" /> Auto-refreshing...
              </div>
            )}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-4">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : visibleExports.length > 0 ? (
            <div className="overflow-x-auto">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Org ID</TableHead> <TableHead>Export ID</TableHead>{" "}
                    <TableHead>Requested By</TableHead> <TableHead>Role</TableHead>{" "}
                    <TableHead>Status</TableHead> <TableHead>Records</TableHead>{" "}
                    <TableHead>Size</TableHead>{" "}
                    <TableHead>
                      {" "}
                      <div className="flex items-center gap-1">
                        {" "}
                        Created
                        <ArrowUpDown className="h-3 w-3" />{" "}
                      </div>{" "}
                    </TableHead>{" "}
                    <TableHead>Expires</TableHead>{" "}
                    <TableHead className="text-right">Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {visibleExports.map((exportItem) => (
                    <TableRow
                      key={exportItem.id}
                      data-testid={`row-export-${exportItem.id}`}
                      className={
                        deepLinkExportId === exportItem.id
                          ? "bg-amber-500/10 ring-1 ring-amber-500"
                          : undefined
                      }
                    >
                      {" "}
                      <TableCell
                        className="font-mono text-sm"
                        data-testid={`text-org-id-${exportItem.id}`}
                      >
                        {" "}
                        {exportItem.orgProfileId
                          ? exportItem.orgProfileId.substring(0, 8) + "..."
                          : "\u2014"}
                      </TableCell>{" "}
                      <TableCell
                        className="font-mono text-sm"
                        data-testid={`text-export-id-${exportItem.id}`}
                      >
                        {" "}
                        {exportItem.id.substring(0, 8)}...
                      </TableCell>{" "}
                      <TableCell data-testid={`text-requested-by-${exportItem.id}`}>
                        {" "}
                        {exportItem.requestedBy || "\u2014"}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-role-${exportItem.id}`}>
                        {" "}
                        <Badge variant="outline" className="text-xs">
                          {" "}
                          {exportItem.requestedByRole || "tenant"}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant={getStatusBadgeVariant(exportItem.status)}
                          data-testid={`badge-status-${exportItem.id}`}
                        >
                          {" "}
                          {exportItem.status === "ready" && (
                            <CheckCircle className="h-3 w-3 mr-1" />
                          )}
                          {exportItem.status === "downloaded" && (
                            <Download className="h-3 w-3 mr-1" />
                          )}
                          {exportItem.status === "failed" && <XCircle className="h-3 w-3 mr-1" />}
                          {exportItem.status === "expired" && (
                            <AlertCircle className="h-3 w-3 mr-1" />
                          )}
                          {isInProgress(exportItem.status) && (
                            <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                          )}
                          {getStatusLabel(exportItem.status)}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="text-sm" data-testid={`text-records-${exportItem.id}`}>
                        {" "}
                        {exportItem.totalRecords?.toLocaleString() || "\u2014"}
                      </TableCell>{" "}
                      <TableCell className="text-sm" data-testid={`text-filesize-${exportItem.id}`}>
                        {" "}
                        {formatFileSize(exportItem.fileSizeBytes)}
                      </TableCell>{" "}
                      <TableCell className="text-sm text-muted-foreground">
                        {" "}
                        {formatDate(exportItem.createdAt)}
                      </TableCell>{" "}
                      <TableCell className="text-sm text-muted-foreground">
                        {" "}
                        {exportItem.expiresAt ? formatDate(exportItem.expiresAt) : "\u2014"}
                      </TableCell>{" "}
                      <TableCell className="text-right">
                        {" "}
                        <div className="flex justify-end gap-1">
                          {" "}
                          {(exportItem.status === "ready" || exportItem.status === "downloaded") &&
                            !isExpired(exportItem.expiresAt) && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDownload(exportItem)}
                                data-testid={`button-download-${exportItem.id}`}
                              >
                                {" "}
                                <Download className="h-4 w-4 mr-1" /> Download
                              </Button>
                            )}
                          {isInProgress(exportItem.status) && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => cancelExportMutation.mutate(exportItem.id)}
                              disabled={cancelExportMutation.isPending}
                              data-testid={`button-cancel-${exportItem.id}`}
                            >
                              {" "}
                              <XCircle className="h-4 w-4 mr-1" /> Cancel
                            </Button>
                          )}
                          {exportItem.status === "ready" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => cancelExportMutation.mutate(exportItem.id)}
                              disabled={cancelExportMutation.isPending}
                              data-testid={`button-expire-${exportItem.id}`}
                            >
                              {" "}
                              <Clock className="h-4 w-4 mr-1" /> Expire
                            </Button>
                          )}
                        </div>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground" data-testid="text-empty-state">
              {" "}
              <FileArchive className="h-12 w-12 mx-auto mb-4 opacity-30" />{" "}
              <p>No data transfers have been initiated yet.</p>{" "}
              <p className="text-sm mt-1">
                {" "}
                Use the form above to initiate a new tenant data export.
              </p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
