import { useState, useEffect, useMemo, useCallback } from "react";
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
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  FileText,
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Pencil,
  Trash2,
  ArrowLeft,
  Download,
  Layers,
  BarChart3,
  Link2,
  Eye,
  GaugeCircle,
} from "lucide-react";

interface SoAVersion {
  id: string;
  version: string;
  standard?: string;
  framework?: string;
  name?: string;
  status: string;
  totalControls: number;
  applicableCount: number;
  createdAt: string;
}

interface ControlEntry {
  id: number;
  soaId: number;
  controlId: string;
  controlTitle: string;
  applicability: string;
  justification: string;
  implementationStatus: string;
  evidenceCount?: number;
}

interface EvidenceItem {
  id: number;
  name: string;
  type: string;
  uploadedAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  Draft: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Active: "bg-green-500/10 text-green-700 dark:text-green-400",
  Superseded: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
};

const APPLICABILITY_COLORS: Record<string, string> = {
  Applicable: "bg-green-500/10 text-green-700 dark:text-green-400",
  "Not Applicable": "bg-red-500/10 text-red-700 dark:text-red-400",
  "Partially Applicable": "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
};

const IMPLEMENTATION_COLORS: Record<string, string> = {
  Implemented: "bg-green-500/10 text-green-700 dark:text-green-400",
  "In Progress": "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  Planned: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  "Not Implemented": "bg-red-500/10 text-red-700 dark:text-red-400",
};

const ISO_27701_CONTROLS = [
  { controlId: "A.7.2.1", controlTitle: "Identify and document purpose" },
  { controlId: "A.7.2.2", controlTitle: "Identify lawful basis" },
  { controlId: "A.7.2.3", controlTitle: "Determine when and how consent is to be obtained" },
  { controlId: "A.7.2.4", controlTitle: "Obtain and record consent" },
  { controlId: "A.7.2.5", controlTitle: "Privacy impact assessment" },
  { controlId: "A.7.2.6", controlTitle: "Contracts with PII processors" },
  { controlId: "A.7.2.7", controlTitle: "Joint PII controller" },
  { controlId: "A.7.2.8", controlTitle: "Records related to processing PII" },
  { controlId: "A.7.3.1", controlTitle: "Obligations to PII principals" },
  { controlId: "A.7.3.2", controlTitle: "Determining information for PII principals" },
  { controlId: "A.7.3.3", controlTitle: "information to PII principals" },
  { controlId: "A.7.3.4", controlTitle: "mechanism to modify or withdraw consent" },
  { controlId: "A.7.3.5", controlTitle: "mechanism to object to PII processing" },
  { controlId: "A.7.3.6", controlTitle: "Access, correction and/or erasure" },
  { controlId: "A.7.3.7", controlTitle: "PII controllers' obligations to inform third parties" },
  { controlId: "A.7.3.8", controlTitle: "copy of PII processed" },
  { controlId: "A.7.3.9", controlTitle: "Handling requests" },
  { controlId: "A.7.3.10", controlTitle: "Automated decision making" },
  { controlId: "A.7.4.1", controlTitle: "Limit collection" },
  { controlId: "A.7.4.2", controlTitle: "Limit processing" },
  { controlId: "A.7.4.3", controlTitle: "Accuracy and quality" },
  { controlId: "A.7.4.4", controlTitle: "PII minimization objectives" },
  {
    controlId: "A.7.4.5",
    controlTitle: "PII de-identification and deletion at the end of processing",
  },
  { controlId: "A.7.4.6", controlTitle: "Temporary files" },
  { controlId: "A.7.4.7", controlTitle: "Retention" },
  { controlId: "A.7.4.8", controlTitle: "Disposal" },
  { controlId: "A.7.4.9", controlTitle: "PII transmission controls" },
  { controlId: "A.7.5.1", controlTitle: "Identify basis for PII transfer between jurisdictions" },
  {
    controlId: "A.7.5.2",
    controlTitle: "Countries and international organizations to which PII can be transferred",
  },
  { controlId: "A.7.5.3", controlTitle: "Records of transfer of PII" },
  { controlId: "A.7.5.4", controlTitle: "Records of PII disclosure to third parties" },
  { controlId: "B.8.2.1", controlTitle: "Customer agreement" },
  { controlId: "B.8.2.2", controlTitle: "Organization's purposes" },
  { controlId: "B.8.2.3", controlTitle: "Marketing and advertising use" },
  { controlId: "B.8.2.4", controlTitle: "Infringing instruction" },
  { controlId: "B.8.2.5", controlTitle: "Customer obligations" },
  { controlId: "B.8.2.6", controlTitle: "Records related to processing PII" },
  { controlId: "B.8.3.1", controlTitle: "Obligations to PII principals" },
  { controlId: "B.8.4.1", controlTitle: "Temporary files" },
  { controlId: "B.8.4.2", controlTitle: "Return, transfer or disposal of PII" },
  { controlId: "B.8.4.3", controlTitle: "PII transmission controls" },
  { controlId: "B.8.5.1", controlTitle: "Basis for PII transfer between jurisdictions" },
  {
    controlId: "B.8.5.2",
    controlTitle: "Countries and international organizations to which PII can be transferred",
  },
  { controlId: "B.8.5.3", controlTitle: "Records of PII disclosure to third parties" },
  { controlId: "B.8.5.4", controlTitle: "Notification of PII disclosure requests" },
  { controlId: "B.8.5.5", controlTitle: "Legally binding PII disclosures" },
  { controlId: "B.8.5.6", controlTitle: "Disclosure of subcontractors used to process PII" },
  { controlId: "B.8.5.7", controlTitle: "Engagement of a subcontractor to process PII" },
  { controlId: "B.8.5.8", controlTitle: "Change of subcontractor to process PII" },
];

function getReadinessLevel(percentage: number): { label: string; color: string } {
  if (percentage >= 90)
    return { label: "Audit Ready", color: "text-green-600 dark:text-green-400" };
  if (percentage >= 70) return { label: "Near Ready", color: "text-blue-600 dark:text-blue-400" };
  if (percentage >= 40)
    return { label: "In Progress", color: "text-yellow-600 dark:text-yellow-400" };
  return { label: "Early Stage", color: "text-red-600 dark:text-red-400" };
}

export function StatementOfApplicabilityTab() {
  return <StatementOfApplicabilityContent showHeader={false} />;
}

export default function StatementOfApplicability() {
  return <StatementOfApplicabilityContent />;
}

function StatementOfApplicabilityContent({ showHeader = true }: { showHeader?: boolean }) {
  const [selectedTab, setSelectedTab] = useState("versions");
  const [standardFilter, setStandardFilter] = useState<"all" | "iso27001" | "iso27701">("all");
  const [selectedSoA, setSelectedSoA] = useState<SoAVersion | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isControlDialogOpen, setIsControlDialogOpen] = useState(false);
  const [isEvidenceDialogOpen, setIsEvidenceDialogOpen] = useState(false);
  const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SoAVersion | null>(null);
  const [editingControl, setEditingControl] = useState<ControlEntry | null>(null);
  const [selectedControlForEvidence, setSelectedControlForEvidence] = useState<ControlEntry | null>(
    null,
  );
  const [selectedControlIds, setSelectedControlIds] = useState<Set<number>>(new Set());
  const [bulkAction, setBulkAction] = useState({ applicability: "", implementationStatus: "" });
  const [formData, setFormData] = useState({
    version: "",
    standard: "ISO 27001:2022",
    status: "Draft",
  });
  const [controlFormData, setControlFormData] = useState({
    controlId: "",
    controlTitle: "",
    applicability: "Applicable",
    justification: "",
    implementationStatus: "Planned",
  });
  const { toast } = useToast();

  const {
    data: soaVersions,
    isLoading,
    isError,
  } = useQuery<SoAVersion[]>({ queryKey: ["/api/soa"] });

  const {
    data: controlEntries,
    isLoading: controlsLoading,
    isError: controlsError,
  } = useQuery<ControlEntry[]>({
    queryKey: ["/api/soa", selectedSoA?.id, "controls"],
    enabled: !!selectedSoA,
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/soa/seed"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/soa"] }),
  });

  useEffect(() => {
    if (soaVersions && soaVersions.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [soaVersions]);

  const createMutation = useMutation({
    mutationFn: (data: typeof formData) => apiRequest("POST", "/api/soa", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/soa"] });
      setIsAddDialogOpen(false);
      setFormData({ version: "", standard: "ISO 27001:2022", status: "Draft" });
      toast({ title: "SoA version created successfully" });
    },
    onError: () => toast({ title: "Failed to create SoA version", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: (data: typeof formData & { id: number }) =>
      apiRequest("PATCH", `/api/soa/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/soa"] });
      setIsAddDialogOpen(false);
      setEditingItem(null);
      toast({ title: "SoA version updated successfully" });
    },
    onError: () => toast({ title: "Failed to update SoA version", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/soa/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/soa"] });
      toast({ title: "SoA version deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete SoA version", variant: "destructive" }),
  });

  const createControlMutation = useMutation({
    mutationFn: (data: typeof controlFormData) =>
      apiRequest("POST", `/api/soa/${selectedSoA?.id}/controls`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/soa", selectedSoA?.id, "controls"] });
      setIsControlDialogOpen(false);
      setControlFormData({
        controlId: "",
        controlTitle: "",
        applicability: "Applicable",
        justification: "",
        implementationStatus: "Planned",
      });
      toast({ title: "Control entry added successfully" });
    },
    onError: () => toast({ title: "Failed to add control entry", variant: "destructive" }),
  });

  const updateControlMutation = useMutation({
    mutationFn: (data: typeof controlFormData & { id: number }) =>
      apiRequest("PATCH", `/api/soa/${selectedSoA?.id}/controls/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/soa", selectedSoA?.id, "controls"] });
      setIsControlDialogOpen(false);
      setEditingControl(null);
      toast({ title: "Control entry updated successfully" });
    },
    onError: () => toast({ title: "Failed to update control entry", variant: "destructive" }),
  });

  const deleteControlMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/soa/${selectedSoA?.id}/controls/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/soa", selectedSoA?.id, "controls"] });
      toast({ title: "Control entry deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete control entry", variant: "destructive" }),
  });

  const handleEdit = (item: SoAVersion) => {
    setEditingItem(item);
    setFormData({
      version: item.version,
      standard: item.standard || item.framework || item.name || "",
      status: item.status,
    });
    setIsAddDialogOpen(true);
  };

  const handleEditControl = (entry: ControlEntry) => {
    setEditingControl(entry);
    setControlFormData({
      controlId: entry.controlId,
      controlTitle: entry.controlTitle,
      applicability: entry.applicability,
      justification: entry.justification,
      implementationStatus: entry.implementationStatus,
    });
    setIsControlDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editingItem) {
      updateMutation.mutate({ ...formData, id: editingItem.id });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleSubmitControl = () => {
    if (editingControl) {
      updateControlMutation.mutate({ ...controlFormData, id: editingControl.id });
    } else {
      createControlMutation.mutate(controlFormData);
    }
  };

  const toggleControlSelection = useCallback((id: number) => {
    setSelectedControlIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAllControls = useCallback(() => {
    if (!controlEntries) return;
    setSelectedControlIds((prev) => {
      if (prev.size === controlEntries.length) return new Set();
      return new Set(controlEntries.map((c) => c.id));
    });
  }, [controlEntries]);

  const handleBulkApply = async () => {
    if (selectedControlIds.size === 0) return;
    const updates: Promise<unknown>[] = [];
    for (const id of selectedControlIds) {
      const entry = controlEntries?.find((c) => c.id === id);
      if (!entry) continue;
      const payload: Record<string, string> = {};
      if (bulkAction.applicability) payload.applicability = bulkAction.applicability;
      if (bulkAction.implementationStatus)
        payload.implementationStatus = bulkAction.implementationStatus;
      if (Object.keys(payload).length === 0) continue;
      updates.push(
        apiRequest("PATCH", `/api/soa/${selectedSoA?.id}/controls/${id}`, {
          controlId: entry.controlId,
          controlTitle: entry.controlTitle,
          applicability: payload.applicability || entry.applicability,
          justification: entry.justification,
          implementationStatus: payload.implementationStatus || entry.implementationStatus,
        }),
      );
    }
    try {
      await Promise.all(updates);
      queryClient.invalidateQueries({ queryKey: ["/api/soa", selectedSoA?.id, "controls"] });
      setSelectedControlIds(new Set());
      setIsBulkDialogOpen(false);
      setBulkAction({ applicability: "", implementationStatus: "" });
      toast({ title: `Bulk update applied to ${updates.length} controls` });
    } catch {
      toast({ title: "Some bulk updates failed", variant: "destructive" });
    }
  };

  const handleViewEvidence = (entry: ControlEntry) => {
    setSelectedControlForEvidence(entry);
    setIsEvidenceDialogOpen(true);
  };

  const filteredVersions = useMemo(() => {
    if (!soaVersions) return [];
    if (standardFilter === "all") return soaVersions;
    const getStandard = (s: SoAVersion) => s.standard || s.framework || s.name || "";
    if (standardFilter === "iso27001")
      return soaVersions.filter((s) => getStandard(s).includes("27001"));
    if (standardFilter === "iso27701")
      return soaVersions.filter((s) => getStandard(s).includes("27701"));
    return soaVersions;
  }, [soaVersions, standardFilter]);

  const allControls = useMemo(() => {
    if (!soaVersions) return [];
    return controlEntries || [];
  }, [soaVersions, controlEntries]);

  const globalStats = useMemo(() => {
    const versions = soaVersions || [];
    const totalControls = versions.reduce((acc, s) => acc + (s.totalControls || 0), 0);
    const applicableControls = versions.reduce((acc, s) => acc + (s.applicableCount || 0), 0);
    const excludedControls = totalControls - applicableControls;

    const currentControls = controlEntries || [];
    const implementedCount = currentControls.filter(
      (c) => c.implementationStatus === "Implemented",
    ).length;
    const totalCurrentControls = currentControls.length;
    const completionPct =
      totalCurrentControls > 0 ? Math.round((implementedCount / totalCurrentControls) * 100) : 0;

    const getStd = (s: SoAVersion) => s.standard || s.framework || s.name || "";
    const iso27001Versions = versions.filter((s) => getStd(s).includes("27001"));
    const iso27701Versions = versions.filter((s) => getStd(s).includes("27701"));
    const iso27001Controls = iso27001Versions.reduce((acc, s) => acc + (s.totalControls || 0), 0);
    const iso27701Controls = iso27701Versions.reduce((acc, s) => acc + (s.totalControls || 0), 0);

    const readinessPct =
      totalControls > 0 ? Math.round((applicableControls / totalControls) * 100) : 0;
    const readiness = getReadinessLevel(completionPct);

    return {
      totalControls,
      applicableControls,
      excludedControls,
      completionPct,
      implementedCount,
      totalCurrentControls,
      iso27001Controls,
      iso27701Controls,
      readinessPct,
      readiness,
    };
  }, [soaVersions, controlEntries]);

  const handleExportJSON = () => {
    const exportData = {
      exportDate: new Date().toISOString(),
      versions: soaVersions || [],
      controls: controlEntries || [],
      statistics: globalStats,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `soa-export-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "SoA exported as JSON" });
  };

  const handleExportCSV = () => {
    const controls = controlEntries || [];
    const headers = [
      "Control ID",
      "Control Title",
      "Applicability",
      "Justification",
      "Implementation Status",
      "SoA Version",
    ];
    const rows = controls.map((c) => {
      const version = soaVersions?.find((v) => v.id === c.soaId);
      return [
        c.controlId,
        `"${c.controlTitle.replace(/"/g, '""')}"`,
        c.applicability,
        `"${c.justification.replace(/"/g, '""')}"`,
        c.implementationStatus,
        version?.version || "",
      ].join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `soa-export-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "SoA exported as CSV" });
  };

  const certConfig = getCertificationConfig("statement-of-applicability");

  const totalVersions = soaVersions?.length || 0;
  const activeVersions = soaVersions?.filter((s) => s.status === "Active").length || 0;
  const draftVersions = soaVersions?.filter((s) => s.status === "Draft").length || 0;
  const avgApplicable = soaVersions?.length
    ? Math.round(
        soaVersions.reduce(
          (acc, s) => acc + (s.totalControls > 0 ? (s.applicableCount / s.totalControls) * 100 : 0),
          0,
        ) / soaVersions.length,
      )
    : 0;

  const mockEvidenceData: EvidenceItem[] = selectedControlForEvidence
    ? [
        {
          id: 1,
          name: `${selectedControlForEvidence.controlId}-policy.pdf`,
          type: "Policy Document",
          uploadedAt: "2026-01-15",
        },
        {
          id: 2,
          name: `${selectedControlForEvidence.controlId}-screenshot.png`,
          type: "Screenshot",
          uploadedAt: "2026-02-01",
        },
        {
          id: 3,
          name: `${selectedControlForEvidence.controlId}-audit-log.csv`,
          type: "Audit Log",
          uploadedAt: "2026-02-10",
        },
      ]
    : [];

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
                ? (soaVersions?.length ?? 0) > 0
                : i === 1
                  ? (soaVersions?.length ?? 0) > 0
                  : i === 2
                    ? (soaVersions?.some((s) => s.applicableCount > 0) ?? false)
                    : i === 3
                      ? (soaVersions?.some((s) => s.status === "Active") ?? false)
                      : i === 4
                        ? (soaVersions?.length ?? 0) > 1
                        : false,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={soaVersions?.length ?? 0}
        />
      )}
      {showHeader && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          {" "}
          <div className="flex flex-col gap-2">
            {" "}
            <h1 className="text-2xl font-semibold" data-testid="page-title">
              Statement of Applicability
            </h1>{" "}
            <p className="text-muted-foreground">Manage ISO 27001 & ISO 27701 Annex A</p>{" "}
          </div>{" "}
          <div className="flex flex-wrap items-center gap-2">
            {" "}
            <Button variant="outline" onClick={handleExportJSON} data-testid="button-export-json">
              {" "}
              <Download className="h-4 w-4 mr-2" />
              Export JSON
            </Button>{" "}
            <Button variant="outline" onClick={handleExportCSV} data-testid="button-export-csv">
              {" "}
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>{" "}
          </div>{" "}
        </div>
      )}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4"
        data-testid="statistics-bar"
      >
        {" "}
        <Card data-testid="card-total-controls">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Controls</CardTitle>{" "}
            <Layers className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="stat-total-controls">
              {globalStats.totalControls}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1">
              27001: {globalStats.iso27001Controls} | 27701: {globalStats.iso27701Controls}
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-applicable-controls">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Applicable</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-green-600 dark:text-green-400"
              data-testid="stat-applicable"
            >
              {globalStats.applicableControls}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-excluded-controls">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Excluded</CardTitle>{" "}
            <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-red-600 dark:text-red-400"
              data-testid="stat-excluded"
            >
              {globalStats.excludedControls}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-completion">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Implementation</CardTitle>{" "}
            <BarChart3 className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="stat-completion">
              {globalStats.completionPct}%
            </div>{" "}
            <Progress
              value={globalStats.completionPct}
              className="mt-2 h-2"
              data-testid="progress-completion"
            />{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-readiness">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Readiness</CardTitle>{" "}
            <GaugeCircle className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className={`text-2xl font-bold ${globalStats.readiness.color}`}
              data-testid="stat-readiness"
            >
              {globalStats.readiness.label}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-total-versions">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Versions</CardTitle>{" "}
            <FileText className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="stat-total-soa">
              {totalVersions}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1">
              Active: {activeVersions} | Draft: {draftVersions}
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs
        value={selectedTab}
        onValueChange={(v) => {
          setSelectedTab(v);
          setSelectedControlIds(new Set());
        }}
        className="space-y-4"
      >
        {" "}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {" "}
          <TabsList>
            {" "}
            <TabsTrigger value="versions" data-testid="tab-versions">
              SoA Versions
            </TabsTrigger>{" "}
            <TabsTrigger value="controls" data-testid="tab-controls" disabled={!selectedSoA}>
              {" "}
              Control Entries {selectedSoA ? `(${selectedSoA.version})` : ""}
            </TabsTrigger>{" "}
            <TabsTrigger value="iso27001" data-testid="tab-iso27001">
              ISO 27001:2022
            </TabsTrigger>{" "}
            <TabsTrigger value="iso27701" data-testid="tab-iso27701">
              ISO 27701:2019
            </TabsTrigger>{" "}
            <TabsTrigger value="combined" data-testid="tab-combined">
              Combined View
            </TabsTrigger>{" "}
          </TabsList>{" "}
          {selectedTab === "versions" && (
            <div className="flex flex-wrap items-center gap-2">
              {" "}
              <Select
                value={standardFilter}
                onValueChange={(v) => setStandardFilter(v as typeof standardFilter)}
              >
                {" "}
                <SelectTrigger className="w-[180px]" data-testid="select-filter-standard">
                  {" "}
                  <SelectValue placeholder="Filter by standard" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Standards</SelectItem>{" "}
                  <SelectItem value="iso27001">ISO 27001</SelectItem>{" "}
                  <SelectItem value="iso27701">ISO 27701</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
              <Button
                onClick={() => {
                  setEditingItem(null);
                  setFormData({ version: "", standard: "ISO 27001:2022", status: "Draft" });
                  setIsAddDialogOpen(true);
                }}
                data-testid="button-add-soa"
              >
                {" "}
                <Plus className="h-4 w-4 mr-2" />
                Add SoA Version
              </Button>{" "}
            </div>
          )}
          {selectedTab === "controls" && selectedSoA && (
            <div className="flex flex-wrap items-center gap-2">
              {" "}
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedSoA(null);
                  setSelectedTab("versions");
                }}
                data-testid="button-back-versions"
              >
                {" "}
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>{" "}
              {selectedControlIds.size > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setIsBulkDialogOpen(true)}
                  data-testid="button-bulk-action"
                >
                  {" "}
                  <Layers className="h-4 w-4 mr-2" />
                  Bulk Action ({selectedControlIds.size})
                </Button>
              )}
              <Button
                onClick={() => {
                  setEditingControl(null);
                  setControlFormData({
                    controlId: "",
                    controlTitle: "",
                    applicability: "Applicable",
                    justification: "",
                    implementationStatus: "Planned",
                  });
                  setIsControlDialogOpen(true);
                }}
                data-testid="button-add-control"
              >
                {" "}
                <Plus className="h-4 w-4 mr-2" />
                Add Control
              </Button>{" "}
            </div>
          )}
        </div>{" "}
        <TabsContent value="versions">
          {" "}
          <Card>
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Version</TableHead> <TableHead>Standard</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Total Controls</TableHead>{" "}
                  <TableHead>Applicable %</TableHead> <TableHead>Created</TableHead>{" "}
                  <TableHead>Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {filteredVersions.map((soa) => (
                  <TableRow key={soa.id} data-testid={`row-soa-${soa.id}`}>
                    {" "}
                    <TableCell className="font-medium">
                      {" "}
                      <Button
                        variant="link"
                        className="p-0 h-auto"
                        onClick={() => {
                          setSelectedSoA(soa);
                          setSelectedTab("controls");
                        }}
                        data-testid={`link-soa-${soa.id}`}
                      >
                        {" "}
                        {soa.version}
                      </Button>{" "}
                    </TableCell>{" "}
                    <TableCell>{soa.standard || soa.framework || soa.name || ""}</TableCell>{" "}
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={STATUS_COLORS[soa.status] || ""}
                        data-testid={`badge-status-soa-${soa.id}`}
                      >
                        {soa.status}
                      </Badge>
                    </TableCell>{" "}
                    <TableCell>{soa.totalControls}</TableCell>{" "}
                    <TableCell>
                      {soa.totalControls > 0
                        ? Math.round((soa.applicableCount / soa.totalControls) * 100)
                        : 0}
                      %
                    </TableCell>{" "}
                    <TableCell>
                      {soa.createdAt ? new Date(soa.createdAt).toLocaleDateString() : "N/A"}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-1">
                        {" "}
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Edit"
                          onClick={() => handleEdit(soa)}
                          data-testid={`button-edit-soa-${soa.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>{" "}
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Delete"
                          onClick={() => deleteMutation.mutate(soa.id)}
                          data-testid={`button-delete-soa-${soa.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
                {filteredVersions.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="p-0">
                      {" "}
                      <CertificationEmptyState
                        title={certConfig?.emptyStateTitle ?? "No SoA versions found"}
                        description={
                          certConfig?.emptyStateDescription ??
                          "Create your first Statement of Applicability version."
                        }
                        actionLabel="Add SoA Version"
                        onAction={() => {
                          setEditingItem(null);
                          setFormData({ version: "", standard: "ISO 27001:2022", status: "Draft" });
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
        </TabsContent>{" "}
        <TabsContent value="controls">
          {" "}
          {controlsLoading ? (
            <Skeleton className="h-96" />
          ) : (
            <Card>
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead className="w-10">
                      {" "}
                      <Checkbox
                        checked={
                          controlEntries
                            ? selectedControlIds.size === controlEntries.length &&
                              controlEntries.length > 0
                            : false
                        }
                        onCheckedChange={toggleAllControls}
                        data-testid="checkbox-select-all"
                      />{" "}
                    </TableHead>{" "}
                    <TableHead>Control ID</TableHead> <TableHead>Title</TableHead>{" "}
                    <TableHead>Applicability</TableHead> <TableHead>Justification</TableHead>{" "}
                    <TableHead>Implementation</TableHead> <TableHead>Evidence</TableHead>{" "}
                    <TableHead>Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {controlEntries?.map((entry) => (
                    <TableRow key={entry.id} data-testid={`row-control-${entry.id}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <Checkbox
                          checked={selectedControlIds.has(entry.id)}
                          onCheckedChange={() => toggleControlSelection(entry.id)}
                          data-testid={`checkbox-control-${entry.id}`}
                        />{" "}
                      </TableCell>{" "}
                      <TableCell className="font-medium">{entry.controlId}</TableCell>{" "}
                      <TableCell>{entry.controlTitle}</TableCell>{" "}
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={APPLICABILITY_COLORS[entry.applicability] || ""}
                          data-testid={`badge-applicability-${entry.id}`}
                        >
                          {entry.applicability}
                        </Badge>
                      </TableCell>{" "}
                      <TableCell className="max-w-[200px] truncate">
                        {entry.justification}
                      </TableCell>{" "}
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={IMPLEMENTATION_COLORS[entry.implementationStatus] || ""}
                          data-testid={`badge-implementation-${entry.id}`}
                        >
                          {entry.implementationStatus}
                        </Badge>
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Tooltip>
                          {" "}
                          <TooltipTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="View evidence"
                              onClick={() => handleViewEvidence(entry)}
                              data-testid={`button-evidence-${entry.id}`}
                            >
                              {" "}
                              <Link2 className="h-4 w-4" />{" "}
                            </Button>
                          </TooltipTrigger>{" "}
                          <TooltipContent>
                            View linked evidence ({entry.evidenceCount ?? 3})
                          </TooltipContent>{" "}
                        </Tooltip>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div className="flex items-center gap-1">
                          {" "}
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Edit"
                            onClick={() => handleEditControl(entry)}
                            data-testid={`button-edit-control-${entry.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>{" "}
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Delete"
                            onClick={() => deleteControlMutation.mutate(entry.id)}
                            data-testid={`button-delete-control-${entry.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                  {(!controlEntries || controlEntries.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                        No control entries found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </Card>
          )}
        </TabsContent>{" "}
        <TabsContent value="iso27001">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              {" "}
              <div>
                {" "}
                <CardTitle>ISO 27001:2022 Controls</CardTitle>{" "}
                <p className="text-sm text-muted-foreground mt-1">
                  Annex A controls from ISO/IEC 27001:2022 standard
                </p>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Version</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>Total Controls</TableHead> <TableHead>Applicable</TableHead>{" "}
                    <TableHead>Coverage</TableHead> <TableHead>Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {soaVersions
                    ?.filter((s) => (s.standard || s.framework || s.name || "").includes("27001"))
                    .map((soa) => (
                      <TableRow key={soa.id} data-testid={`row-iso27001-${soa.id}`}>
                        {" "}
                        <TableCell className="font-medium">
                          {" "}
                          <Button
                            variant="link"
                            className="p-0 h-auto"
                            onClick={() => {
                              setSelectedSoA(soa);
                              setSelectedTab("controls");
                            }}
                            data-testid={`link-iso27001-${soa.id}`}
                          >
                            {" "}
                            {soa.version}
                          </Button>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          <Badge variant="outline" className={STATUS_COLORS[soa.status] || ""}>
                            {soa.status}
                          </Badge>
                        </TableCell>{" "}
                        <TableCell>{soa.totalControls}</TableCell>{" "}
                        <TableCell>{soa.applicableCount}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Progress
                              value={
                                soa.totalControls > 0
                                  ? (soa.applicableCount / soa.totalControls) * 100
                                  : 0
                              }
                              className="h-2 flex-1"
                            />{" "}
                            <span className="text-sm text-muted-foreground">
                              {soa.totalControls > 0
                                ? Math.round((soa.applicableCount / soa.totalControls) * 100)
                                : 0}
                              %
                            </span>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Edit"
                            onClick={() => {
                              setSelectedSoA(soa);
                              setSelectedTab("controls");
                            }}
                            data-testid={`button-view-iso27001-${soa.id}`}
                          >
                            {" "}
                            <Eye className="h-4 w-4" />{" "}
                          </Button>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  {!soaVersions?.some((s) =>
                    (s.standard || s.framework || s.name || "").includes("27001"),
                  ) && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No ISO 27001 SoA versions found. Create one from the Versions tab.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="iso27701">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              {" "}
              <div>
                {" "}
                <CardTitle>ISO 27701:2019 Controls</CardTitle>{" "}
                <p className="text-sm text-muted-foreground mt-1">
                  Privacy Information Management System (PIMS) extension
                </p>{" "}
              </div>{" "}
              <Button
                onClick={() => {
                  setEditingItem(null);
                  setFormData({ version: "", standard: "ISO 27701:2019", status: "Draft" });
                  setIsAddDialogOpen(true);
                }}
                data-testid="button-add-iso27701"
              >
                {" "}
                <Plus className="h-4 w-4 mr-2" />
                Add ISO 27701 SoA
              </Button>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-6">
              {" "}
              {soaVersions?.filter((s) =>
                (s.standard || s.framework || s.name || "").includes("27701"),
              ).length ? (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Version</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>Total Controls</TableHead> <TableHead>Applicable</TableHead>{" "}
                      <TableHead>Coverage</TableHead> <TableHead>Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {soaVersions
                      ?.filter((s) => (s.standard || s.framework || s.name || "").includes("27701"))
                      .map((soa) => (
                        <TableRow key={soa.id} data-testid={`row-iso27701-${soa.id}`}>
                          {" "}
                          <TableCell className="font-medium">
                            {" "}
                            <Button
                              variant="link"
                              className="p-0 h-auto"
                              onClick={() => {
                                setSelectedSoA(soa);
                                setSelectedTab("controls");
                              }}
                              data-testid={`link-iso27701-${soa.id}`}
                            >
                              {" "}
                              {soa.version}
                            </Button>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            <Badge variant="outline" className={STATUS_COLORS[soa.status] || ""}>
                              {soa.status}
                            </Badge>
                          </TableCell>{" "}
                          <TableCell>{soa.totalControls}</TableCell>{" "}
                          <TableCell>{soa.applicableCount}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Progress
                                value={
                                  soa.totalControls > 0
                                    ? (soa.applicableCount / soa.totalControls) * 100
                                    : 0
                                }
                                className="h-2 flex-1"
                              />{" "}
                              <span className="text-sm text-muted-foreground">
                                {soa.totalControls > 0
                                  ? Math.round((soa.applicableCount / soa.totalControls) * 100)
                                  : 0}
                                %
                              </span>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="Edit"
                              onClick={() => {
                                setSelectedSoA(soa);
                                setSelectedTab("controls");
                              }}
                              data-testid={`button-view-iso27701-${soa.id}`}
                            >
                              {" "}
                              <Eye className="h-4 w-4" />{" "}
                            </Button>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                  </TableBody>{" "}
                </Table>
              ) : (
                <div className="text-center py-8 space-y-4">
                  {" "}
                  <Shield className="h-12 w-12 mx-auto text-muted-foreground" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium" data-testid="text-empty-iso27701">
                      No ISO 27701 SoA versions yet
                    </p>{" "}
                    <p className="text-sm text-muted-foreground mt-1">
                      ISO 27701 extends ISO 27001 with privacy-specific
                    </p>{" "}
                  </div>{" "}
                </div>
              )}
              <div>
                {" "}
                <h3 className="text-sm font-medium mb-3">
                  ISO 27701 Reference Controls ({ISO_27701_CONTROLS.length})
                </h3>{" "}
                <div className="border rounded-md max-h-[400px] overflow-auto">
                  {" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Control ID</TableHead> <TableHead>Title</TableHead>{" "}
                        <TableHead>Category</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {ISO_27701_CONTROLS.map((ctrl) => (
                        <TableRow key={ctrl.controlId} data-testid={`row-ref-${ctrl.controlId}`}>
                          {" "}
                          <TableCell className="font-mono text-sm">{ctrl.controlId}</TableCell>{" "}
                          <TableCell>{ctrl.controlTitle}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="outline" className="text-xs">
                              {" "}
                              {ctrl.controlId.startsWith("A.7")
                                ? "PII Controller"
                                : "PII Processor"}
                            </Badge>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="combined">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              {" "}
              <div>
                {" "}
                <CardTitle>Combined SoA View</CardTitle>{" "}
                <p className="text-sm text-muted-foreground mt-1">
                  Unified view of all ISO 27001
                </p>{" "}
              </div>{" "}
              <div className="flex flex-wrap items-center gap-2">
                {" "}
                <Button
                  variant="outline"
                  onClick={handleExportJSON}
                  data-testid="button-combined-export-json"
                >
                  {" "}
                  <Download className="h-4 w-4 mr-2" />
                  JSON
                </Button>{" "}
                <Button
                  variant="outline"
                  onClick={handleExportCSV}
                  data-testid="button-combined-export-csv"
                >
                  {" "}
                  <Download className="h-4 w-4 mr-2" />
                  CSV
                </Button>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Standard</TableHead> <TableHead>Version</TableHead>{" "}
                    <TableHead>Status</TableHead> <TableHead>Total</TableHead>{" "}
                    <TableHead>Applicable</TableHead> <TableHead>Excluded</TableHead>{" "}
                    <TableHead>Coverage</TableHead> <TableHead>Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {soaVersions?.map((soa) => (
                    <TableRow key={soa.id} data-testid={`row-combined-${soa.id}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant="outline"
                          className={
                            (soa.standard || soa.framework || soa.name || "").includes("27701")
                              ? "bg-purple-500/10 text-purple-700 dark:text-purple-400"
                              : "bg-blue-500/10 text-blue-700 dark:text-blue-400"
                          }
                        >
                          {" "}
                          {soa.standard || soa.framework || soa.name || ""}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="font-medium">{soa.version}</TableCell>{" "}
                      <TableCell>
                        <Badge variant="outline" className={STATUS_COLORS[soa.status] || ""}>
                          {soa.status}
                        </Badge>
                      </TableCell>{" "}
                      <TableCell>{soa.totalControls}</TableCell>{" "}
                      <TableCell className="text-green-600 dark:text-green-400">
                        {soa.applicableCount}
                      </TableCell>{" "}
                      <TableCell className="text-red-600 dark:text-red-400">
                        {soa.totalControls - soa.applicableCount}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Progress
                            value={
                              soa.totalControls > 0
                                ? (soa.applicableCount / soa.totalControls) * 100
                                : 0
                            }
                            className="h-2 w-20"
                          />{" "}
                          <span className="text-sm text-muted-foreground">
                            {soa.totalControls > 0
                              ? Math.round((soa.applicableCount / soa.totalControls) * 100)
                              : 0}
                            %
                          </span>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Edit"
                          onClick={() => {
                            setSelectedSoA(soa);
                            setSelectedTab("controls");
                          }}
                          data-testid={`button-view-combined-${soa.id}`}
                        >
                          {" "}
                          <Eye className="h-4 w-4" />{" "}
                        </Button>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                  {(!soaVersions || soaVersions.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                        No SoA versions found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
              {soaVersions && soaVersions.length > 0 && (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {" "}
                  <Card>
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium">
                        ISO 27001:2022 Summary
                      </CardTitle>{" "}
                      <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <span className="text-sm text-muted-foreground">Versions</span>{" "}
                          <span className="font-medium">
                            {
                              soaVersions.filter((s) =>
                                (s.standard || s.framework || s.name || "").includes("27001"),
                              ).length
                            }
                          </span>{" "}
                        </div>{" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <span className="text-sm text-muted-foreground">Total Controls</span>{" "}
                          <span className="font-medium">{globalStats.iso27001Controls}</span>{" "}
                        </div>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card>
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium">
                        ISO 27701:2019 Summary
                      </CardTitle>{" "}
                      <Shield className="h-4 w-4 text-purple-600 dark:text-purple-400" />{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <span className="text-sm text-muted-foreground">Versions</span>{" "}
                          <span className="font-medium">
                            {
                              soaVersions.filter((s) =>
                                (s.standard || s.framework || s.name || "").includes("27701"),
                              ).length
                            }
                          </span>{" "}
                        </div>{" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <span className="text-sm text-muted-foreground">Total Controls</span>{" "}
                          <span className="font-medium">{globalStats.iso27701Controls}</span>{" "}
                        </div>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        {" "}
        <DialogContent data-testid="dialog-soa-form">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              {editingItem ? "Edit SoA Version" : "Create SoA Version"}
            </DialogTitle>{" "}
            <DialogDescription>
              Fill in the details for this Statement of Applicability version.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Version</Label>{" "}
              <Input
                value={formData.version}
                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                placeholder="e.g. v1.0"
                data-testid="input-version"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Standard</Label>{" "}
              <Select
                value={formData.standard}
                onValueChange={(v) => setFormData({ ...formData, standard: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-standard">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="ISO 27001:2022">ISO 27001:2022</SelectItem>{" "}
                  <SelectItem value="ISO 27001:2013">ISO 27001:2013</SelectItem>{" "}
                  <SelectItem value="ISO 27701:2019">ISO 27701:2019</SelectItem>{" "}
                  <SelectItem value="SOC 2">SOC 2</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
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
                  <SelectItem value="Draft">Draft</SelectItem>{" "}
                  <SelectItem value="Active">Active</SelectItem>{" "}
                  <SelectItem value="Superseded">Superseded</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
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
      <Dialog open={isControlDialogOpen} onOpenChange={setIsControlDialogOpen}>
        {" "}
        <DialogContent data-testid="dialog-control-form">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              {editingControl ? "Edit Control Entry" : "Add Control Entry"}
            </DialogTitle>{" "}
            <DialogDescription>Map an Annex A control to this SoA.</DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Control ID</Label>{" "}
              <Input
                value={controlFormData.controlId}
                onChange={(e) =>
                  setControlFormData({ ...controlFormData, controlId: e.target.value })
                }
                placeholder="e.g. A.5.1"
                data-testid="input-control-id"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Control Title</Label>{" "}
              <Input
                value={controlFormData.controlTitle}
                onChange={(e) =>
                  setControlFormData({ ...controlFormData, controlTitle: e.target.value })
                }
                placeholder="e.g. Policies for information security"
                data-testid="input-control-title"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Applicability</Label>{" "}
              <Select
                value={controlFormData.applicability}
                onValueChange={(v) => setControlFormData({ ...controlFormData, applicability: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-applicability">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Applicable">Applicable</SelectItem>{" "}
                  <SelectItem value="Not Applicable">Not Applicable</SelectItem>{" "}
                  <SelectItem value="Partially Applicable">Partially Applicable</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Justification</Label>{" "}
              <Textarea
                value={controlFormData.justification}
                onChange={(e) =>
                  setControlFormData({ ...controlFormData, justification: e.target.value })
                }
                placeholder="Justification for applicability decision"
                data-testid="input-justification"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Implementation Status</Label>{" "}
              <Select
                value={controlFormData.implementationStatus}
                onValueChange={(v) =>
                  setControlFormData({ ...controlFormData, implementationStatus: v })
                }
              >
                {" "}
                <SelectTrigger data-testid="select-implementation">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Planned">Planned</SelectItem>{" "}
                  <SelectItem value="In Progress">In Progress</SelectItem>{" "}
                  <SelectItem value="Implemented">Implemented</SelectItem>{" "}
                  <SelectItem value="Not Implemented">Not Implemented</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setIsControlDialogOpen(false)}
              data-testid="button-cancel-control"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmitControl}
              disabled={createControlMutation.isPending || updateControlMutation.isPending}
              data-testid="button-submit-control"
            >
              {" "}
              {createControlMutation.isPending || updateControlMutation.isPending
                ? "Saving..."
                : "Save"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isBulkDialogOpen} onOpenChange={setIsBulkDialogOpen}>
        {" "}
        <DialogContent data-testid="dialog-bulk-action">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Bulk Action</DialogTitle>{" "}
            <DialogDescription>
              Apply changes to {selectedControlIds.size} selected controls. Leave a field empty to
              keep its current value.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Applicability</Label>{" "}
              <Select
                value={bulkAction.applicability}
                onValueChange={(v) => setBulkAction({ ...bulkAction, applicability: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-bulk-applicability">
                  <SelectValue placeholder="Keep current" />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Applicable">Applicable</SelectItem>{" "}
                  <SelectItem value="Not Applicable">Not Applicable</SelectItem>{" "}
                  <SelectItem value="Partially Applicable">Partially Applicable</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Implementation Status</Label>{" "}
              <Select
                value={bulkAction.implementationStatus}
                onValueChange={(v) => setBulkAction({ ...bulkAction, implementationStatus: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-bulk-implementation">
                  <SelectValue placeholder="Keep current" />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Planned">Planned</SelectItem>{" "}
                  <SelectItem value="In Progress">In Progress</SelectItem>{" "}
                  <SelectItem value="Implemented">Implemented</SelectItem>{" "}
                  <SelectItem value="Not Implemented">Not Implemented</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setIsBulkDialogOpen(false)}
              data-testid="button-cancel-bulk"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={handleBulkApply}
              disabled={!bulkAction.applicability && !bulkAction.implementationStatus}
              data-testid="button-apply-bulk"
            >
              {" "}
              Apply to {selectedControlIds.size} Controls
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isEvidenceDialogOpen} onOpenChange={setIsEvidenceDialogOpen}>
        {" "}
        <DialogContent data-testid="dialog-evidence">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Linked Evidence</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Evidence items linked to control {selectedControlForEvidence?.controlId} -{" "}
              {selectedControlForEvidence?.controlTitle}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-3">
            {" "}
            {mockEvidenceData.map((evidence) => (
              <div
                key={evidence.id}
                className="flex items-center justify-between p-3 border rounded-md"
                data-testid={`evidence-item-${evidence.id}`}
              >
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <FileText className="h-5 w-5 text-muted-foreground" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm font-medium">{evidence.name}</p>{" "}
                    <p className="text-xs text-muted-foreground">{evidence.type}</p>{" "}
                  </div>{" "}
                </div>{" "}
                <span className="text-xs text-muted-foreground">{evidence.uploadedAt}</span>{" "}
              </div>
            ))}
            {mockEvidenceData.length === 0 && (
              <p className="text-center text-muted-foreground py-4">
                No evidence linked to this control
              </p>
            )}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setIsEvidenceDialogOpen(false)}
              data-testid="button-close-evidence"
            >
              Close
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
