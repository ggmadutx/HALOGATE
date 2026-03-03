import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Download, Package, Clock, Shield, FileArchive, RefreshCw, XCircle, CheckCircle, AlertCircle, Info } from "lucide-react";

const DATA_CATEGORIES = [
  { key: "policies", label: "Policies & Governance" },
  { key: "controls", label: "Security & Privacy Controls" },
  { key: "evidence", label: "Evidence Library" },
  { key: "risk_assessments", label: "Risk Assessments" },
  { key: "audit_findings", label: "Audit Findings" },
  { key: "training_records", label: "Training Records" },
  { key: "dsar_history", label: "DSAR History" },
  { key: "vendor_registry", label: "Vendor Management" },
  { key: "data_inventory", label: "Data Inventory" },
  { key: "consent_records", label: "Consent Records" },
  { key: "capa", label: "CAPA Register" },
  { key: "bcdr", label: "Business Continuity" },
  { key: "incidents", label: "Incident Register" },
  { key: "privacy_controls", label: "Privacy Controls" },
  { key: "assessments", label: "Compliance Assessments" },
  { key: "documents", label: "Documents & Certificates" },
];

interface TenantExport {
  id: string;
  orgProfileId: string;
  requestedBy: string;
  status: string;
  categories: string[];
  totalRecords: number;
  fileSizeBytes: number;
  createdAt: string;
  expiresAt: string;
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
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

function getStatusBadgeVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "ready":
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
    case "requested": return "Requested";
    case "aggregating": return "Aggregating";
    case "packaging": return "Packaging";
    case "ready": return "Ready";
    case "downloaded": return "Downloaded";
    case "expired": return "Expired";
    case "failed": return "Failed";
    default: return status;
  }
}

function isExpired(expiresAt: string): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt) < new Date();
}

function isInProgress(status: string): boolean {
  return ["requested", "aggregating", "packaging"].includes(status);
}

export default function DataPortability() {
  const { user } = useAuth();
  const { toast } = useToast();
  const orgProfileId = user?.orgProfileId;
  const [selectedCategories, setSelectedCategories] = useState<string[]>(DATA_CATEGORIES.map(c => c.key));

  const { data: exports, isLoading } = useQuery<TenantExport[]>({
    queryKey: ["/api/tenant-exports", orgProfileId],
    enabled: !!orgProfileId,
    refetchInterval: (query) => {
      const data = query.state.data as TenantExport[] | undefined;
      if (data?.some((e) => isInProgress(e.status))) return 5000;
      return false;
    },
  });

  const hasInProgress = useMemo(
    () => exports?.some((e) => isInProgress(e.status)) ?? false,
    [exports]
  );

  const createExportMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/tenant-exports", {
        orgProfileId,
        categories: selectedCategories,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tenant-exports", orgProfileId] });
      toast({
        title: "Export Requested",
        description: "Your data export is being generated. This typically takes 1-5 minutes.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Export Failed",
        description: error?.message || "Failed to request data export.",
        variant: "destructive",
      });
    },
  });

  const cancelExportMutation = useMutation({
    mutationFn: async (exportId: string) => {
      return apiRequest("POST", `/api/tenant-exports/${exportId}/cancel`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tenant-exports", orgProfileId] });
      toast({
        title: "Export Cancelled",
        description: "The export request has been cancelled.",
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
      prev.includes(key)
        ? prev.filter((c) => c !== key)
        : [...prev, key]
    );
  };

  const handleSelectAll = () => {
    if (selectedCategories.length === DATA_CATEGORIES.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(DATA_CATEGORIES.map(c => c.key));
    }
  };

  const handleDownload = (exportItem: TenantExport) => {
    window.open(`/api/tenant-exports/${exportItem.id}/download`, "_blank");
  };

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        className="mb-4"
        segments={[
          { label: "Privacy", href: "/privacy-ops" },
          { label: "Data Portability", href: "/data-portability" },
        ]}
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="text-page-title">Data Portability</h1>
          <p className="text-muted-foreground mt-1" data-testid="text-page-description">
            Request and download your organization's complete data export. All data is packaged in machine-readable formats (JSON/CSV) for regulatory compliance and portability.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 flex-wrap">
            <Package className="h-5 w-5" />
            Request New Export
          </CardTitle>
          <CardDescription>
            Select the data categories you want to include in your export package.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Checkbox
              id="select-all"
              checked={selectedCategories.length === DATA_CATEGORIES.length}
              onCheckedChange={handleSelectAll}
              data-testid="checkbox-select-all"
            />
            <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
              Select All ({selectedCategories.length}/{DATA_CATEGORIES.length})
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {DATA_CATEGORIES.map((category) => (
              <div key={category.key} className="flex items-center gap-2">
                <Checkbox
                  id={`cat-${category.key}`}
                  checked={selectedCategories.includes(category.key)}
                  onCheckedChange={() => handleToggleCategory(category.key)}
                  data-testid={`checkbox-category-${category.key}`}
                />
                <label htmlFor={`cat-${category.key}`} className="text-sm cursor-pointer">
                  {category.label}
                </label>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4">
            <p className="text-sm text-muted-foreground flex items-start gap-2">
              <Info className="h-4 w-4 mt-0.5 shrink-0" />
              Your export will be generated in the background. This typically takes 1-5 minutes depending on data volume. The download link will expire after 72 hours.
            </p>
            <Button
              onClick={() => createExportMutation.mutate()}
              disabled={createExportMutation.isPending || selectedCategories.length === 0}
              data-testid="button-request-export"
            >
              <Download className="h-4 w-4 mr-2" />
              {createExportMutation.isPending ? "Requesting..." : "Request Data Export"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <CardTitle className="flex items-center gap-2 flex-wrap">
                <FileArchive className="h-5 w-5" />
                Export History
              </CardTitle>
              <CardDescription>
                {exports?.length || 0} export{(exports?.length || 0) !== 1 ? "s" : ""} found
              </CardDescription>
            </div>
            {hasInProgress && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <RefreshCw className="h-4 w-4 animate-spin" />
                Auto-refreshing...
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : exports && exports.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Export ID</TableHead>
                    <TableHead>Requested By</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Categories</TableHead>
                    <TableHead>Records</TableHead>
                    <TableHead>File Size</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exports.map((exportItem) => (
                    <TableRow key={exportItem.id} data-testid={`row-export-${exportItem.id}`}>
                      <TableCell className="font-mono text-sm" data-testid={`text-export-id-${exportItem.id}`}>
                        {exportItem.id.substring(0, 8)}...
                      </TableCell>
                      <TableCell data-testid={`text-requested-by-${exportItem.id}`}>
                        {exportItem.requestedBy || "—"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={getStatusBadgeVariant(exportItem.status)}
                          data-testid={`badge-status-${exportItem.id}`}
                        >
                          {exportItem.status === "ready" && <CheckCircle className="h-3 w-3 mr-1" />}
                          {exportItem.status === "failed" && <XCircle className="h-3 w-3 mr-1" />}
                          {exportItem.status === "expired" && <AlertCircle className="h-3 w-3 mr-1" />}
                          {isInProgress(exportItem.status) && <RefreshCw className="h-3 w-3 mr-1 animate-spin" />}
                          {getStatusLabel(exportItem.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {exportItem.categories?.length || 0} categories
                      </TableCell>
                      <TableCell className="text-sm" data-testid={`text-records-${exportItem.id}`}>
                        {exportItem.totalRecords?.toLocaleString() || "—"}
                      </TableCell>
                      <TableCell className="text-sm" data-testid={`text-filesize-${exportItem.id}`}>
                        {formatFileSize(exportItem.fileSizeBytes)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(exportItem.createdAt)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {exportItem.expiresAt ? formatDate(exportItem.expiresAt) : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {exportItem.status === "ready" && !isExpired(exportItem.expiresAt) && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDownload(exportItem)}
                              data-testid={`button-download-${exportItem.id}`}
                            >
                              <Download className="h-4 w-4 mr-1" />
                              Download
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
                              <XCircle className="h-4 w-4 mr-1" />
                              Cancel
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground" data-testid="text-empty-state">
              <FileArchive className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p>No data exports have been requested yet.</p>
              <p className="text-sm mt-1">
                Use the form above to request your first data export.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 flex-wrap">
            <Shield className="h-5 w-5" />
            Data Portability Rights
          </CardTitle>
          <CardDescription>
            Understanding your data portability entitlements under applicable regulations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold flex items-center gap-2 flex-wrap">
                <CheckCircle className="h-4 w-4 text-green-600" />
                GDPR Article 20 - Right to Data Portability
              </h3>
              <p className="text-sm text-muted-foreground">
                Data subjects have the right to receive their personal data in a structured, commonly used, and machine-readable format. This export tool provides your organization's data in JSON and CSV formats to fulfill portability requests and facilitate platform migration.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold flex items-center gap-2 flex-wrap">
                <CheckCircle className="h-4 w-4 text-green-600" />
                DORA Exit Strategy Requirements
              </h3>
              <p className="text-sm text-muted-foreground">
                Under DORA (Digital Operational Resilience Act), financial entities must ensure ICT third-party service providers support orderly exit strategies. This includes complete data export capabilities to prevent vendor lock-in and ensure business continuity during provider transitions.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2 p-3 rounded-md bg-muted/50">
            <Clock className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
            <p className="text-sm text-muted-foreground" data-testid="text-retention-notice">
              Completed exports are retained for 72 hours before automatic deletion. Please download your export within this timeframe. For compliance purposes, all export requests are logged in the audit trail.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
