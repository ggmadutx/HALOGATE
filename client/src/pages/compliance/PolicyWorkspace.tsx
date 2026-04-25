import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useLocation, useSearch } from "wouter";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
} from "@/components/ui/dialog";
import {
  FileText,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Clock,
  CheckCircle,
  AlertTriangle,
  GitBranch,
  History,
  FileEdit,
  Plus,
  Shield,
  Globe,
  Building2,
  Scale,
  Lock,
  Database,
  ArrowRight,
  Calendar,
  User,
  ChevronRight,
  ChevronDown,
  Copy,
  Loader2,
  RefreshCw,
  MoreHorizontal,
  Trash2,
  Send,
  Archive,
  Layers,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { format, formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { PolicyHierarchyVisualization } from "@/components/policies/PolicyHierarchyVisualization";
import { SmartCascadePanel } from "@/components/guidance/SmartCascadePanel";
import { PolicyVersionComparison } from "@/components/policies/PolicyVersionComparison";
import { PolicyTemplatesTab } from "./PolicyTemplates";

interface TeamMember {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

interface Policy {
  id: string;
  title: string;
  type: string;
  status: "active" | "draft" | "under_review" | "archived" | "published";
  version: string;
  lastReviewed?: string;
  nextReview?: string;
  owner?: string;
  frameworks: string[];
  category: string;
  createdAt?: string;
  orgProfileId?: string | null;
}

interface PolicyTemplate {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  documentType?: string;
  framework: string;
  description: string;
  complexity: "basic" | "intermediate" | "advanced";
  sections: number;
  downloads?: number;
  downloadCount?: number;
  wordCount?: number;
  rating?: number;
  createdAt?: string;
  updatedAt?: string;
  lastUpdated?: string;
  isBuiltIn?: boolean;
  content?: string;
  tags?: string[];
}

interface VersionEntry {
  id: string;
  policyId: string;
  policyTitle?: string;
  version: string;
  changeType: "created" | "updated" | "approved" | "published";
  author: string;
  createdAt?: string;
  summary?: string;
  changes?: string[];
}

interface DraftPolicy {
  id: string;
  title: string;
  type: string;
  author: string;
  createdAt: string;
  updatedAt?: string;
  completionPercent: number;
  reviewers?: string[];
  status: "in_progress" | "pending_review" | "needs_revision";
  content?: string;
  templateId?: string;
}

const statusColors: Record<string, string> = {
  active: "bg-green-500/10 text-green-600 dark:text-green-400",
  published: "bg-green-500/10 text-green-600 dark:text-green-400",
  draft: "bg-gray-500/10 text-gray-600 dark:text-gray-400",
  under_review: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  archived: "bg-red-500/10 text-red-600 dark:text-red-400",
  in_progress: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  pending_review: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  needs_revision: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
};

const complexityColors: Record<string, string> = {
  basic: "bg-green-500/10 text-green-600 dark:text-green-400",
  intermediate: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  advanced: "bg-red-500/10 text-red-600 dark:text-red-400",
};

const categoryIcons: Record<string, React.ElementType> = {
  "Core Privacy": Shield,
  Security: Lock,
  "Jurisdiction-Specific": Globe,
  "HR Privacy": User,
  "Legal Agreements": Scale,
  Operations: FileText,
  "Industry-Specific": Building2,
  Technical: Database,
  "Vendor Management": Building2,
  "Data Management": Database,
  Privacy: Shield,
};

// Human-readable type names mapping
const typeLabels: Record<string, string> = {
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
};

// Format raw type values to human-readable labels
const formatPolicyType = (type: string): string => {
  if (typeLabels[type]) return typeLabels[type];
  // Fallback: convert snake_case to Title Case
  return type
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

// Human-readable change type labels
const changeTypeLabels: Record<string, string> = {
  created: "Created",
  updated: "Updated",
  approved: "Approved",
  published: "Published",
  archived: "Archived",
  revision: "Revision",
  draft: "Draft",
  review: "Under Review",
  rejected: "Rejected",
};

// Format change type for version history
const getChangeTypeLabel = (changeType: string): string => {
  if (changeTypeLabels[changeType]) return changeTypeLabels[changeType];
  // Fallback: capitalize first letter
  return changeType.charAt(0).toUpperCase() + changeType.slice(1).toLowerCase();
};

export default function PolicyWorkspace() {
  const [location, setLocation] = useLocation();
  const isAdminContext = location.startsWith("/halogate-admin");
  const basePath = isAdminContext ? "/halogate-admin/policies" : "/policy-workspace";
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const topTabParam = searchParams.get("tab");
  const { deepLinkPolicyId, deepLinkTenantId } = useMemo(() => {
    const params = new URLSearchParams(searchString);
    return {
      deepLinkPolicyId: params.get("id") ?? params.get("policy") ?? undefined,
      deepLinkTenantId: params.get("tenantId") ?? undefined,
    };
  }, [searchString]);
  const [topLevelTab, setTopLevelTab] = useState(
    topTabParam === "template-library" ? "template-library" : "workspace",
  );

  const handleTopLevelTabChange = useCallback(
    (value: string) => {
      setTopLevelTab(value);
      setLocation(`${basePath}${value === "workspace" ? "" : `?tab=${value}`}`, { replace: true });
    },
    [setLocation, basePath],
  );

  useEffect(() => {
    const newTab = topTabParam === "template-library" ? "template-library" : "workspace";
    setTopLevelTab(newTab);
  }, [topTabParam]);

  const [activeTab, setActiveTab] = useState("all-policies");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState(""); // For input field
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [frameworkFilter, setFrameworkFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<PolicyTemplate | null>(null);
  const [selectedVersion, setSelectedVersion] = useState<VersionEntry | null>(null);
  const [hasAttemptedSeed, setHasAttemptedSeed] = useState(false);
  const [versionComparisonOpen, setVersionComparisonOpen] = useState(false);
  const [comparisonPolicyId, setComparisonPolicyId] = useState<string | null>(null);
  const [comparisonPolicyTitle, setComparisonPolicyTitle] = useState<string>("");
  const [comparisonCurrentVersion, setComparisonCurrentVersion] = useState<string>("1.0");

  // UX improvements: collapsible hierarchy and bulk selection
  const [hierarchyExpanded, setHierarchyExpanded] = useState(false);
  const [selectedPolicyIds, setSelectedPolicyIds] = useState<Set<string>>(new Set());

  const { toast } = useToast();

  // Debounce search input - update searchQuery after 300ms of no typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const {
    data: policies = [],
    isLoading: policiesLoading,
    isError: policiesError,
  } = useQuery<Policy[]>({
    queryKey: ["/api/policies", { search: searchQuery }],
  });

  // Use static template library which has 327 real templates vs database which has fewer
  const {
    data: templatesResponse,
    isLoading: templatesLoading,
    isError: templatesError,
  } = useQuery<{ templates: PolicyTemplate[]; total: number }>({
    queryKey: ["/api/template-library/policies"],
  });
  const templates = templatesResponse?.templates || [];

  const {
    data: drafts = [],
    isLoading: draftsLoading,
    isError: draftsError,
  } = useQuery<DraftPolicy[]>({
    queryKey: ["/api/policy-drafts", { search: searchQuery }],
  });

  const {
    data: versionHistory = [],
    isLoading: historyLoading,
    isError: historyError,
  } = useQuery<VersionEntry[]>({
    queryKey: ["/api/policy-version-history"],
  });

  const { data: teamMembers = [] } = useQuery<TeamMember[]>({
    queryKey: ["/api/team"],
  });

  const updatePolicyOwnerMutation = useMutation({
    mutationFn: ({ policyId, owner }: { policyId: string; owner: string }) =>
      apiRequest("PATCH", `/api/policies/${policyId}`, { owner }),
    onSuccess: async (response) => {
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      // Update the selected policy with the response data
      if (selectedPolicy && response) {
        try {
          const data = await response.json();
          setSelectedPolicy(data as Policy);
        } catch {
          // Response may already be parsed
        }
      }
      toast({
        title: "Owner Updated",
        description: "Policy owner has been assigned successfully.",
      });
    },
    onError: (error: any) => {
      console.error("Policy owner update error:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to update policy owner.",
        variant: "destructive",
      });
    },
  });

  const seedTemplatesMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/policy-templates/seed"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policy-templates"] });
      toast({
        title: "Templates Seeded",
        description: "Policy templates have been added to the database.",
      });
    },
    onError: (error: any) => {
      if (!error?.message?.includes("already exist")) {
        toast({
          title: "Seeding Failed",
          description: error?.message || "Failed to seed templates.",
          variant: "destructive",
        });
      }
    },
  });

  const createDraftMutation = useMutation({
    mutationFn: (data: Partial<DraftPolicy>) => apiRequest("POST", "/api/policy-drafts", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policy-drafts"] });
      toast({ title: "Draft Created", description: "New policy draft created successfully." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create draft.",
        variant: "destructive",
      });
    },
  });

  const publishDraftMutation = useMutation({
    mutationFn: (draftId: string) => apiRequest("POST", `/api/policy-drafts/${draftId}/publish`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policy-drafts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/policy-version-history"] });
      toast({
        title: "Draft Published",
        description: "Draft has been published as an active policy.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to publish draft.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (
      !templatesLoading &&
      templates.length === 0 &&
      !hasAttemptedSeed &&
      !seedTemplatesMutation.isPending
    ) {
      setHasAttemptedSeed(true);
      seedTemplatesMutation.mutate();
    }
  }, [templatesLoading, templates.length, hasAttemptedSeed, seedTemplatesMutation.isPending]);

  const isLoading = policiesLoading || templatesLoading || draftsLoading || historyLoading;

  // Header metrics use the tenant-scoped list when a tenantId deep link is
  // present so stats reflect the visible (scoped) policies, not the raw set.
  const statsPolicies = deepLinkTenantId
    ? policies.filter((p) => p.orgProfileId === deepLinkTenantId)
    : policies;
  const totalPolicies = statsPolicies.length;
  const activePolicies = statsPolicies.filter(
    (p) => p.status === "active" || p.status === "published",
  ).length;
  const draftPolicies = statsPolicies.filter((p) => p.status === "draft").length;
  const pendingReviews =
    statsPolicies.filter((p) => p.status === "under_review").length +
    drafts.filter((d) => d.status === "pending_review").length;
  const totalTemplates = templates.length;
  const draftCount = drafts.length;

  // Bulk selection helpers
  const togglePolicySelection = (policyId: string) => {
    setSelectedPolicyIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(policyId)) {
        newSet.delete(policyId);
      } else {
        newSet.add(policyId);
      }
      return newSet;
    });
  };

  const toggleAllPolicies = () => {
    if (selectedPolicyIds.size === filteredPolicies.length) {
      setSelectedPolicyIds(new Set());
    } else {
      setSelectedPolicyIds(new Set(filteredPolicies.map((p) => p.id)));
    }
  };

  const bulkActionMutation = useMutation({
    mutationFn: ({ policyIds, action }: { policyIds: string[]; action: string }) =>
      apiRequest("POST", "/api/policies/bulk-action", { policyIds, action }),
    onSuccess: (data: any, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      const { success, failed, total } = data;

      const actionPastTense =
        {
          publish: "published",
          archive: "archived",
          delete: "deleted",
          export: "exported",
        }[variables.action] || variables.action;

      if (failed.length === 0) {
        toast({
          title: "Success",
          description: `Successfully${actionPastTense}${success.length}${success.length === 1 ? "policy" : "policies"}`,
        });
      } else {
        toast({
          title: "Partial Success",
          description: `${actionPastTense}${success.length}of${total}policies`,
          variant: "default",
        });
      }

      setSelectedPolicyIds(new Set());
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to perform bulk operation.",
        variant: "destructive",
      });
    },
  });

  const handleBulkAction = (action: "publish" | "archive" | "delete" | "export") => {
    const policyIds = Array.from(selectedPolicyIds);
    const count = policyIds.length;

    // Show confirmation for destructive actions
    if (action === "delete") {
      if (
        !confirm(
          `Are you sure you want to delete ${count} ${count === 1 ? "policy" : "policies"}? This action cannot be undone.`,
        )
      ) {
        return;
      }
    }

    if (action === "archive") {
      if (!confirm(`Archive ${count} ${count === 1 ? "policy" : "policies"}?`)) {
        return;
      }
    }

    bulkActionMutation.mutate({ policyIds, action });
  };

  // Tenant-scoped policies: when a tenant is in scope, only consider
  // policies that belong to that tenant. We use this scoped list both for
  // display and for resolving deep links so staff cannot accidentally open
  // a record that lives outside the active tenant context.
  const tenantScopedPolicies = useMemo(() => {
    if (!deepLinkTenantId) return policies;
    return policies.filter((p) => p.orgProfileId === deepLinkTenantId);
  }, [policies, deepLinkTenantId]);

  // Server-side search is now handled by the API, client-side filtering for status/framework only
  const filteredPolicies = tenantScopedPolicies.filter((policy) => {
    if (statusFilter !== "all" && policy.status !== statusFilter) return false;
    if (frameworkFilter !== "all" && !(policy.frameworks || []).includes(frameworkFilter))
      return false;
    return true;
  });

  // Auto-open the deep-linked policy detail dialog once the matching
  // tenant-scoped record loads.
  const openedDeepLinkRef = useRef<string | null>(null);
  useEffect(() => {
    if (!deepLinkPolicyId || openedDeepLinkRef.current === deepLinkPolicyId) return;
    const match = tenantScopedPolicies.find((p) => p.id === deepLinkPolicyId);
    if (match) {
      openedDeepLinkRef.current = deepLinkPolicyId;
      setSelectedPolicy(match);
    }
  }, [deepLinkPolicyId, tenantScopedPolicies]);

  const filteredTemplates = templates.filter((template) => {
    // Client-side search for templates from static library
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        template.name.toLowerCase().includes(query) ||
        template.description.toLowerCase().includes(query) ||
        template.category.toLowerCase().includes(query) ||
        template.framework.toLowerCase().includes(query) ||
        (template.tags || []).some((tag) => tag.toLowerCase().includes(query));
      if (!matchesSearch) return false;
    }
    if (categoryFilter !== "all" && template.category !== categoryFilter) return false;
    if (frameworkFilter !== "all" && template.framework !== frameworkFilter) return false;
    return true;
  });

  const allFrameworks = Array.from(
    new Set(policies.flatMap((p) => p.frameworks || []).concat(templates.map((t) => t.framework))),
  ).sort();
  const allCategories = Array.from(new Set(templates.map((t) => t.category))).sort();

  const handleCreateFromTemplate = (template: PolicyTemplate) => {
    createDraftMutation.mutate({
      title: template.name,
      type: template.category,
      status: "in_progress",
      completionPercent: 10,
      content: template.content || "",
      templateId: template.id,
    });
    setSelectedTemplate(null);
  };

  const openVersionComparison = (policyId: string, title: string, version: string) => {
    setComparisonPolicyId(policyId);
    setComparisonPolicyTitle(title);
    setComparisonCurrentVersion(version);
    setVersionComparisonOpen(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="page-policy-workspace-loading">
        {" "}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold flex items-center gap-2">
              {" "}
              <FileText className="h-6 w-6 text-primary" /> Policy Workspace
            </h1>{" "}
            <p className="text-muted-foreground">Loading policy data...</p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              {" "}
              <CardContent className="pt-6">
                {" "}
                <Skeleton className="h-8 w-24 mb-2" /> <Skeleton className="h-10 w-16" />{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="space-y-4">
              {" "}
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-policy-workspace">
      {" "}
      <PageBreadcrumb className="mb-4" />{" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            {" "}
            <FileText className="h-6 w-6 text-primary" /> Policy Workspace
          </h1>{" "}
          <p className="text-muted-foreground">Manage policies, templates</p>{" "}
        </div>{" "}
        <div className="flex gap-2 flex-wrap">
          {" "}
          {templates.length === 0 && (
            <Button
              variant="outline"
              onClick={() => seedTemplatesMutation.mutate()}
              disabled={seedTemplatesMutation.isPending}
              data-testid="button-seed-templates"
            >
              {" "}
              {seedTemplatesMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Seed Templates
            </Button>
          )}
          <Button
            data-testid="button-create-policy"
            onClick={() => {
              handleTopLevelTabChange("templates");
              toast({
                title: "Select Template",
                description: "Choose a policy template to begin creating your",
              });
            }}
          >
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Create Policy
          </Button>{" "}
          <GriotActionButton
            actionId="policy.draft"
            label="Draft new policy"
            context={{ module: "policy" }}
          />{" "}
          <GriotActionButton
            actionId="policy.improve"
            label="Improve a policy"
            context={{ module: "policy" }}
          />{" "}
        </div>{" "}
      </div>{" "}
      <Tabs value={topLevelTab} onValueChange={handleTopLevelTabChange} className="w-full">
        {" "}
        <TabsList data-testid="top-level-tabs">
          {" "}
          <TabsTrigger value="workspace" data-testid="tab-top-workspace">
            {" "}
            <FileText className="h-4 w-4 mr-2" /> Workspace
          </TabsTrigger>{" "}
          <TabsTrigger value="template-library" data-testid="tab-top-template-library">
            {" "}
            <Layers className="h-4 w-4 mr-2" /> Template Library
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="template-library" className="mt-4">
          {" "}
          <PolicyTemplatesTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="workspace" className="mt-4 space-y-6">
          {" "}
          {/* Compact inline stats - less vertical space */}
          <div
            className="flex flex-wrap gap-4 items-center p-4 rounded-lg bg-muted/30 border"
            data-testid="policy-stats-bar"
          >
            {" "}
            <div className="flex items-center gap-2" data-testid="metric-total-policies">
              {" "}
              <FileText className="h-4 w-4 text-primary" />{" "}
              <span className="text-sm font-medium">{totalPolicies} Policies</span>{" "}
            </div>{" "}
            <div className="w-px h-4 bg-border" />{" "}
            <div className="flex items-center gap-2" data-testid="metric-active-policies">
              {" "}
              <CheckCircle className="h-4 w-4 text-green-500" />{" "}
              <span className="text-sm">{activePolicies} Active</span>{" "}
            </div>{" "}
            <div className="flex items-center gap-2" data-testid="metric-draft-policies">
              {" "}
              <FileEdit className="h-4 w-4 text-gray-500" />{" "}
              <span className="text-sm">{draftPolicies} Draft</span>{" "}
            </div>{" "}
            {pendingReviews > 0 && (
              <div className="flex items-center gap-2" data-testid="metric-pending-reviews">
                {" "}
                <Clock className="h-4 w-4 text-yellow-500" />{" "}
                <span className="text-sm">{pendingReviews} Pending Review</span>{" "}
              </div>
            )}
            <div className="w-px h-4 bg-border" />{" "}
            <div className="flex items-center gap-2" data-testid="metric-templates">
              {" "}
              <Copy className="h-4 w-4 text-blue-500" />{" "}
              <span className="text-sm">{totalTemplates} Templates</span>{" "}
            </div>{" "}
            {draftCount > 0 && (
              <div className="flex items-center gap-2" data-testid="metric-drafts">
                {" "}
                <FileEdit className="h-4 w-4 text-purple-500" />{" "}
                <span className="text-sm">{draftCount} Work in Progress</span>{" "}
              </div>
            )}
          </div>{" "}
          <div className="flex flex-col gap-6">
            {" "}
            {/* Collapsible Document Hierarchy - collapsed by default */}
            <Collapsible open={hierarchyExpanded} onOpenChange={setHierarchyExpanded}>
              {" "}
              <Card>
                {" "}
                <CardHeader
                  className="cursor-pointer hover-elevate py-3"
                  onClick={() => setHierarchyExpanded(!hierarchyExpanded)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setHierarchyExpanded(!hierarchyExpanded);
                    }
                  }}
                >
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Layers className="h-4 w-4 text-primary" />{" "}
                      <CardTitle className="text-sm font-medium">Document Hierarchy</CardTitle>{" "}
                      <Badge variant="outline" className="text-xs">
                        Reference
                      </Badge>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2 text-muted-foreground">
                      {" "}
                      <span className="text-xs">
                        {hierarchyExpanded ? "Hide" : "Show"} pyramid
                      </span>{" "}
                      {hierarchyExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CollapsibleContent>
                  {" "}
                  <CardContent className="pt-0">
                    {" "}
                    <PolicyHierarchyVisualization
                      onLevelClick={(level) => {
                        setActiveTab("templates");
                      }}
                      className="border-0 shadow-none"
                    />{" "}
                  </CardContent>{" "}
                </CollapsibleContent>{" "}
              </Card>{" "}
            </Collapsible>{" "}
            <div>
              {" "}
              <Card>
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    {" "}
                    <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-4">
                      {" "}
                      <TabsList>
                        {" "}
                        <TabsTrigger value="all-policies" data-testid="tab-all-policies">
                          {" "}
                          <FileText className="h-4 w-4 mr-2" /> All Policies
                        </TabsTrigger>{" "}
                        <TabsTrigger value="templates" data-testid="tab-templates">
                          {" "}
                          <Copy className="h-4 w-4 mr-2" /> Templates
                        </TabsTrigger>{" "}
                        <TabsTrigger value="version-history" data-testid="tab-version-history">
                          {" "}
                          <History className="h-4 w-4 mr-2" /> Version History
                        </TabsTrigger>{" "}
                        <TabsTrigger value="drafts" data-testid="tab-drafts">
                          {" "}
                          <FileEdit className="h-4 w-4 mr-2" /> Drafts
                        </TabsTrigger>{" "}
                      </TabsList>{" "}
                      <div className="flex gap-2 flex-wrap">
                        {" "}
                        <div className="relative">
                          {" "}
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                          <Input
                            placeholder="Search policies, content, descriptions..."
                            className="pl-9 w-[300px]"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            data-testid="input-search"
                          />{" "}
                          {searchQuery && (
                            <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-muted-foreground">
                              {" "}
                              {policiesLoading || templatesLoading || draftsLoading ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <span className="text-green-600">✓</span>
                              )}
                            </span>
                          )}
                        </div>{" "}
                        {(activeTab === "all-policies" || activeTab === "templates") && (
                          <Select value={frameworkFilter} onValueChange={setFrameworkFilter}>
                            {" "}
                            <SelectTrigger className="w-[150px]" data-testid="select-framework">
                              {" "}
                              <SelectValue placeholder="Framework" />{" "}
                            </SelectTrigger>{" "}
                            <SelectContent>
                              {" "}
                              <SelectItem value="all">All Frameworks</SelectItem>{" "}
                              {allFrameworks.map((fw) => (
                                <SelectItem key={fw} value={fw}>
                                  {fw}
                                </SelectItem>
                              ))}
                            </SelectContent>{" "}
                          </Select>
                        )}
                        {activeTab === "all-policies" && (
                          <Select value={statusFilter} onValueChange={setStatusFilter}>
                            {" "}
                            <SelectTrigger className="w-[130px]" data-testid="select-status">
                              {" "}
                              <SelectValue placeholder="Status" />{" "}
                            </SelectTrigger>{" "}
                            <SelectContent>
                              {" "}
                              <SelectItem value="all">All Status</SelectItem>{" "}
                              <SelectItem value="active">Active</SelectItem>{" "}
                              <SelectItem value="published">Published</SelectItem>{" "}
                              <SelectItem value="draft">Draft</SelectItem>{" "}
                              <SelectItem value="under_review">Under Review</SelectItem>{" "}
                              <SelectItem value="archived">Archived</SelectItem>{" "}
                            </SelectContent>{" "}
                          </Select>
                        )}
                        {activeTab === "templates" && (
                          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            {" "}
                            <SelectTrigger className="w-[150px]" data-testid="select-category">
                              {" "}
                              <SelectValue placeholder="Category" />{" "}
                            </SelectTrigger>{" "}
                            <SelectContent>
                              {" "}
                              <SelectItem value="all">All Categories</SelectItem>{" "}
                              {allCategories.map((cat) => (
                                <SelectItem key={cat} value={cat}>
                                  {cat}
                                </SelectItem>
                              ))}
                            </SelectContent>{" "}
                          </Select>
                        )}
                      </div>{" "}
                    </div>{" "}
                    <TabsContent value="all-policies" className="mt-0">
                      {" "}
                      {/* Search results indicator */}
                      {searchQuery && (
                        <div className="mb-3 p-2 text-sm text-muted-foreground">
                          {" "}
                          Found <strong>{filteredPolicies.length}</strong>{" "}
                          {filteredPolicies.length === 1 ? "policy" : "policies"} matching "
                          {searchQuery}"
                        </div>
                      )}
                      {/* Bulk actions bar - appears when policies are selected */}
                      {selectedPolicyIds.size > 0 && (
                        <div
                          className="flex items-center gap-3 p-3 mb-3 rounded-lg bg-primary/10 border border-primary/20"
                          data-testid="bulk-actions-bar"
                        >
                          {" "}
                          <span className="text-sm font-medium">
                            {selectedPolicyIds.size} selected
                          </span>{" "}
                          <div className="flex-1" />{" "}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleBulkAction("export")}
                            disabled={bulkActionMutation.isPending}
                            data-testid="button-bulk-export"
                          >
                            {" "}
                            {bulkActionMutation.isPending ? (
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            ) : (
                              <Download className="h-3 w-3 mr-1" />
                            )}
                            Export
                          </Button>{" "}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleBulkAction("publish")}
                            disabled={bulkActionMutation.isPending}
                            data-testid="button-bulk-publish"
                          >
                            {" "}
                            {bulkActionMutation.isPending ? (
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            ) : (
                              <Send className="h-3 w-3 mr-1" />
                            )}
                            Publish
                          </Button>{" "}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleBulkAction("archive")}
                            disabled={bulkActionMutation.isPending}
                            data-testid="button-bulk-archive"
                          >
                            {" "}
                            {bulkActionMutation.isPending ? (
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            ) : (
                              <Archive className="h-3 w-3 mr-1" />
                            )}
                            Archive
                          </Button>{" "}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleBulkAction("delete")}
                            disabled={bulkActionMutation.isPending}
                            className="text-destructive hover:text-destructive"
                            data-testid="button-bulk-delete"
                          >
                            {" "}
                            {bulkActionMutation.isPending ? (
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3 mr-1" />
                            )}
                            Delete
                          </Button>{" "}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setSelectedPolicyIds(new Set())}
                            disabled={bulkActionMutation.isPending}
                            data-testid="button-clear-selection"
                          >
                            {" "}
                            Clear
                          </Button>{" "}
                        </div>
                      )}
                      <ScrollArea className="h-[500px]">
                        {" "}
                        <Table>
                          {" "}
                          <TableHeader>
                            {" "}
                            <TableRow>
                              {" "}
                              <TableHead className="w-[40px]">
                                {" "}
                                <Checkbox
                                  checked={
                                    filteredPolicies.length > 0 &&
                                    selectedPolicyIds.size === filteredPolicies.length
                                  }
                                  onCheckedChange={toggleAllPolicies}
                                  aria-label="Select all policies"
                                  data-testid="checkbox-select-all"
                                />{" "}
                              </TableHead>{" "}
                              <TableHead>Policy Name</TableHead> <TableHead>Type</TableHead>{" "}
                              <TableHead>Status</TableHead> <TableHead>Version</TableHead>{" "}
                              <TableHead>Frameworks</TableHead> <TableHead>Owner</TableHead>{" "}
                              <TableHead className="w-[100px]">Actions</TableHead>{" "}
                            </TableRow>{" "}
                          </TableHeader>{" "}
                          <TableBody>
                            {" "}
                            {filteredPolicies.length === 0 ? (
                              <TableRow>
                                {" "}
                                <TableCell colSpan={8} className="text-center py-8">
                                  <div className="flex flex-col items-center gap-2">
                                    <FileText className="h-8 w-8 text-muted-foreground/50" />
                                    <p className="font-medium text-foreground">No policies found</p>
                                    <p className="text-sm text-muted-foreground max-w-sm">
                                      Policies define your organization's compliance posture. Start
                                      by creating one from scratch or importing from a regulatory
                                      template.
                                    </p>
                                    <p className="text-xs text-muted-foreground/70 italic">
                                      Required under ISO 27001 Clause 5.2 and GDPR Art. 24 to
                                      demonstrate accountability.
                                    </p>
                                  </div>
                                </TableCell>{" "}
                              </TableRow>
                            ) : (
                              filteredPolicies.map((policy) => (
                                <TableRow
                                  key={policy.id}
                                  data-testid={`row-policy-${policy.id}`}
                                  className={selectedPolicyIds.has(policy.id) ? "bg-primary/5" : ""}
                                >
                                  {" "}
                                  <TableCell>
                                    {" "}
                                    <Checkbox
                                      checked={selectedPolicyIds.has(policy.id)}
                                      onCheckedChange={() => togglePolicySelection(policy.id)}
                                      aria-label={`Select ${policy.title}`}
                                      data-testid={`checkbox-policy-${policy.id}`}
                                    />{" "}
                                  </TableCell>{" "}
                                  <TableCell className="font-medium">{policy.title}</TableCell>{" "}
                                  <TableCell>
                                    {" "}
                                    <span className="text-muted-foreground">
                                      {formatPolicyType(policy.type)}
                                    </span>{" "}
                                  </TableCell>{" "}
                                  <TableCell>
                                    {" "}
                                    <Badge className={statusColors[policy.status] || ""}>
                                      {" "}
                                      {(policy.status || "unknown")
                                        .replace("_", " ")
                                        .replace(/\b\w/g, (l) => l.toUpperCase())}
                                    </Badge>{" "}
                                  </TableCell>{" "}
                                  <TableCell className="text-muted-foreground">
                                    {policy.version}
                                  </TableCell>{" "}
                                  <TableCell>
                                    {" "}
                                    {(policy.frameworks || []).length > 0 ? (
                                      <div className="flex gap-1 flex-wrap">
                                        {" "}
                                        {(policy.frameworks || []).slice(0, 2).map((fw) => (
                                          <Badge key={fw} variant="outline" className="text-xs">
                                            {fw}
                                          </Badge>
                                        ))}
                                        {(policy.frameworks || []).length > 2 && (
                                          <Badge variant="outline" className="text-xs">
                                            +{(policy.frameworks || []).length - 2}
                                          </Badge>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-muted-foreground text-xs italic">
                                        Not assigned
                                      </span>
                                    )}
                                  </TableCell>{" "}
                                  <TableCell>
                                    {" "}
                                    {policy.owner ? (
                                      <span className="text-sm">{policy.owner}</span>
                                    ) : (
                                      <span className="text-muted-foreground text-xs italic">
                                        Not assigned
                                      </span>
                                    )}
                                  </TableCell>{" "}
                                  <TableCell>
                                    {" "}
                                    <div className="flex items-center gap-1">
                                      {" "}
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() =>
                                          setLocation(
                                            isAdminContext
                                              ? `/halogate-admin/policies?policy=${policy.id}`
                                              : `/policies/${policy.id}`,
                                          )
                                        }
                                        data-testid={`button-edit-policy-${policy.id}`}
                                      >
                                        {" "}
                                        <Edit className="h-3 w-3 mr-1" /> Edit
                                      </Button>{" "}
                                      <DropdownMenu>
                                        {" "}
                                        <DropdownMenuTrigger asChild>
                                          <Button
                                            size="icon"
                                            variant="ghost"
                                            data-testid={`button-more-policy-${policy.id}`}
                                            aria-label="More actions"
                                          >
                                            {" "}
                                            <MoreHorizontal className="h-4 w-4" />{" "}
                                          </Button>
                                        </DropdownMenuTrigger>{" "}
                                        <DropdownMenuContent align="end">
                                          {" "}
                                          <DropdownMenuItem
                                            onClick={() => setSelectedPolicy(policy)}
                                            data-testid={`menu-view-policy-${policy.id}`}
                                          >
                                            {" "}
                                            <Eye className="h-4 w-4 mr-2" /> View Details
                                          </DropdownMenuItem>{" "}
                                          <DropdownMenuItem
                                            onClick={() => {
                                              const blob = new Blob(
                                                [JSON.stringify(policy, null, 2)],
                                                { type: "application/json" },
                                              );
                                              const url = URL.createObjectURL(blob);
                                              const a = document.createElement("a");
                                              a.href = url;
                                              a.download = `${policy.title.replace(/\s+/g, "_")}_v${policy.version}.json`;
                                              a.click();
                                              URL.revokeObjectURL(url);
                                              toast({
                                                title: "Downloaded",
                                                description: `${policy.title}saved to your downloads`,
                                              });
                                            }}
                                            data-testid={`menu-download-policy-${policy.id}`}
                                          >
                                            {" "}
                                            <Download className="h-4 w-4 mr-2" /> Download
                                          </DropdownMenuItem>{" "}
                                          <DropdownMenuSeparator />{" "}
                                          <DropdownMenuItem
                                            onClick={() =>
                                              bulkActionMutation.mutate({
                                                policyIds: [policy.id],
                                                action: "publish",
                                              })
                                            }
                                          >
                                            {" "}
                                            <Send className="h-4 w-4 mr-2" /> Publish
                                          </DropdownMenuItem>{" "}
                                          <DropdownMenuItem
                                            onClick={() => {
                                              if (confirm(`Archive "${policy.title}"?`))
                                                bulkActionMutation.mutate({
                                                  policyIds: [policy.id],
                                                  action: "archive",
                                                });
                                            }}
                                          >
                                            {" "}
                                            <Archive className="h-4 w-4 mr-2" /> Archive
                                          </DropdownMenuItem>{" "}
                                        </DropdownMenuContent>{" "}
                                      </DropdownMenu>{" "}
                                    </div>{" "}
                                  </TableCell>{" "}
                                </TableRow>
                              ))
                            )}
                          </TableBody>{" "}
                        </Table>{" "}
                      </ScrollArea>{" "}
                    </TabsContent>{" "}
                    <TabsContent value="templates" className="mt-0">
                      {" "}
                      {/* Search results indicator */}
                      {searchQuery && (
                        <div className="mb-3 p-2 text-sm text-muted-foreground">
                          {" "}
                          Found <strong>{filteredTemplates.length}</strong>{" "}
                          {filteredTemplates.length === 1 ? "template" : "templates"} matching "
                          {searchQuery}"
                        </div>
                      )}
                      <div className="space-y-6">
                        {" "}
                        {selectedTemplate && (
                          <div className="mb-6">
                            {" "}
                            <SmartCascadePanel templateId={selectedTemplate.id} />{" "}
                          </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {" "}
                          {filteredTemplates.length === 0 ? (
                            <div className="col-span-full text-center py-12 text-muted-foreground">
                              {" "}
                              <FileText className="h-12 w-12 mx-auto mb-4 opacity-30" />{" "}
                              <p>No templates found.</p>{" "}
                              <Button
                                variant="outline"
                                className="mt-4"
                                onClick={() => seedTemplatesMutation.mutate()}
                                disabled={seedTemplatesMutation.isPending}
                                data-testid="button-seed-templates-empty"
                              >
                                {" "}
                                {seedTemplatesMutation.isPending ? (
                                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                ) : (
                                  <Plus className="h-4 w-4 mr-2" />
                                )}
                                Load Built-in Templates
                              </Button>{" "}
                            </div>
                          ) : (
                            filteredTemplates.map((template) => {
                              const CategoryIcon = categoryIcons[template.category] || FileText;
                              return (
                                <Card
                                  key={template.id}
                                  className={`hover-elevate cursor-pointer transition-all ${selectedTemplate?.id === template.id ? "ring-2 ring-primary bg-primary/5" : ""}`}
                                  onClick={() => setSelectedTemplate(template)}
                                  data-testid={`card-template-${template.id}`}
                                >
                                  {" "}
                                  <CardHeader className="pb-2">
                                    {" "}
                                    <div className="flex items-start justify-between gap-2">
                                      {" "}
                                      <div className="flex items-center gap-2">
                                        {" "}
                                        <CategoryIcon className="h-5 w-5 text-primary" />{" "}
                                        <CardTitle className="text-base">
                                          {template.name}
                                        </CardTitle>{" "}
                                      </div>{" "}
                                      <Badge
                                        className={complexityColors[template.complexity] || ""}
                                      >
                                        {" "}
                                        {template.complexity}
                                      </Badge>{" "}
                                    </div>{" "}
                                    <CardDescription className="line-clamp-2">
                                      {template.description}
                                    </CardDescription>{" "}
                                  </CardHeader>{" "}
                                  <CardContent>
                                    {" "}
                                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                                      {" "}
                                      <div className="flex items-center gap-4">
                                        {" "}
                                        <span>{template.sections} sections</span>{" "}
                                        <Badge variant="outline">{template.framework}</Badge>{" "}
                                      </div>{" "}
                                      <ChevronRight className="h-4 w-4" />{" "}
                                    </div>{" "}
                                  </CardContent>{" "}
                                </Card>
                              );
                            })
                          )}
                        </div>{" "}
                      </div>{" "}
                    </TabsContent>{" "}
                    <TabsContent value="version-history" className="mt-0">
                      {" "}
                      <ScrollArea className="h-[500px]">
                        {" "}
                        {versionHistory.length === 0 ? (
                          <div className="text-center py-12 text-muted-foreground">
                            {" "}
                            <History className="h-12 w-12 mx-auto mb-4 opacity-30" />{" "}
                            <p>No version history available yet.</p>{" "}
                            <p className="text-sm mt-2">
                              Version history will appear when policies are created or updated.
                            </p>{" "}
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {" "}
                            {versionHistory.map((entry) => (
                              <Card
                                key={entry.id}
                                className="hover-elevate cursor-pointer"
                                onClick={() => setSelectedVersion(entry)}
                                data-testid={`card-version-${entry.id}`}
                              >
                                {" "}
                                <CardContent className="pt-4">
                                  {" "}
                                  <div className="flex items-start justify-between gap-4">
                                    {" "}
                                    <div className="flex items-start gap-3">
                                      {" "}
                                      <div className="p-2 rounded-md bg-muted">
                                        {" "}
                                        <GitBranch className="h-4 w-4" />{" "}
                                      </div>{" "}
                                      <div>
                                        {" "}
                                        <p className="font-medium">
                                          {entry.policyTitle || `Policy ${entry.policyId}`}
                                        </p>{" "}
                                        <p className="text-sm text-muted-foreground">
                                          {entry.summary ||
                                            `Version ${entry.version} ${getChangeTypeLabel(entry.changeType)}`}
                                        </p>{" "}
                                      </div>{" "}
                                    </div>{" "}
                                    <div className="text-right">
                                      {" "}
                                      <Badge className={statusColors[entry.changeType] || ""}>
                                        {getChangeTypeLabel(entry.changeType)}
                                      </Badge>{" "}
                                      <p className="text-xs text-muted-foreground mt-1">
                                        {" "}
                                        {entry.createdAt
                                          ? formatDistanceToNow(new Date(entry.createdAt), {
                                              addSuffix: true,
                                            })
                                          : ""}
                                      </p>{" "}
                                    </div>{" "}
                                  </div>{" "}
                                </CardContent>{" "}
                              </Card>
                            ))}
                          </div>
                        )}
                      </ScrollArea>{" "}
                    </TabsContent>{" "}
                    <TabsContent value="drafts" className="mt-0">
                      {" "}
                      {/* Search results indicator */}
                      {searchQuery && (
                        <div className="mb-3 p-2 text-sm text-muted-foreground">
                          {" "}
                          Found <strong>{drafts.length}</strong>{" "}
                          {drafts.length === 1 ? "draft" : "drafts"} matching "{searchQuery}"
                        </div>
                      )}
                      <ScrollArea className="h-[500px]">
                        {" "}
                        {drafts.length === 0 ? (
                          <div className="text-center py-12 text-muted-foreground">
                            {" "}
                            <FileEdit className="h-12 w-12 mx-auto mb-4 opacity-30" />{" "}
                            <p>No drafts in progress.</p>{" "}
                            <p className="text-sm mt-2">
                              Create a new draft from a template to get started.
                            </p>{" "}
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {" "}
                            {drafts.map((draft) => (
                              <Card key={draft.id} data-testid={`card-draft-${draft.id}`}>
                                {" "}
                                <CardContent className="pt-4">
                                  {" "}
                                  <div className="flex items-start justify-between gap-4">
                                    {" "}
                                    <div>
                                      {" "}
                                      <p className="font-medium">{draft.title}</p>{" "}
                                      <p className="text-sm text-muted-foreground">
                                        {formatPolicyType(draft.type)}
                                      </p>{" "}
                                      <div className="flex items-center gap-2 mt-2">
                                        {" "}
                                        <User className="h-3 w-3" />{" "}
                                        <span className="text-xs">{draft.author}</span>{" "}
                                        <Calendar className="h-3 w-3 ml-2" />{" "}
                                        <span className="text-xs">
                                          {" "}
                                          {draft.createdAt
                                            ? formatDistanceToNow(new Date(draft.createdAt), {
                                                addSuffix: true,
                                              })
                                            : ""}
                                        </span>{" "}
                                      </div>{" "}
                                    </div>{" "}
                                    <div className="flex flex-col items-end gap-2">
                                      {" "}
                                      <Badge className={statusColors[draft.status] || ""}>
                                        {" "}
                                        {(draft.status || "unknown").replace("_", " ")}
                                      </Badge>{" "}
                                      <div className="flex gap-1">
                                        {" "}
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          data-testid={`button-edit-draft-${draft.id}`}
                                          onClick={() =>
                                            toast({
                                              title: "Editing Draft",
                                              description: `Opening${draft.title}for editing`,
                                            })
                                          }
                                        >
                                          {" "}
                                          <Edit className="h-4 w-4 mr-1" /> Edit
                                        </Button>{" "}
                                        <Button
                                          size="sm"
                                          variant="default"
                                          disabled={publishDraftMutation.isPending}
                                          onClick={() => publishDraftMutation.mutate(draft.id)}
                                          data-testid={`button-publish-draft-${draft.id}`}
                                        >
                                          {" "}
                                          {publishDraftMutation.isPending ? (
                                            <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                                          ) : (
                                            <CheckCircle className="h-4 w-4 mr-1" />
                                          )}
                                          Publish
                                        </Button>{" "}
                                      </div>{" "}
                                    </div>{" "}
                                  </div>{" "}
                                  <div className="mt-3">
                                    {" "}
                                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                                      {" "}
                                      <span>Completion</span>{" "}
                                      <span>{draft.completionPercent}%</span>{" "}
                                    </div>{" "}
                                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                                      {" "}
                                      <div
                                        className="h-full bg-primary transition-all"
                                        style={{ width: `${draft.completionPercent}%` }}
                                      />{" "}
                                    </div>{" "}
                                  </div>{" "}
                                </CardContent>{" "}
                              </Card>
                            ))}
                          </div>
                        )}
                      </ScrollArea>{" "}
                    </TabsContent>{" "}
                  </Tabs>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog open={!!selectedPolicy} onOpenChange={() => setSelectedPolicy(null)}>
        {" "}
        <DialogContent className="max-w-2xl">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{selectedPolicy?.title}</DialogTitle>{" "}
            <DialogDescription> Policy details and management options</DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedPolicy && (
            <div className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Type</p>{" "}
                  <p className="font-medium">{formatPolicyType(selectedPolicy.type)}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Status</p>{" "}
                  <Badge className={statusColors[String(selectedPolicy.status || "draft")]}>
                    {String(selectedPolicy.status || "draft").replace("_", " ")}
                  </Badge>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Version</p>{" "}
                  <p className="font-medium">{selectedPolicy.version}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground mb-1">Owner</p>{" "}
                  <Select
                    value={selectedPolicy.owner || ""}
                    onValueChange={(value) => {
                      updatePolicyOwnerMutation.mutate({
                        policyId: selectedPolicy.id,
                        owner: value,
                      });
                    }}
                    disabled={updatePolicyOwnerMutation.isPending}
                  >
                    {" "}
                    <SelectTrigger className="w-full" data-testid="select-policy-owner">
                      {" "}
                      <SelectValue placeholder="Assign owner..." />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      {teamMembers.map((member) => (
                        <SelectItem
                          key={member.id}
                          value={
                            member.firstName && member.lastName
                              ? `${member.firstName} ${member.lastName}`
                              : member.email
                          }
                        >
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <User className="h-3 w-3" />{" "}
                            <span>
                              {member.firstName && member.lastName
                                ? `${member.firstName} ${member.lastName}`
                                : member.email}
                            </span>{" "}
                            {member.role && (
                              <Badge variant="outline" className="text-xs">
                                {member.role}
                              </Badge>
                            )}
                          </div>{" "}
                        </SelectItem>
                      ))}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground mb-2">Frameworks</p>{" "}
                <div className="flex gap-2 flex-wrap">
                  {" "}
                  {(selectedPolicy.frameworks || []).map((fw) => (
                    <Badge key={fw} variant="outline">
                      {fw}
                    </Badge>
                  ))}
                </div>{" "}
              </div>{" "}
              <div className="flex justify-between items-center gap-2">
                {" "}
                <Button
                  variant="outline"
                  onClick={() => {
                    openVersionComparison(
                      selectedPolicy.id,
                      selectedPolicy.title,
                      selectedPolicy.version,
                    );
                    setSelectedPolicy(null);
                  }}
                  data-testid="button-compare-versions"
                >
                  {" "}
                  <GitBranch className="h-4 w-4 mr-2" /> Compare Versions
                </Button>{" "}
                <div className="flex gap-2">
                  {" "}
                  <Button variant="outline" onClick={() => setSelectedPolicy(null)}>
                    Close
                  </Button>{" "}
                  <Button
                    data-testid="button-edit-policy"
                    onClick={() => setLocation(`/policies/${selectedPolicy.id}`)}
                  >
                    {" "}
                    <Edit className="h-4 w-4 mr-2" /> Edit Policy
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
        {" "}
        <DialogContent className="max-w-2xl">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{selectedTemplate?.name}</DialogTitle>{" "}
            <DialogDescription> {selectedTemplate?.description}</DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedTemplate && (
            <div className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Category</p>{" "}
                  <p className="font-medium">{selectedTemplate.category}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Framework</p>{" "}
                  <Badge variant="outline">{selectedTemplate.framework}</Badge>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Complexity</p>{" "}
                  <Badge className={complexityColors[selectedTemplate.complexity]}>
                    {selectedTemplate.complexity}
                  </Badge>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Sections</p>{" "}
                  <p className="font-medium">{selectedTemplate.sections}</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex justify-end gap-2">
                {" "}
                <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
                  Cancel
                </Button>{" "}
                <Button
                  onClick={() => handleCreateFromTemplate(selectedTemplate)}
                  disabled={createDraftMutation.isPending}
                  data-testid="button-use-template"
                >
                  {" "}
                  {createDraftMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4 mr-2" />
                  )}
                  Use Template
                </Button>{" "}
              </div>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={!!selectedVersion} onOpenChange={() => setSelectedVersion(null)}>
        {" "}
        <DialogContent className="max-w-2xl">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Version Details</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Changes made in version {selectedVersion?.version}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedVersion && (
            <div className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Policy</p>{" "}
                  <p className="font-medium">
                    {selectedVersion.policyTitle || `Policy ${selectedVersion.policyId}`}
                  </p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Author</p>{" "}
                  <p className="font-medium">{selectedVersion.author}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Change Type</p>{" "}
                  <Badge className={statusColors[selectedVersion.changeType]}>
                    {getChangeTypeLabel(selectedVersion.changeType)}
                  </Badge>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Date</p>{" "}
                  <p className="font-medium">
                    {" "}
                    {selectedVersion.createdAt
                      ? format(new Date(selectedVersion.createdAt), "PPp")
                      : "-"}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              {selectedVersion.summary && (
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground mb-2">Summary</p>{" "}
                  <p className="text-sm">{selectedVersion.summary}</p>{" "}
                </div>
              )}
              {selectedVersion.changes && selectedVersion.changes.length > 0 && (
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground mb-2">Changes</p>{" "}
                  <ul className="list-disc list-inside text-sm space-y-1">
                    {" "}
                    {selectedVersion.changes.map((change, i) => (
                      <li key={i}>{change}</li>
                    ))}
                  </ul>{" "}
                </div>
              )}
              <div className="flex justify-end">
                {" "}
                <Button variant="outline" onClick={() => setSelectedVersion(null)}>
                  Close
                </Button>{" "}
              </div>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* Version Comparison Dialog */}
      {comparisonPolicyId && (
        <PolicyVersionComparison
          policyId={comparisonPolicyId}
          policyTitle={comparisonPolicyTitle}
          currentVersion={comparisonCurrentVersion}
          open={versionComparisonOpen}
          onOpenChange={setVersionComparisonOpen}
        />
      )}
    </div>
  );
}
