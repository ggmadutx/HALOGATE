import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  FileText,
  ClipboardCheck,
  Layers,
  Globe,
  Building2,
  Brain,
  Shield,
  Scale,
  TrendingUp,
  BarChart3,
  Activity,
  CheckCircle2,
  Star,
  Search,
  Download,
  ExternalLink,
  Loader2,
  FileSpreadsheet,
  Sparkles,
  PlayCircle,
  AlertCircle,
  Clock,
  Archive,
  XCircle,
  RefreshCw,
  FileDown,
  Trash2,
  Eye,
  Filter,
  Calendar,
  Hash,
  FolderOpen,
  Send,
  Users,
  History,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { TemplateBrowserModal } from "@/components/policies/TemplateBrowserModal";
import { format } from "date-fns";
import { ChevronDown, ChevronRight, MoreHorizontal } from "lucide-react";
import {
  type ApprovalStatus,
  getApprovalBadgeVariant,
  getApprovalLabel,
} from "@shared/status-enums";

const templateTypeLabels: Record<string, string> = {
  technical_documentation: "Technical Documentation",
  vendor_management: "Vendor Management",
  governance: "Governance",
  incident_response: "Incident Response",
  acceptable_use: "Acceptable Use",
  audit_compliance: "Audit & Compliance",
  data_retention: "Data Retention",
  external_privacy: "External Privacy",
  internal_data_protection: "Internal Data Protection",
  operational_sop: "Operational SOP",
  security: "Security",
  privacy: "Privacy",
  compliance: "Compliance",
  hr: "Human Resources",
  legal: "Legal",
  policy: "Policy",
  assessment: "Assessment",
  pia: "Privacy Impact Assessment",
  dpia: "Data Protection Impact Assessment",
  tia: "Transfer Impact Assessment",
};

const formatTemplateType = (type: string): string => {
  if (!type) return "Not Assigned";
  if (templateTypeLabels[type]) return templateTypeLabels[type];
  return type
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const subscriptionTierLabels: Record<string, string> = {
  free: "Free",
  starter: "Starter",
  professional: "Professional",
  enterprise: "Enterprise",
  trial: "Trial",
  basic: "Basic",
  premium: "Premium",
};

const formatSubscriptionTier = (tier: string): string => {
  if (!tier) return "Not Assigned";
  if (subscriptionTierLabels[tier.toLowerCase()]) {
    return subscriptionTierLabels[tier.toLowerCase()];
  }
  return tier.charAt(0).toUpperCase() + tier.slice(1).toLowerCase();
};

const deploymentStatusLabels: Record<string, string> = {
  active: "Active",
  inactive: "Inactive",
  revoked: "Revoked",
  pending: "Pending",
  expired: "Expired",
};

const formatDeploymentStatus = (status: string): string => {
  if (!status) return "Unknown";
  if (deploymentStatusLabels[status.toLowerCase()]) {
    return deploymentStatusLabels[status.toLowerCase()];
  }
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};

interface TemplateStats {
  assessments: {
    total: number;
    categories: Record<string, { count: number; avgTime?: number }>;
    complexityBreakdown?: { basic: number; intermediate: number; advanced: number };
  };
  policies: {
    total: number;
    categories: { category: string; count: number; avgRating: number }[];
    documentTypes?: { type: string; count: number }[];
    complexityBreakdown?: { basic: number; intermediate: number; advanced: number };
  };
  combined: {
    total: number;
  };
}

interface TemplateDocument {
  id: string;
  templateId: string;
  templateType: string;
  title: string;
  framework?: string;
  status: ApprovalStatus;
  totalWordCount: number;
  estimatedReadTime?: number;
  createdAt: string;
  updatedAt: string;
  reviewNotes?: string;
}

interface DocumentSection {
  id: number;
  sectionTitle: string;
  sectionOrder: number;
  content: string;
  wordCount: number;
  generatedAt: string;
}

interface DocumentDetail extends TemplateDocument {
  sections: DocumentSection[];
}

interface DocumentsResponse {
  documents: TemplateDocument[];
  count: number;
}

interface BulkJob {
  jobId: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  totalTemplates: number;
  completedTemplates: number;
  failedTemplates: number;
  startedAt: string;
  completedAt?: string;
}

interface Organization {
  id: string;
  name: string;
  companyName: string;
  subscriptionTier: string;
  industry: string;
  companySize: string;
  status: string;
}

interface PolicyDeployment {
  id: string;
  templateDocumentId: string;
  orgProfileId: string;
  deployedAt: string;
  deployedBy?: string;
  status: string;
  documentTitle: string;
  version?: number;
}

const categoryIcons: Record<string, typeof FileText> = {
  "Core Privacy": Shield,
  "Jurisdiction-Specific": Globe,
  "Industry-Specific": Building2,
  "AI & Technology": Brain,
  "Third-Party & Vendor": Scale,
  "Data Handling": Layers,
  "Operational Procedures": Activity,
  "Special Purpose": Star,
  Governance: CheckCircle2,
};

const categoryColors: Record<string, string> = {
  "Core Privacy": "from-cyan-500 to-cyan-600",
  "Jurisdiction-Specific": "from-blue-500 to-blue-600",
  "Industry-Specific": "from-purple-500 to-purple-600",
  "AI & Technology": "from-emerald-500 to-emerald-600",
  "Third-Party & Vendor": "from-amber-500 to-amber-600",
  "Data Handling": "from-rose-500 to-rose-600",
  "Operational Procedures": "from-indigo-500 to-indigo-600",
  "Special Purpose": "from-pink-500 to-pink-600",
  Governance: "from-teal-500 to-teal-600",
};

const approvalStatusIconMap: Record<string, typeof FileText> = {
  draft: FileText,
  pending_review: Clock,
  approved: CheckCircle2,
  rejected: XCircle,
  archived: Archive,
};

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  gradient = "from-cyan-500/10 to-cyan-600/5",
  testId,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: typeof FileText;
  trend?: string;
  gradient?: string;
  testId?: string;
}) {
  return (
    <Card
      className={`relative overflow-hidden bg-gradient-to-br ${gradient} border-border/50`}
      data-testid={testId}
    >
      {" "}
      <div className="absolute top-0 right-0 w-24 h-24 opacity-10">
        {" "}
        <Icon className="w-full h-full" />{" "}
      </div>{" "}
      <CardHeader className="pb-2">
        {" "}
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          {" "}
          <Icon className="h-4 w-4" /> {title}
        </CardTitle>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div className="flex items-end gap-2">
          {" "}
          <span className="text-3xl font-bold" data-testid={testId ? `${testId}-value` : undefined}>
            {value}
          </span>{" "}
          {trend && (
            <Badge
              variant="secondary"
              className="mb-1 text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
            >
              {" "}
              <TrendingUp className="h-3 w-3 mr-1" /> {trend}
            </Badge>
          )}
        </div>{" "}
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function HorizontalBarChart({
  data,
  maxValue,
  showRating = false,
  onCategoryClick,
}: {
  data: { label: string; value: number; rating?: number }[];
  maxValue: number;
  showRating?: boolean;
  onCategoryClick?: (category: string) => void;
}) {
  return (
    <div className="space-y-3">
      {" "}
      {data.map((item, idx) => {
        const Icon = categoryIcons[item.label] || FileText;
        const colorClass = categoryColors[item.label] || "from-gray-500 to-gray-600";
        const percentage = (item.value / maxValue) * 100;

        return (
          <div
            key={idx}
            className={`group ${onCategoryClick ? "cursor-pointer hover-elevate rounded-md p-2 -m-2" : ""}`}
            onClick={() => onCategoryClick?.(item.label)}
            data-testid={`bar-category-${item.label.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
          >
            {" "}
            <div className="flex items-center justify-between mb-1">
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <Icon className="h-4 w-4 text-muted-foreground" />{" "}
                <span className="text-sm font-medium">{item.label}</span>{" "}
                {onCategoryClick && (
                  <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </div>{" "}
              <div className="flex items-center gap-2">
                {" "}
                {showRating && item.rating && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    {" "}
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />{" "}
                    {item.rating.toFixed(1)}
                  </div>
                )}
                <span className="text-sm font-bold">{item.value}</span>{" "}
              </div>{" "}
            </div>{" "}
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              {" "}
              <div
                className={`h-full bg-gradient-to-r ${colorClass} rounded-full transition-all duration-500 group-hover:opacity-80`}
                style={{ width: `${percentage}%` }}
              />{" "}
            </div>{" "}
          </div>
        );
      })}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const statusValue = (status as ApprovalStatus) || "draft";
  const Icon = approvalStatusIconMap[status] || FileText;
  const variant = getApprovalBadgeVariant(statusValue);
  const label = getApprovalLabel(statusValue);
  return (
    <Badge variant={variant} className="gap-1" data-testid={`badge-status-${status}`}>
      {" "}
      <Icon className="h-3 w-3" /> {label}
    </Badge>
  );
}

function DocumentListSkeleton() {
  return (
    <div className="space-y-3">
      {" "}
      {[1, 2, 3, 4, 5].map((i) => (
        <Card key={i}>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-start justify-between gap-4">
              {" "}
              <div className="flex-1 space-y-2">
                {" "}
                <Skeleton className="h-5 w-3/4" /> <Skeleton className="h-4 w-1/2" />{" "}
              </div>{" "}
              <Skeleton className="h-6 w-24" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      ))}
    </div>
  );
}

function DocumentDetailSkeleton() {
  return (
    <div className="space-y-4">
      {" "}
      <Skeleton className="h-8 w-3/4" /> <Skeleton className="h-4 w-1/2" />{" "}
      <div className="space-y-3 mt-6">
        {" "}
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>{" "}
    </div>
  );
}

export default function TemplateLibrary() {
  const { toast } = useToast();
  const [browserOpen, setBrowserOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [selectedType, setSelectedType] = useState<"policy" | "assessment" | "all">("all");
  const [isExporting, setIsExporting] = useState(false);

  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectNotes, setRejectNotes] = useState("");
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [generateTemplateId, setGenerateTemplateId] = useState<string | null>(null);

  // Publishing state
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [selectedDocsForPublish, setSelectedDocsForPublish] = useState<Set<string>>(new Set());
  const [selectedOrgsForPublish, setSelectedOrgsForPublish] = useState<Set<string>>(new Set());

  // Bulk selection for Content Studio documents
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<Set<string>>(new Set());

  // Delete confirmation
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<TemplateDocument | null>(null);

  // Collapsible sections
  const [policyBreakdownExpanded, setPolicyBreakdownExpanded] = useState(true);

  const {
    data: stats,
    isLoading: statsLoading,
    isError: isErrorStats,
  } = useQuery<TemplateStats>({
    queryKey: ["/api/template-library/stats"],
  });

  const {
    data: documentsResponse,
    isLoading: documentsLoading,
    isError: isErrorDocuments,
    error: documentsError,
  } = useQuery<DocumentsResponse>({
    queryKey: ["/api/template-library/documents"],
  });
  const documents = documentsResponse?.documents;

  const {
    data: selectedDocument,
    isLoading: documentLoading,
    isError: isErrorDocument,
  } = useQuery<DocumentDetail>({
    queryKey: ["/api/template-library/documents", selectedDocumentId],
    enabled: !!selectedDocumentId,
  });

  const { data: jobStatus } = useQuery<BulkJob>({
    queryKey: ["/api/template-library/documents/jobs", activeJobId],
    enabled: !!activeJobId,
    refetchInterval: activeJobId ? 2000 : false,
  });

  useEffect(() => {
    if (jobStatus?.status === "completed" || jobStatus?.status === "failed") {
      if (jobStatus.status === "completed") {
        toast({
          title: "Bulk Generation Complete",
          description: `generated${jobStatus.completedTemplates}templates`,
        });
      } else {
        toast({
          title: "Bulk Generation Failed",
          description: `${jobStatus.failedTemplates}templates failed to generate`,
          variant: "destructive",
        });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/documents"] });
      setActiveJobId(null);
    }
  }, [jobStatus, toast]);

  const generateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      setGenerateTemplateId(templateId);
      const response = await apiRequest("POST", "/api/template-library/documents/generate", {
        templateId,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Content Generated",
        description: "Template content generated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/documents"] });
      setGenerateTemplateId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
      setGenerateTemplateId(null);
    },
  });

  const bulkGenerateMutation = useMutation({
    mutationFn: async ({ skipExisting = false }: { skipExisting?: boolean } = {}) => {
      const response = await apiRequest("POST", "/api/template-library/documents/generate-bulk", {
        skipExisting,
      });
      return response.json();
    },
    onSuccess: (data: { jobId: string | null; message?: string; remaining?: number }) => {
      if (data.jobId) {
        setActiveJobId(data.jobId);
        toast({
          title: "Bulk Generation Started",
          description: `${data.remaining ?? "All"}templates are being generated in the`,
        });
      } else {
        toast({
          title: "Generation Complete",
          description: data.message || "All templates have already been generated.",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Bulk Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      documentId,
      status,
      reviewNotes,
    }: {
      documentId: string;
      status: string;
      reviewNotes?: string;
    }) => {
      const response = await apiRequest(
        "PATCH",
        `/api/template-library/documents/${documentId}/status`,
        { status, reviewNotes },
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Status Updated",
        description: "Document status updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/documents"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/template-library/documents", selectedDocumentId],
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const bulkStatusMutation = useMutation({
    mutationFn: async ({
      status,
      reviewNotes,
    }: {
      status: "approved" | "rejected";
      reviewNotes?: string;
    }) => {
      const response = await apiRequest("POST", "/api/template-library/documents/bulk-status", {
        status,
        reviewNotes,
      });
      return response.json();
    },
    onSuccess: (data: { updatedCount: number }) => {
      toast({
        title: "Bulk Update Complete",
        description: `${data.updatedCount}document(s) updated successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/documents"] });
      setSelectedDocumentId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Bulk Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const regenerateSectionMutation = useMutation({
    mutationFn: async ({ documentId, sectionId }: { documentId: string; sectionId: number }) => {
      const response = await apiRequest(
        "POST",
        `/api/template-library/documents/${documentId}/sections/${sectionId}/regenerate`,
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Section Regenerated",
        description: "Section content has been regenerated successfully.",
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/template-library/documents", selectedDocumentId],
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Regeneration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (documentId: string) => {
      await apiRequest("DELETE", `/api/template-library/documents/${documentId}`);
    },
    onSuccess: () => {
      toast({
        title: "Document Deleted",
        description: "Document deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/documents"] });
      setSelectedDocumentId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Delete Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Publishing queries
  const { data: approvedDocsResponse } = useQuery<{ documents: TemplateDocument[]; count: number }>(
    {
      queryKey: ["/api/template-library/documents/approved"],
    },
  );
  const approvedDocuments = approvedDocsResponse?.documents || [];

  const { data: orgsResponse } = useQuery<{ organizations: Organization[]; count: number }>({
    queryKey: ["/api/org-profiles/active"],
  });
  const activeOrganizations = orgsResponse?.organizations || [];

  const { data: deploymentsResponse, refetch: refetchDeployments } = useQuery<{
    deployments: PolicyDeployment[];
    count: number;
  }>({
    queryKey: ["/api/template-library/deployments"],
  });
  const recentDeployments = deploymentsResponse?.deployments || [];

  const publishMutation = useMutation({
    mutationFn: async ({
      documentIds,
      orgProfileIds,
    }: {
      documentIds: string[];
      orgProfileIds: string[];
    }) => {
      const response = await apiRequest("POST", "/api/template-library/documents/publish", {
        documentIds,
        orgProfileIds,
      });
      return response.json();
    },
    onSuccess: (data: { success: boolean; deploymentsCreated: number }) => {
      toast({
        title: "Templates Published",
        description: `deployed${data.deploymentsCreated}template(s) to customer libraries`,
      });
      setPublishModalOpen(false);
      setSelectedDocsForPublish(new Set());
      setSelectedOrgsForPublish(new Set());
      refetchDeployments();
    },
    onError: (error: Error) => {
      toast({
        title: "Publishing Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const unpublishMutation = useMutation({
    mutationFn: async (deploymentIds: string[]) => {
      const response = await apiRequest("POST", "/api/template-library/documents/unpublish", {
        deploymentIds,
        reason: "Manual revocation from admin panel",
      });
      return response.json();
    },
    onSuccess: (data: { successCount: number }) => {
      toast({
        title: "Templates Unpublished",
        description: `revoked${data.successCount}deployment(s)`,
      });
      refetchDeployments();
    },
    onError: (error: Error) => {
      toast({
        title: "Unpublish Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handlePublish = () => {
    if (selectedDocsForPublish.size === 0 || selectedOrgsForPublish.size === 0) {
      toast({
        title: "Selection Required",
        description: "Please select at least one document and one",
        variant: "destructive",
      });
      return;
    }
    publishMutation.mutate({
      documentIds: Array.from(selectedDocsForPublish),
      orgProfileIds: Array.from(selectedOrgsForPublish),
    });
  };

  const toggleDocSelection = (docId: string) => {
    const newSet = new Set(selectedDocsForPublish);
    if (newSet.has(docId)) {
      newSet.delete(docId);
    } else {
      newSet.add(docId);
    }
    setSelectedDocsForPublish(newSet);
  };

  const toggleOrgSelection = (orgId: string) => {
    const newSet = new Set(selectedOrgsForPublish);
    if (newSet.has(orgId)) {
      newSet.delete(orgId);
    } else {
      newSet.add(orgId);
    }
    setSelectedOrgsForPublish(newSet);
  };

  const selectAllDocs = () => {
    if (selectedDocsForPublish.size === approvedDocuments.length) {
      setSelectedDocsForPublish(new Set());
    } else {
      setSelectedDocsForPublish(new Set(approvedDocuments.map((d) => d.id)));
    }
  };

  const selectAllOrgs = () => {
    if (selectedOrgsForPublish.size === activeOrganizations.length) {
      setSelectedOrgsForPublish(new Set());
    } else {
      setSelectedOrgsForPublish(new Set(activeOrganizations.map((o) => o.id)));
    }
  };

  const toggleDocumentSelection = (docId: string) => {
    const newSet = new Set(selectedDocumentIds);
    if (newSet.has(docId)) {
      newSet.delete(docId);
    } else {
      newSet.add(docId);
    }
    setSelectedDocumentIds(newSet);
  };

  const toggleAllDocuments = () => {
    if (selectedDocumentIds.size === (filteredDocuments?.length || 0)) {
      setSelectedDocumentIds(new Set());
    } else {
      setSelectedDocumentIds(new Set((filteredDocuments || []).map((d) => d.id)));
    }
  };

  const handleBulkDocumentAction = (action: "approve" | "reject" | "archive" | "delete") => {
    const count = selectedDocumentIds.size;
    if (count === 0) {
      toast({
        title: "No Documents Selected",
        description: "Please select at least one document to perform",
        variant: "destructive",
      });
      return;
    }

    if (action === "approve" || action === "reject") {
      toast({
        title: `${action === "approve" ? "Approving" : "Rejecting"} ${count} Document(s)`,
        description: `Processing${count}selected documents`,
      });
    }
    setSelectedDocumentIds(new Set());
  };

  const handleExportDocument = async (documentId: string, format: "docx" | "pdf") => {
    try {
      const response = await fetch(
        `/api/template-library/documents/${documentId}/export/${format}`,
        {
          credentials: "include",
        },
      );
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `document-${documentId}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast({
        title: "Export Successful",
        description: `Document exported as${format.toUpperCase()}`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export document.",
        variant: "destructive",
      });
    }
  };

  const handleReject = () => {
    if (selectedDocumentId) {
      updateStatusMutation.mutate({
        documentId: selectedDocumentId,
        status: "rejected",
        reviewNotes: rejectNotes,
      });
      setRejectDialogOpen(false);
      setRejectNotes("");
    }
  };

  const handleCategoryClick = (category: string, type: "policy" | "assessment") => {
    setSelectedCategory(category);
    setSelectedType(type);
    setBrowserOpen(true);
  };

  const handleOpenBrowser = (type: "policy" | "assessment" | "all" = "all") => {
    setSelectedCategory(undefined);
    setSelectedType(type);
    setBrowserOpen(true);
  };

  const handleExport = async (format: "csv" | "pdf") => {
    setIsExporting(true);
    try {
      const response = await fetch(`/api/template-library/export?format=${format}&type=all`);
      if (!response.ok) {
        throw new Error("Export failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        format === "csv"
          ? `template-library-export-${Date.now()}.csv`
          : `template-library-report-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export template library.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const filteredDocuments = documents?.filter((doc) => {
    // In Content Studio, default to showing only items needing review (draft/pending_review)
    // unless user explicitly selects "all" or a specific status
    if (statusFilter === "all") {
      // Default view: only show items needing review (exclude approved/rejected)
      if (doc.status === "approved" || doc.status === "rejected") return false;
    } else if (doc.status !== statusFilter) {
      return false;
    }
    if (typeFilter !== "all" && doc.templateType !== typeFilter) return false;
    if (searchQuery && !doc.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const templateTypes = Array.from(new Set(documents?.map((d) => d.templateType) || []));

  const totalTemplates =
    stats?.combined?.total || (stats?.policies.total || 0) + (stats?.assessments.total || 0);
  const policyCategories = stats?.policies.categories || [];
  const maxPolicyCount = Math.max(...policyCategories.map((c) => c.count), 1);

  if (statsLoading) {
    return (
      <div className="min-h-screen bg-background p-6" data-testid="page-template-library">
        {" "}
        <div className="max-w-7xl mx-auto space-y-6">
          {" "}
          <Skeleton className="h-10 w-64" />{" "}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {" "}
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>{" "}
        </div>{" "}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="page-template-library">
      {" "}
      <div className="max-w-7xl mx-auto space-y-6">
        {" "}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <h1
              className="text-2xl font-bold flex items-center gap-2"
              data-testid="text-page-title"
            >
              {" "}
              <Layers className="h-6 w-6 text-amber-500" /> Template Library
            </h1>{" "}
            <p className="text-muted-foreground mt-1">Manage policy templates, assessments</p>{" "}
          </div>{" "}
          <div className="flex items-center gap-2 flex-wrap">
            {" "}
            <DropdownMenu>
              {" "}
              <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={isExporting} data-testid="button-export">
                  {" "}
                  {isExporting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  Export
                </Button>
              </DropdownMenuTrigger>{" "}
              <DropdownMenuContent align="end">
                {" "}
                <DropdownMenuItem
                  onClick={() => handleExport("csv")}
                  data-testid="menu-item-export-csv"
                >
                  {" "}
                  <FileSpreadsheet className="h-4 w-4 mr-2" /> Export as CSV
                </DropdownMenuItem>{" "}
                <DropdownMenuItem
                  onClick={() => handleExport("pdf")}
                  data-testid="menu-item-export-pdf"
                >
                  {" "}
                  <FileText className="h-4 w-4 mr-2" /> Export as PDF
                </DropdownMenuItem>{" "}
              </DropdownMenuContent>{" "}
            </DropdownMenu>{" "}
            <Button
              onClick={() => handleOpenBrowser()}
              className="bg-amber-500 hover:bg-amber-600 text-white"
              data-testid="button-browse-templates"
            >
              {" "}
              <Search className="h-4 w-4 mr-2" /> Browse Templates
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        <Tabs defaultValue="overview" className="space-y-6">
          {" "}
          <TabsList>
            {" "}
            <TabsTrigger value="overview" data-testid="tab-overview">
              {" "}
              <BarChart3 className="h-4 w-4 mr-2" /> Overview
            </TabsTrigger>{" "}
            <TabsTrigger value="content-studio" data-testid="tab-content-studio">
              {" "}
              <Sparkles className="h-4 w-4 mr-2" /> Content Studio
            </TabsTrigger>{" "}
            <TabsTrigger value="browse" data-testid="tab-browse">
              {" "}
              <FolderOpen className="h-4 w-4 mr-2" /> Browse
            </TabsTrigger>{" "}
            <TabsTrigger value="publish" data-testid="tab-publish">
              {" "}
              <Send className="h-4 w-4 mr-2" /> Publish
            </TabsTrigger>{" "}
          </TabsList>{" "}
          <TabsContent value="overview" className="space-y-6">
            {" "}
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
              data-testid="container-stat-cards"
            >
              {" "}
              <StatCard
                title="Total Templates"
                value={totalTemplates}
                subtitle="Policy + Assessment templates"
                icon={Layers}
                gradient="from-cyan-500/10 to-cyan-600/5"
                testId="stat-total-templates"
              />{" "}
              <StatCard
                title="Policy Templates"
                value={stats?.policies.total || 0}
                subtitle="Across all categories"
                icon={FileText}
                gradient="from-blue-500/10 to-blue-600/5"
                testId="stat-policy-templates"
              />{" "}
              <StatCard
                title="Assessment Templates"
                value={stats?.assessments.total || 0}
                subtitle="PIAs, DPIAs, TIAs & more"
                icon={ClipboardCheck}
                gradient="from-purple-500/10 to-purple-600/5"
                testId="stat-assessment-templates"
              />{" "}
              <StatCard
                title="Categories"
                value={policyCategories.length || 0}
                subtitle="Unique template categories"
                icon={BarChart3}
                gradient="from-emerald-500/10 to-emerald-600/5"
                testId="stat-categories"
              />{" "}
            </div>{" "}
            <Collapsible open={policyBreakdownExpanded} onOpenChange={setPolicyBreakdownExpanded}>
              {" "}
              <Card data-testid="card-policy-breakdown">
                {" "}
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover-elevate rounded-t-lg">
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <FileText className="h-5 w-5 text-blue-500" />{" "}
                        <CardTitle>Policy Templates by Category</CardTitle>{" "}
                      </div>{" "}
                      {policyBreakdownExpanded ? (
                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>{" "}
                    <CardDescription>
                      {" "}
                      Distribution of {stats?.policies.total || 0} policy templates across
                      categories
                    </CardDescription>{" "}
                  </CardHeader>
                </CollapsibleTrigger>{" "}
                <CollapsibleContent>
                  {" "}
                  <CardContent>
                    {" "}
                    <HorizontalBarChart
                      data={policyCategories.map((c) => ({
                        label: c.category,
                        value: c.count,
                        rating: c.avgRating,
                      }))}
                      maxValue={maxPolicyCount}
                      showRating
                      onCategoryClick={(category) => handleCategoryClick(category, "policy")}
                    />{" "}
                  </CardContent>{" "}
                </CollapsibleContent>{" "}
              </Card>{" "}
            </Collapsible>{" "}
          </TabsContent>{" "}
          <TabsContent value="content-studio" className="space-y-6">
            {" "}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {" "}
              <div>
                {" "}
                <h2 className="text-xl font-semibold" data-testid="heading-content-studio">
                  {" "}
                  AI-Generated Content
                </h2>{" "}
                <p className="text-muted-foreground text-sm mt-1">
                  Review, approve, and manage AI-generated template
                </p>{" "}
              </div>{" "}
              <div className="flex items-center gap-2 flex-wrap">
                {" "}
                <Button
                  onClick={() => bulkGenerateMutation.mutate({ skipExisting: true })}
                  disabled={bulkGenerateMutation.isPending || !!activeJobId}
                  className="bg-amber-500 hover:bg-amber-600 text-white"
                  data-testid="button-resume-generation"
                >
                  {" "}
                  {bulkGenerateMutation.isPending || activeJobId ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <PlayCircle className="h-4 w-4 mr-2" />
                  )}
                  Resume Generation
                </Button>{" "}
                <Button
                  variant="outline"
                  onClick={() => bulkGenerateMutation.mutate({ skipExisting: false })}
                  disabled={bulkGenerateMutation.isPending || !!activeJobId}
                  data-testid="button-regenerate-all"
                >
                  {" "}
                  {bulkGenerateMutation.isPending || activeJobId ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  Regenerate All
                </Button>{" "}
                <Button
                  onClick={() => bulkStatusMutation.mutate({ status: "approved" })}
                  disabled={bulkStatusMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  data-testid="button-accept-all"
                >
                  {" "}
                  {bulkStatusMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                  )}
                  Accept All
                </Button>{" "}
                <Button
                  variant="destructive"
                  onClick={() => bulkStatusMutation.mutate({ status: "rejected" })}
                  disabled={bulkStatusMutation.isPending}
                  data-testid="button-reject-all"
                >
                  {" "}
                  {bulkStatusMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <XCircle className="h-4 w-4 mr-2" />
                  )}
                  Reject All
                </Button>{" "}
              </div>{" "}
            </div>{" "}
            {activeJobId && jobStatus && (
              <Card data-testid="card-bulk-progress">
                {" "}
                <CardHeader className="pb-2">
                  {" "}
                  <CardTitle className="text-lg flex items-center gap-2">
                    {" "}
                    <PlayCircle className="h-5 w-5 text-amber-500" /> Bulk Generation in Progress
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    <Progress value={jobStatus.progress} className="h-2" />{" "}
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      {" "}
                      <span>
                        {" "}
                        {jobStatus.completedTemplates} of {jobStatus.totalTemplates} templates
                        completed
                      </span>{" "}
                      <span>{(jobStatus.progress ?? 0).toFixed(0)}%</span>{" "}
                    </div>{" "}
                    {jobStatus.failedTemplates > 0 && (
                      <div className="flex items-center gap-2 text-sm text-destructive">
                        {" "}
                        <AlertCircle className="h-4 w-4" /> {jobStatus.failedTemplates} templates
                        failed
                      </div>
                    )}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {" "}
              <div className="lg:col-span-1">
                {" "}
                <Card>
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <CardTitle className="text-lg flex items-center gap-2">
                        {" "}
                        <Layers className="h-5 w-5" /> Documents
                      </CardTitle>{" "}
                      {selectedDocumentIds.size > 0 && (
                        <Badge variant="secondary" data-testid="badge-selected-count">
                          {" "}
                          {selectedDocumentIds.size} selected
                        </Badge>
                      )}
                    </div>{" "}
                    <CardDescription>
                      {" "}
                      {filteredDocuments?.length || 0} documents
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="space-y-3">
                      {" "}
                      <div className="relative">
                        {" "}
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                        <Input
                          placeholder="Search documents..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-9"
                          data-testid="input-search-documents"
                        />{" "}
                      </div>{" "}
                      <div className="flex gap-2">
                        {" "}
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                          {" "}
                          <SelectTrigger className="flex-1" data-testid="select-status-filter">
                            {" "}
                            <Filter className="h-4 w-4 mr-2" />{" "}
                            <SelectValue placeholder="Status" />{" "}
                          </SelectTrigger>{" "}
                          <SelectContent>
                            {" "}
                            <SelectItem value="all">Needs Review</SelectItem>{" "}
                            <SelectItem value="draft">Draft</SelectItem>{" "}
                            <SelectItem value="pending_review">Pending Review</SelectItem>{" "}
                            <SelectItem value="approved">Approved</SelectItem>{" "}
                            <SelectItem value="rejected">Rejected</SelectItem>{" "}
                            <SelectItem value="archived">Archived</SelectItem>{" "}
                          </SelectContent>{" "}
                        </Select>{" "}
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                          {" "}
                          <SelectTrigger className="flex-1" data-testid="select-type-filter">
                            {" "}
                            <SelectValue placeholder="Type" />{" "}
                          </SelectTrigger>{" "}
                          <SelectContent>
                            {" "}
                            <SelectItem value="all">All Types</SelectItem>{" "}
                            {templateTypes.map((type) => (
                              <SelectItem key={type} value={type}>
                                {" "}
                                {formatTemplateType(type)}
                              </SelectItem>
                            ))}
                          </SelectContent>{" "}
                        </Select>{" "}
                      </div>{" "}
                    </div>{" "}
                    {(filteredDocuments?.length || 0) > 0 && (
                      <div className="flex items-center justify-between px-1 py-2 border-b">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Checkbox
                            checked={
                              selectedDocumentIds.size === (filteredDocuments?.length || 0) &&
                              selectedDocumentIds.size > 0
                            }
                            onCheckedChange={toggleAllDocuments}
                            data-testid="checkbox-select-all-documents"
                          />{" "}
                          <span className="text-xs text-muted-foreground">Select all</span>{" "}
                        </div>{" "}
                        {selectedDocumentIds.size > 0 && (
                          <DropdownMenu>
                            {" "}
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm" data-testid="button-bulk-actions">
                                {" "}
                                <MoreHorizontal className="h-4 w-4 mr-1" /> Actions
                              </Button>
                            </DropdownMenuTrigger>{" "}
                            <DropdownMenuContent align="end">
                              {" "}
                              <DropdownMenuItem
                                onClick={() => handleBulkDocumentAction("approve")}
                                data-testid="menu-item-bulk-approve"
                              >
                                {" "}
                                <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" /> Approve
                                Selected
                              </DropdownMenuItem>{" "}
                              <DropdownMenuItem
                                onClick={() => handleBulkDocumentAction("reject")}
                                data-testid="menu-item-bulk-reject"
                              >
                                {" "}
                                <XCircle className="h-4 w-4 mr-2 text-destructive" /> Reject
                                Selected
                              </DropdownMenuItem>{" "}
                              <DropdownMenuItem
                                onClick={() => handleBulkDocumentAction("archive")}
                                data-testid="menu-item-bulk-archive"
                              >
                                {" "}
                                <Archive className="h-4 w-4 mr-2" /> Archive Selected
                              </DropdownMenuItem>{" "}
                            </DropdownMenuContent>{" "}
                          </DropdownMenu>
                        )}
                      </div>
                    )}
                    <ScrollArea className="h-[500px]">
                      {" "}
                      {documentsLoading ? (
                        <DocumentListSkeleton />
                      ) : documentsError ? (
                        <div className="text-center py-8 text-muted-foreground">
                          {" "}
                          <AlertCircle className="h-8 w-8 mx-auto mb-2" />{" "}
                          <p>Failed to load documents</p>{" "}
                        </div>
                      ) : filteredDocuments?.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          {" "}
                          <FileText className="h-8 w-8 mx-auto mb-2" />{" "}
                          <p>No documents found</p>{" "}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {" "}
                          {filteredDocuments?.map((doc) => (
                            <Card
                              key={doc.id}
                              className={`cursor-pointer transition-colors ${
                                selectedDocumentId === doc.id
                                  ? "ring-2 ring-amber-500"
                                  : selectedDocumentIds.has(doc.id)
                                    ? "ring-1 ring-primary/50 bg-primary/5"
                                    : "hover-elevate"
                              }`}
                              onClick={() => setSelectedDocumentId(doc.id)}
                              data-testid={`card-document-${doc.id}`}
                            >
                              {" "}
                              <CardContent className="p-3">
                                {" "}
                                <div className="flex items-start gap-2">
                                  {" "}
                                  <Checkbox
                                    checked={selectedDocumentIds.has(doc.id)}
                                    onCheckedChange={() => toggleDocumentSelection(doc.id)}
                                    onClick={(e) => e.stopPropagation()}
                                    className="mt-1"
                                    data-testid={`checkbox-document-${doc.id}`}
                                  />{" "}
                                  <div className="flex-1 min-w-0">
                                    {" "}
                                    <div className="flex items-start justify-between gap-2">
                                      {" "}
                                      <div className="flex-1 min-w-0">
                                        {" "}
                                        <h4 className="font-medium text-sm truncate">
                                          {doc.title}
                                        </h4>{" "}
                                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground flex-wrap">
                                          {" "}
                                          <span className="truncate">
                                            {" "}
                                            {doc.framework || "No Framework"}
                                          </span>{" "}
                                          <span className="flex items-center gap-1">
                                            {" "}
                                            <Hash className="h-3 w-3" />{" "}
                                            {(doc.totalWordCount || 0).toLocaleString()} words
                                          </span>{" "}
                                        </div>{" "}
                                      </div>{" "}
                                      <StatusBadge status={doc.status} />{" "}
                                    </div>{" "}
                                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                                      {" "}
                                      <Calendar className="h-3 w-3" />{" "}
                                      {doc.createdAt
                                        ? format(new Date(doc.createdAt), "MMM d, yyyy")
                                        : "Not Available"}
                                    </div>{" "}
                                  </div>{" "}
                                </div>{" "}
                              </CardContent>{" "}
                            </Card>
                          ))}
                        </div>
                      )}
                    </ScrollArea>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
              <div className="lg:col-span-2">
                {" "}
                {selectedDocumentId ? (
                  <Card>
                    {" "}
                    <CardHeader>
                      {" "}
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        {" "}
                        <div className="flex-1 min-w-0">
                          {" "}
                          {documentLoading ? (
                            <Skeleton className="h-7 w-3/4" />
                          ) : (
                            <>
                              {" "}
                              <CardTitle className="text-xl" data-testid="text-document-title">
                                {" "}
                                {selectedDocument?.title}
                              </CardTitle>{" "}
                              <CardDescription className="mt-1">
                                {" "}
                                <span className="mr-3">
                                  {" "}
                                  {selectedDocument?.framework || "No Framework Assigned"}
                                </span>{" "}
                                <span>
                                  {formatTemplateType(selectedDocument?.templateType || "")}
                                </span>{" "}
                              </CardDescription>{" "}
                            </>
                          )}
                        </div>{" "}
                        {selectedDocument && <StatusBadge status={selectedDocument.status} />}
                      </div>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      {documentLoading ? (
                        <DocumentDetailSkeleton />
                      ) : selectedDocument ? (
                        <Tabs defaultValue="content" className="space-y-4">
                          {" "}
                          <TabsList>
                            {" "}
                            <TabsTrigger value="content" data-testid="tab-document-content">
                              {" "}
                              <FileText className="h-4 w-4 mr-2" /> Content
                            </TabsTrigger>{" "}
                            <TabsTrigger value="actions" data-testid="tab-document-actions">
                              {" "}
                              <Sparkles className="h-4 w-4 mr-2" /> Actions
                            </TabsTrigger>{" "}
                          </TabsList>{" "}
                          <TabsContent value="content" className="space-y-4">
                            {" "}
                            <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground pb-2 border-b">
                              {" "}
                              <span> {selectedDocument.sections?.length || 0} sections</span>{" "}
                              <span>
                                {" "}
                                {(selectedDocument.totalWordCount || 0).toLocaleString()} total
                                words
                              </span>{" "}
                            </div>{" "}
                            <ScrollArea className="h-[400px]">
                              {" "}
                              <Accordion type="multiple" className="space-y-2">
                                {" "}
                                {selectedDocument.sections?.map((section) => (
                                  <AccordionItem
                                    key={section.id}
                                    value={`section-${section.id}`}
                                    className="border rounded-md px-4"
                                    data-testid={`accordion-section-${section.id}`}
                                  >
                                    {" "}
                                    <AccordionTrigger className="text-sm font-medium">
                                      {" "}
                                      <div className="flex items-center justify-between w-full mr-2">
                                        {" "}
                                        <span>{section.sectionTitle}</span>{" "}
                                        <Badge variant="secondary" className="text-xs">
                                          {" "}
                                          {(section.wordCount || 0).toLocaleString()} words
                                        </Badge>{" "}
                                      </div>
                                    </AccordionTrigger>{" "}
                                    <AccordionContent>
                                      {" "}
                                      <div className="space-y-3">
                                        {" "}
                                        <div className="prose prose-sm max-w-none dark:prose-invert">
                                          {" "}
                                          <div className="whitespace-pre-wrap text-sm">
                                            {" "}
                                            {section.content}
                                          </div>{" "}
                                        </div>{" "}
                                        <div className="flex items-center justify-between pt-2 border-t">
                                          {" "}
                                          <span className="text-xs text-muted-foreground">
                                            {" "}
                                            Generated:{" "}
                                            {section.generatedAt
                                              ? format(
                                                  new Date(section.generatedAt),
                                                  "MMM d, yyyy h:mm a",
                                                )
                                              : "N/A"}
                                          </span>{" "}
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                              regenerateSectionMutation.mutate({
                                                documentId: selectedDocument.id,
                                                sectionId: section.id,
                                              })
                                            }
                                            disabled={regenerateSectionMutation.isPending}
                                            data-testid={`button-regenerate-section-${section.id}`}
                                          >
                                            {" "}
                                            {regenerateSectionMutation.isPending ? (
                                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            ) : (
                                              <RefreshCw className="h-4 w-4 mr-2" />
                                            )}
                                            Regenerate
                                          </Button>{" "}
                                        </div>{" "}
                                      </div>{" "}
                                    </AccordionContent>{" "}
                                  </AccordionItem>
                                ))}
                              </Accordion>{" "}
                            </ScrollArea>{" "}
                          </TabsContent>{" "}
                          <TabsContent value="actions" className="space-y-6">
                            {" "}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {" "}
                              <Card>
                                {" "}
                                <CardHeader className="pb-2">
                                  {" "}
                                  <CardTitle className="text-sm font-medium">
                                    {" "}
                                    Approval Workflow
                                  </CardTitle>{" "}
                                </CardHeader>{" "}
                                <CardContent className="space-y-2">
                                  {" "}
                                  {(selectedDocument.status === "draft" ||
                                    selectedDocument.status === "pending_review") && (
                                    <>
                                      {" "}
                                      <Button
                                        className="w-full bg-amber-500 hover:bg-amber-600 text-white"
                                        onClick={() =>
                                          updateStatusMutation.mutate({
                                            documentId: selectedDocument.id,
                                            status: "approved",
                                          })
                                        }
                                        disabled={updateStatusMutation.isPending}
                                        data-testid="button-approve"
                                      >
                                        {" "}
                                        <CheckCircle2 className="h-4 w-4 mr-2" /> Approve
                                      </Button>{" "}
                                      <Button
                                        variant="destructive"
                                        className="w-full"
                                        onClick={() => setRejectDialogOpen(true)}
                                        disabled={updateStatusMutation.isPending}
                                        data-testid="button-reject"
                                      >
                                        {" "}
                                        <XCircle className="h-4 w-4 mr-2" /> Reject
                                      </Button>{" "}
                                    </>
                                  )}
                                  {selectedDocument.status === "rejected" && (
                                    <Button
                                      className="w-full"
                                      onClick={() =>
                                        updateStatusMutation.mutate({
                                          documentId: selectedDocument.id,
                                          status: "draft",
                                        })
                                      }
                                      disabled={updateStatusMutation.isPending}
                                      data-testid="button-revert-to-draft"
                                    >
                                      {" "}
                                      <RefreshCw className="h-4 w-4 mr-2" /> Revert to Draft
                                    </Button>
                                  )}
                                  <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() =>
                                      updateStatusMutation.mutate({
                                        documentId: selectedDocument.id,
                                        status: "archived",
                                      })
                                    }
                                    disabled={
                                      updateStatusMutation.isPending ||
                                      selectedDocument.status === "archived"
                                    }
                                    data-testid="button-archive"
                                  >
                                    {" "}
                                    <Archive className="h-4 w-4 mr-2" /> Archive
                                  </Button>{" "}
                                </CardContent>{" "}
                              </Card>{" "}
                              <Card>
                                {" "}
                                <CardHeader className="pb-2">
                                  {" "}
                                  <CardTitle className="text-sm font-medium">
                                    {" "}
                                    Export Options
                                  </CardTitle>{" "}
                                </CardHeader>{" "}
                                <CardContent className="space-y-2">
                                  {" "}
                                  <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() =>
                                      handleExportDocument(selectedDocument.id, "docx")
                                    }
                                    data-testid="button-export-docx"
                                  >
                                    {" "}
                                    <FileDown className="h-4 w-4 mr-2" /> Export to DOCX
                                  </Button>{" "}
                                  <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => handleExportDocument(selectedDocument.id, "pdf")}
                                    data-testid="button-export-pdf"
                                  >
                                    {" "}
                                    <Download className="h-4 w-4 mr-2" /> Export to PDF
                                  </Button>{" "}
                                </CardContent>{" "}
                              </Card>{" "}
                              <Card>
                                {" "}
                                <CardHeader className="pb-2">
                                  {" "}
                                  <CardTitle className="text-sm font-medium">
                                    {" "}
                                    Content Generation
                                  </CardTitle>{" "}
                                </CardHeader>{" "}
                                <CardContent>
                                  {" "}
                                  <Button
                                    className="w-full"
                                    onClick={() =>
                                      generateMutation.mutate(selectedDocument.templateId)
                                    }
                                    disabled={
                                      generateMutation.isPending &&
                                      generateTemplateId === selectedDocument.templateId
                                    }
                                    data-testid="button-generate-content"
                                  >
                                    {" "}
                                    {generateMutation.isPending &&
                                    generateTemplateId === selectedDocument.templateId ? (
                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    ) : (
                                      <Sparkles className="h-4 w-4 mr-2" />
                                    )}
                                    Generate Content
                                  </Button>{" "}
                                </CardContent>{" "}
                              </Card>{" "}
                              <Card>
                                {" "}
                                <CardHeader className="pb-2">
                                  {" "}
                                  <CardTitle className="text-sm font-medium text-destructive">
                                    {" "}
                                    Danger Zone
                                  </CardTitle>{" "}
                                </CardHeader>{" "}
                                <CardContent>
                                  {" "}
                                  <Button
                                    variant="destructive"
                                    className="w-full"
                                    onClick={() => {
                                      setDocumentToDelete(selectedDocument);
                                      setShowDeleteConfirm(true);
                                    }}
                                    disabled={deleteMutation.isPending}
                                    data-testid="button-delete-document"
                                  >
                                    {" "}
                                    {deleteMutation.isPending ? (
                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    ) : (
                                      <Trash2 className="h-4 w-4 mr-2" />
                                    )}
                                    Delete Document
                                  </Button>{" "}
                                </CardContent>{" "}
                              </Card>{" "}
                            </div>{" "}
                            {selectedDocument.reviewNotes && (
                              <Card>
                                {" "}
                                <CardHeader className="pb-2">
                                  {" "}
                                  <CardTitle className="text-sm font-medium">
                                    {" "}
                                    Review Notes
                                  </CardTitle>{" "}
                                </CardHeader>{" "}
                                <CardContent>
                                  {" "}
                                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                    {" "}
                                    {selectedDocument.reviewNotes}
                                  </p>{" "}
                                </CardContent>{" "}
                              </Card>
                            )}
                          </TabsContent>{" "}
                        </Tabs>
                      ) : null}
                    </CardContent>{" "}
                  </Card>
                ) : (
                  <Card className="h-[600px] flex items-center justify-center">
                    {" "}
                    <div className="text-center text-muted-foreground">
                      {" "}
                      <Eye className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                      <h3 className="text-lg font-medium">Select a Document</h3>{" "}
                      <p className="text-sm mt-1">
                        {" "}
                        Choose a document from the list to view details
                      </p>{" "}
                    </div>{" "}
                  </Card>
                )}
              </div>{" "}
            </div>{" "}
          </TabsContent>{" "}
          <TabsContent value="browse" className="space-y-6">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <FolderOpen className="h-5 w-5 text-amber-500" /> Browse Template Library
                </CardTitle>{" "}
                <CardDescription>
                  {" "}
                  Search and deploy from {totalTemplates} compliance templates
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {" "}
                  <Button
                    variant="outline"
                    className="h-24 flex-col gap-2"
                    onClick={() => handleOpenBrowser("policy")}
                    data-testid="button-browse-policies"
                  >
                    {" "}
                    <FileText className="h-8 w-8 text-blue-500" />{" "}
                    <div className="text-center">
                      {" "}
                      <div className="font-medium">Policy Templates</div>{" "}
                      <div className="text-xs text-muted-foreground">
                        {stats?.policies.total || 0} available
                      </div>{" "}
                    </div>
                  </Button>{" "}
                  <Button
                    variant="outline"
                    className="h-24 flex-col gap-2"
                    onClick={() => handleOpenBrowser("assessment")}
                    data-testid="button-browse-assessments"
                  >
                    {" "}
                    <ClipboardCheck className="h-8 w-8 text-purple-500" />{" "}
                    <div className="text-center">
                      {" "}
                      <div className="font-medium">Assessment Templates</div>{" "}
                      <div className="text-xs text-muted-foreground">
                        {stats?.assessments.total || 0} available
                      </div>{" "}
                    </div>
                  </Button>{" "}
                  <Button
                    variant="outline"
                    className="h-24 flex-col gap-2"
                    onClick={() => handleOpenBrowser()}
                    data-testid="button-browse-all"
                  >
                    {" "}
                    <Search className="h-8 w-8 text-amber-500" />{" "}
                    <div className="text-center">
                      {" "}
                      <div className="font-medium">Search All</div>{" "}
                      <div className="text-xs text-muted-foreground">
                        {totalTemplates} total templates
                      </div>{" "}
                    </div>
                  </Button>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
          <TabsContent value="publish" className="space-y-6">
            {" "}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {" "}
              <div>
                {" "}
                <h2 className="text-xl font-semibold" data-testid="heading-publish">
                  {" "}
                  Publish to Customers
                </h2>{" "}
                <p className="text-muted-foreground text-sm mt-1">
                  Deploy approved templates to customer policy
                </p>{" "}
              </div>{" "}
              <Button
                onClick={() => setPublishModalOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                disabled={approvedDocuments.length === 0}
                data-testid="button-open-publish-modal"
              >
                {" "}
                <Send className="h-4 w-4 mr-2" /> Publish Templates
              </Button>{" "}
            </div>{" "}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {" "}
              <StatCard
                title="Approved Templates"
                value={approvedDocuments.length}
                subtitle="Ready for deployment"
                icon={CheckCircle2}
                gradient="from-emerald-500/10 to-emerald-600/5"
                testId="stat-approved-templates"
              />{" "}
              <StatCard
                title="Active Customers"
                value={activeOrganizations.length}
                subtitle="Available for deployment"
                icon={Users}
                gradient="from-blue-500/10 to-blue-600/5"
                testId="stat-active-customers"
              />{" "}
              <StatCard
                title="Recent Deployments"
                value={recentDeployments.length}
                subtitle="In the last 30 days"
                icon={History}
                gradient="from-purple-500/10 to-purple-600/5"
                testId="stat-recent-deployments"
              />{" "}
            </div>{" "}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {" "}
              <Card data-testid="card-approved-templates-list">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" /> Approved Templates
                  </CardTitle>{" "}
                  <CardDescription>
                    Templates ready to be published to customer
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {approvedDocuments.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      {" "}
                      <FileText className="h-12 w-12 mx-auto mb-4 opacity-30" />{" "}
                      <p>No approved templates yet</p>{" "}
                      <p className="text-sm">
                        Approve templates in the Content Studio tab first
                      </p>{" "}
                    </div>
                  ) : (
                    <ScrollArea className="h-[300px]">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        {approvedDocuments.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between p-3 rounded-lg border bg-card"
                            data-testid={`approved-doc-${doc.id}`}
                          >
                            {" "}
                            <div className="flex items-center gap-3">
                              {" "}
                              <FileText className="h-4 w-4 text-muted-foreground" />{" "}
                              <div>
                                {" "}
                                <div className="font-medium text-sm">{doc.title}</div>{" "}
                                <div className="text-xs text-muted-foreground">
                                  {" "}
                                  {formatTemplateType(doc.templateType)}{" "}
                                  {doc.framework ? `· ${doc.framework}` : ""}
                                </div>{" "}
                              </div>{" "}
                            </div>{" "}
                            <Badge variant="default" className="bg-emerald-600">
                              {" "}
                              {(doc.totalWordCount || 0).toLocaleString()} words
                            </Badge>{" "}
                          </div>
                        ))}
                      </div>{" "}
                    </ScrollArea>
                  )}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="card-deployment-history">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <History className="h-5 w-5 text-purple-500" /> Recent Deployments
                  </CardTitle>{" "}
                  <CardDescription>
                    History of template deployments to customers
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {recentDeployments.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      {" "}
                      <Send className="h-12 w-12 mx-auto mb-4 opacity-30" />{" "}
                      <p>No deployments yet</p>{" "}
                      <p className="text-sm">Publish templates to see deployment history</p>{" "}
                    </div>
                  ) : (
                    <ScrollArea className="h-[300px]">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        {recentDeployments.slice(0, 20).map((deployment) => (
                          <div
                            key={deployment.id}
                            className="flex items-center justify-between p-3 rounded-lg border bg-card"
                            data-testid={`deployment-${deployment.id}`}
                          >
                            {" "}
                            <div className="flex items-center gap-3">
                              {" "}
                              <Send className="h-4 w-4 text-emerald-500" />{" "}
                              <div>
                                {" "}
                                <div className="font-medium text-sm">
                                  {deployment.documentTitle}
                                </div>{" "}
                                <div className="text-xs text-muted-foreground">
                                  {" "}
                                  {format(new Date(deployment.deployedAt), "MMM d, yyyy h:mm a")}
                                </div>{" "}
                              </div>{" "}
                            </div>{" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Badge variant="outline" className="text-xs">
                                {" "}
                                v{deployment.version || 1}
                              </Badge>{" "}
                              <Badge
                                variant={deployment.status === "active" ? "success" : "secondary"}
                              >
                                {" "}
                                {formatDeploymentStatus(deployment.status)}
                              </Badge>{" "}
                              {deployment.status === "active" && (
                                <DropdownMenu>
                                  {" "}
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      className="h-6 w-6"
                                      data-testid={`button-deployment-actions-${deployment.id}`}
                                      aria-label="More actions"
                                    >
                                      {" "}
                                      <MoreHorizontal className="h-4 w-4" />{" "}
                                    </Button>
                                  </DropdownMenuTrigger>{" "}
                                  <DropdownMenuContent align="end">
                                    {" "}
                                    <DropdownMenuItem
                                      onClick={() => unpublishMutation.mutate([deployment.id])}
                                      disabled={unpublishMutation.isPending}
                                      className="text-destructive"
                                      data-testid={`menu-item-unpublish-${deployment.id}`}
                                    >
                                      {" "}
                                      <XCircle className="h-4 w-4 mr-2" /> Revoke Deployment
                                    </DropdownMenuItem>{" "}
                                  </DropdownMenuContent>{" "}
                                </DropdownMenu>
                              )}
                            </div>{" "}
                          </div>
                        ))}
                      </div>{" "}
                    </ScrollArea>
                  )}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </TabsContent>{" "}
        </Tabs>{" "}
      </div>{" "}
      <TemplateBrowserModal
        open={browserOpen}
        onOpenChange={setBrowserOpen}
        initialCategory={selectedCategory}
        initialType={selectedType}
      />{" "}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        {" "}
        <DialogContent>
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Reject Document</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Provide notes explaining why this document is being rejected.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="reject-notes">Review Notes</Label>{" "}
              <Textarea
                id="reject-notes"
                placeholder="Enter your feedback..."
                value={rejectNotes}
                onChange={(e) => setRejectNotes(e.target.value)}
                rows={4}
                data-testid="textarea-reject-notes"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setRejectDialogOpen(false)}
              data-testid="button-cancel-reject"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              variant="destructive"
              onClick={handleReject}
              data-testid="button-confirm-reject"
            >
              {" "}
              Reject Document
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={publishModalOpen} onOpenChange={setPublishModalOpen}>
        {" "}
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <Send className="h-5 w-5 text-emerald-500" /> Publish Templates to Customers
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Select approved templates and customer organizations to deploy policies.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            {" "}
            <div className="space-y-4">
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <Label className="text-base font-semibold">
                  Templates ({approvedDocuments.length})
                </Label>{" "}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={selectAllDocs}
                  data-testid="button-select-all-docs"
                >
                  {" "}
                  {selectedDocsForPublish.size === approvedDocuments.length
                    ? "Deselect All"
                    : "Select All"}
                </Button>{" "}
              </div>{" "}
              <ScrollArea className="h-[300px] border rounded-lg p-2">
                {" "}
                {approvedDocuments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {" "}
                    <p className="text-sm">No approved templates available</p>{" "}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {" "}
                    {approvedDocuments.map((doc) => (
                      <div
                        key={doc.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedDocsForPublish.has(doc.id)
                            ? "border-emerald-500 bg-emerald-500/10"
                            : "hover:bg-muted/50"
                        }`}
                        onClick={() => toggleDocSelection(doc.id)}
                        data-testid={`publish-doc-${doc.id}`}
                      >
                        {" "}
                        <Checkbox
                          checked={selectedDocsForPublish.has(doc.id)}
                          onCheckedChange={() => toggleDocSelection(doc.id)}
                        />{" "}
                        <div className="flex-1 min-w-0">
                          {" "}
                          <div className="font-medium text-sm truncate">{doc.title}</div>{" "}
                          <div className="text-xs text-muted-foreground">
                            {" "}
                            {formatTemplateType(doc.templateType)}{" "}
                            {doc.framework ? `· ${doc.framework}` : ""}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>{" "}
              <div className="text-sm text-muted-foreground">
                {" "}
                {selectedDocsForPublish.size} template(s) selected
              </div>{" "}
            </div>{" "}
            <div className="space-y-4">
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <Label className="text-base font-semibold">
                  Customers ({activeOrganizations.length})
                </Label>{" "}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={selectAllOrgs}
                  data-testid="button-select-all-orgs"
                >
                  {" "}
                  {selectedOrgsForPublish.size === activeOrganizations.length
                    ? "Deselect All"
                    : "Select All"}
                </Button>{" "}
              </div>{" "}
              <ScrollArea className="h-[300px] border rounded-lg p-2">
                {" "}
                {activeOrganizations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {" "}
                    <p className="text-sm">No active customers available</p>{" "}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {" "}
                    {activeOrganizations.map((org) => (
                      <div
                        key={org.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedOrgsForPublish.has(org.id)
                            ? "border-blue-500 bg-blue-500/10"
                            : "hover:bg-muted/50"
                        }`}
                        onClick={() => toggleOrgSelection(org.id)}
                        data-testid={`publish-org-${org.id}`}
                      >
                        {" "}
                        <Checkbox
                          checked={selectedOrgsForPublish.has(org.id)}
                          onCheckedChange={() => toggleOrgSelection(org.id)}
                        />{" "}
                        <div className="flex-1 min-w-0">
                          {" "}
                          <div className="font-medium text-sm truncate">
                            {" "}
                            {org.companyName || org.name}
                          </div>{" "}
                          <div className="text-xs text-muted-foreground flex items-center gap-2">
                            {" "}
                            <Badge variant="outline" className="text-xs">
                              {" "}
                              {formatSubscriptionTier(org.subscriptionTier)}
                            </Badge>{" "}
                            <span>{org.industry || "No Industry"}</span>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>{" "}
              <div className="text-sm text-muted-foreground">
                {" "}
                {selectedOrgsForPublish.size} customer(s) selected
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter className="flex items-center justify-between gap-4">
            {" "}
            <div className="text-sm text-muted-foreground">
              {" "}
              Will create {selectedDocsForPublish.size * selectedOrgsForPublish.size} deployment(s)
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Button
                variant="outline"
                onClick={() => {
                  setPublishModalOpen(false);
                  setSelectedDocsForPublish(new Set());
                  setSelectedOrgsForPublish(new Set());
                }}
                data-testid="button-cancel-publish"
              >
                {" "}
                Cancel
              </Button>{" "}
              <Button
                onClick={handlePublish}
                disabled={
                  publishMutation.isPending ||
                  selectedDocsForPublish.size === 0 ||
                  selectedOrgsForPublish.size === 0
                }
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                data-testid="button-confirm-publish"
              >
                {" "}
                {publishMutation.isPending ? (
                  <>
                    {" "}
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Publishing...
                  </>
                ) : (
                  <>
                    {" "}
                    <Send className="h-4 w-4 mr-2" /> Publish to Customers
                  </>
                )}
              </Button>{" "}
            </div>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <ConfirmDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        onConfirm={() => {
          if (documentToDelete) {
            deleteMutation.mutate(documentToDelete.id);
            setShowDeleteConfirm(false);
            setDocumentToDelete(null);
          }
        }}
        title="Delete Document"
        description={
          <>
            {" "}
            <p>
              Are you sure you want to delete <strong>"{documentToDelete?.title}"</strong>?
            </p>{" "}
            <p className="mt-2">This action cannot be undone.</p>{" "}
          </>
        }
        confirmText="Delete Document"
        variant="destructive"
        isLoading={deleteMutation.isPending}
      />{" "}
    </div>
  );
}
