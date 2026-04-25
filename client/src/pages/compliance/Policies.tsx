import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  FileText,
  Plus,
  Eye,
  Edit,
  CheckCircle,
  Clock,
  Globe,
  Lock,
  Database,
  Download,
  Loader2,
  Package,
  CalendarDays,
  ClipboardList,
  BookOpen,
  Shield,
  AlertTriangle,
  Settings,
  Search,
  X,
  Filter,
  Library,
} from "lucide-react";
import { GuidedTour, RestartTourButton } from "@/components/guidance/GuidedTour";
import { useTour, tourConfigs } from "@/hooks/use-tour";
import { format } from "date-fns";
import { Link } from "wouter";
import type { Policy, InsertPolicy, OrgProfile } from "@shared/schema";
import { insertPolicySchema } from "@shared/schema";
import { ExportLimitNudge } from "@/components/ui/UpgradeNudge";
import {
  PolicyReviewReminders,
  PolicyReviewBanner,
} from "@/components/policies/PolicyReviewReminders";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";

// Document type definitions with categories
const policyTypes = [
  // Policies
  { value: "external_privacy", label: "External Privacy Policy", icon: Globe, category: "policy" },
  {
    value: "internal_data_protection",
    label: "Internal Data Protection",
    icon: Lock,
    category: "policy",
  },
  { value: "data_retention", label: "Data Retention Policy", icon: Database, category: "policy" },
  { value: "acceptable_use", label: "Acceptable Use Policy", icon: Settings, category: "policy" },
  // SOPs & Procedures
  {
    value: "operational_sop",
    label: "Standard Operating Procedure",
    icon: ClipboardList,
    category: "sop",
  },
  {
    value: "incident_response",
    label: "Incident Response Plan",
    icon: AlertTriangle,
    category: "plan",
  },
  // Guides & References
  {
    value: "audit_compliance",
    label: "Audit & Compliance Guide",
    icon: BookOpen,
    category: "guide",
  },
];

// Category definitions for grouping
const documentCategories = [
  { id: "policy", label: "Policies", description: "Core policy documents", icon: Shield },
  {
    id: "sop",
    label: "SOPs & Procedures",
    description: "Standard operating procedures",
    icon: ClipboardList,
  },
  { id: "plan", label: "Plans", description: "Response and treatment plans", icon: AlertTriangle },
  {
    id: "guide",
    label: "Guidelines & Guides",
    description: "Reference documentation",
    icon: BookOpen,
  },
];

export default function Policies() {
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [isExportingAll, setIsExportingAll] = useState(false);
  const [showExportLimitNudge, setShowExportLimitNudge] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [reviewFilter, setReviewFilter] = useState<string>("all");
  const { toast } = useToast();

  const policyTour = useTour({
    tourId: tourConfigs.policy.id,
    steps: tourConfigs.policy.steps,
    autoStart: true,
  });

  // Fetch org profile for tier-based feature gates
  const { data: orgProfile } = useQuery<OrgProfile>({
    queryKey: ["/api/org-profile"],
  });

  // Check if user is on DIY tier with limited exports
  const isDIYTier =
    orgProfile?.onboardingMode === "manual" && orgProfile?.subscriptionTier === "diy";
  const exportsUsed = orgProfile?.policyExportsThisMonth || 0;
  const exportsLimit = 3;
  const canExport = !isDIYTier || exportsUsed < exportsLimit;

  // Increment export mutation
  const incrementExportMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/org-profile/increment-export");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/org-profile"] });
    },
  });

  const handleExportAll = async () => {
    // Check export limits for DIY tier
    if (isDIYTier && exportsUsed >= exportsLimit) {
      setShowExportLimitNudge(true);
      return;
    }

    setIsExportingAll(true);
    try {
      const response = await fetch("/api/policies/export-all", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const date = new Date().toISOString().split("T")[0].replace(/-/g, "");
      a.download = `Privacy_Policy_Package_${date}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      // Track export usage for DIY tier
      if (isDIYTier) {
        incrementExportMutation.mutate();
      }

      toast({
        title: "Export Complete",
        description: "All policies have been packaged and downloaded.",
      });
    } catch {
      toast({
        title: "Export Failed",
        description: "Unable to export policies. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExportingAll(false);
    }
  };

  const {
    data: policies,
    isLoading,
    isError,
  } = useQuery<Policy[]>({
    queryKey: ["/api/policies"],
  });

  // Type for library template deployments
  interface LibraryTemplate {
    id: string;
    templateDocumentId: string;
    orgProfileId: string;
    documentTitle: string;
    documentType: string;
    framework: string | null;
    content: string | null;
    wordCount: number;
    deployedAt: string;
    deployedBy: string | null;
    status: string;
  }

  const {
    data: libraryTemplatesData,
    isLoading: isLoadingLibrary,
    isError: isErrorLibrary,
  } = useQuery<{ templates: LibraryTemplate[]; count: number }>({
    queryKey: ["/api/policies/library-templates"],
  });

  const form = useForm<InsertPolicy>({
    resolver: zodResolver(insertPolicySchema),
    defaultValues: {
      title: "",
      type: "external_privacy",
      content: "",
      version: "1.0",
      status: "draft",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertPolicy) => {
      return apiRequest("POST", "/api/policies", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Policy Created",
        description: "The policy document created as a draft.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create policy.",
        variant: "destructive",
      });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/policies/${id}`, { status: "published" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      setSelectedPolicy(null);
      toast({
        title: "Policy Published",
        description: "The policy is now live and visible to users.",
      });
    },
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/policies/seed", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      toast({
        title: "Policies Seeded",
        description: "17 privacy policies have been added.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Seeding Failed",
        description: error.message || "Failed to seed policies.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertPolicy> }) => {
      return apiRequest("PATCH", `/api/policies/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      setIsEditDialogOpen(false);
      setEditingPolicy(null);
      toast({
        title: "Policy Updated",
        description: "Policy updated. Version incremented.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update policy.",
        variant: "destructive",
      });
    },
  });

  const archiveMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/policies/${id}`, { status: "archived" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      setSelectedPolicy(null);
      toast({
        title: "Policy Archived",
        description: "The policy archived.",
      });
    },
  });

  const incrementVersion = (version: string): string => {
    const parts = version.split(".");
    if (parts.length === 2) {
      const minor = parseInt(parts[1], 10) + 1;
      return `${parts[0]}.${minor}`;
    }
    return "1.1";
  };

  const handleEditOpen = (policy: Policy) => {
    setEditingPolicy(policy);
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPolicy) return;

    const formData = new FormData(e.currentTarget);
    const title = (formData.get("title") as string)?.trim();
    const content = (formData.get("content") as string)?.trim();

    if (!title) {
      toast({
        title: "Title required",
        description: "Please enter a policy title.",
        variant: "destructive",
      });
      return;
    }
    if (!content) {
      toast({
        title: "Content required",
        description: "Please enter policy content.",
        variant: "destructive",
      });
      return;
    }

    const newVersion = incrementVersion(editingPolicy.version || "1.0");

    updateMutation.mutate({
      id: editingPolicy.id,
      data: {
        title,
        content,
        version: newVersion,
        status: "draft",
      },
    });
  };

  const onSubmit = (data: InsertPolicy) => {
    createMutation.mutate(data);
  };

  const getTypeIcon = (type: string) => {
    const policyType = policyTypes.find((t) => t.value === type);
    return policyType?.icon || FileText;
  };

  const getTypeLabel = (type: string) => {
    const policyType = policyTypes.find((t) => t.value === type);
    return policyType?.label || type;
  };

  const getTypeCategory = (type: string) => {
    const policyType = policyTypes.find((t) => t.value === type);
    return policyType?.category || "policy";
  };

  // Compute review due date: 1 year after publishedAt for published policies
  const getReviewDueDate = (policy: Policy): Date | null => {
    if (policy.status !== "published" || !policy.publishedAt) return null;
    const d = new Date(policy.publishedAt);
    d.setFullYear(d.getFullYear() + 1);
    return d;
  };

  const getDaysUntilReview = (policy: Policy): number | null => {
    const reviewDate = getReviewDueDate(policy);
    if (!reviewDate) return null;
    return Math.ceil((reviewDate.getTime() - Date.now()) / 86400000);
  };

  const filteredPolicies = policies?.filter((p) => {
    if (activeTab !== "all" && p.status !== activeTab) return false;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        p.title.toLowerCase().includes(query) ||
        p.content?.toLowerCase().includes(query) ||
        getTypeLabel(p.type).toLowerCase().includes(query);
      if (!matchesSearch) return false;
    }

    if (typeFilter !== "all" && p.type !== typeFilter) return false;

    if (categoryFilter !== "all" && getTypeCategory(p.type) !== categoryFilter) return false;

    if (reviewFilter === "due_soon") {
      const days = getDaysUntilReview(p);
      if (days === null || days > 30) return false;
    } else if (reviewFilter === "overdue") {
      const days = getDaysUntilReview(p);
      if (days === null || days >= 0) return false;
    }

    return true;
  });

  const hasActiveFilters =
    searchQuery || typeFilter !== "all" || categoryFilter !== "all" || reviewFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setReviewFilter("all");
  };

  // Group policies by category
  const groupedPolicies = filteredPolicies?.reduce(
    (acc, policy) => {
      const category = getTypeCategory(policy.type);
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(policy);
      return acc;
    },
    {} as Record<string, Policy[]>,
  );

  return (
    <div className="space-y-6">
      {" "}
      <GuidedTour
        isActive={policyTour.isActive}
        currentStep={policyTour.currentStep}
        currentStepData={policyTour.currentStepData}
        totalSteps={policyTour.totalSteps}
        onNext={policyTour.nextStep}
        onPrev={policyTour.prevStep}
        onSkip={policyTour.skipTour}
        onEnd={policyTour.endTour}
      />{" "}
      {/* Export Limit Nudge Dialog */}
      <Dialog open={showExportLimitNudge} onOpenChange={setShowExportLimitNudge}>
        {" "}
        <DialogContent className="max-w-md">
          {" "}
          <ExportLimitNudge
            exportsUsed={exportsUsed}
            exportsLimit={exportsLimit}
            onDismiss={() => setShowExportLimitNudge(false)}
          />{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">Policy Architecture</h1>{" "}
          <p className="text-muted-foreground mt-1">
            Govern institutional guardrails and forensic documentation
          </p>{" "}
          {/* Show remaining exports for DIY tier */}
          {isDIYTier && (
            <p className="text-sm text-muted-foreground mt-1">
              {" "}
              {exportsLimit - exportsUsed} of {exportsLimit} exports remaining this month
            </p>
          )}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
          {" "}
          <RestartTourButton
            isCompleted={policyTour.isCompleted}
            onRestart={policyTour.restartTour}
          />{" "}
          <Button
            variant="outline"
            onClick={handleExportAll}
            disabled={isExportingAll || !policies?.length || (!canExport && isDIYTier)}
            data-testid="button-export-all-policies"
            className="flex-1 md:flex-none"
            data-tour-step="policy-publish"
          >
            {" "}
            {isExportingAll ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Package className="h-4 w-4 mr-2" />
            )}
            Export All
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <Button
              data-testid="button-create-policy"
              className="flex-1 md:flex-none"
              data-tour-step="policy-create"
              onClick={() => setIsCreateDialogOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" /> Create Policy
            </Button>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Architect New Policy</DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Draft high-fidelity guardrails for your institutional architecture
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <Form {...form}>
                {" "}
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  {" "}
                  <div className="grid gap-4 md:grid-cols-2">
                    {" "}
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Policy Title</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., External Privacy Policy"
                              {...field}
                              data-testid="input-policy-title"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Policy Type</FormLabel>{" "}
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger data-testid="select-policy-type">
                                {" "}
                                <SelectValue placeholder="Select type" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              {policyTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {" "}
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>{" "}
                          </Select>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                  </div>{" "}
                  <FormField
                    control={form.control}
                    name="version"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Version</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="1.0"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-policy-version"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Policy Content</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Textarea
                            placeholder="Enter the full policy text..."
                            rows={15}
                            {...field}
                            value={field.value || ""}
                            data-testid="textarea-policy-content"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <div className="flex justify-end gap-2">
                    {" "}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsCreateDialogOpen(false)}
                    >
                      {" "}
                      Cancel
                    </Button>{" "}
                    <Button
                      type="submit"
                      disabled={createMutation.isPending}
                      data-testid="button-submit-policy"
                    >
                      {" "}
                      {createMutation.isPending ? "Creating..." : "Create Draft"}
                    </Button>{" "}
                  </div>{" "}
                </form>{" "}
              </Form>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
        </div>{" "}
      </div>{" "}
      {/* Policy Review Banner */}
      <PolicyReviewBanner /> {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
          {" "}
          <div className="overflow-x-auto pb-1">
            {" "}
            <TabsList className="inline-flex w-auto md:w-full">
              {" "}
              <TabsTrigger value="all">All Policies</TabsTrigger>{" "}
              <TabsTrigger value="draft">Drafts</TabsTrigger>{" "}
              <TabsTrigger value="published">Published</TabsTrigger>{" "}
              <TabsTrigger value="archived">Archived</TabsTrigger>{" "}
              <TabsTrigger value="library" data-testid="tab-library" className="whitespace-nowrap">
                {" "}
                <Library className="h-4 w-4 mr-1" /> Library
              </TabsTrigger>{" "}
              <TabsTrigger value="reviews" data-testid="tab-reviews" className="whitespace-nowrap">
                {" "}
                <CalendarDays className="h-4 w-4 mr-1" /> Reviews
              </TabsTrigger>{" "}
            </TabsList>{" "}
          </div>{" "}
          {filteredPolicies && (
            <div className="text-sm text-muted-foreground whitespace-nowrap">
              {" "}
              {filteredPolicies.length} {filteredPolicies.length === 1 ? "policy" : "policies"}
              {hasActiveFilters && " (filtered)"}
            </div>
          )}
        </div>{" "}
        <div
          className="flex flex-col sm:flex-row flex-wrap gap-3 mb-6"
          data-testid="container-policy-filters"
        >
          {" "}
          <div className="relative flex-1 min-w-[280px]">
            {" "}
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
            <Input
              placeholder="Search policies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-full"
              data-testid="input-search-policies"
            />{" "}
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                onClick={() => setSearchQuery("")}
                data-testid="button-clear-search"
              >
                {" "}
                <X className="h-3 w-3" />{" "}
              </Button>
            )}
          </div>{" "}
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            {" "}
            <SelectTrigger className="w-full md:w-[180px]" data-testid="select-category-filter">
              {" "}
              <Filter className="h-4 w-4 mr-2" /> <SelectValue placeholder="Category" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="all">All Categories</SelectItem>{" "}
              {documentCategories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>{" "}
          </Select>{" "}
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            {" "}
            <SelectTrigger className="w-full md:w-[220px]" data-testid="select-type-filter">
              {" "}
              <SelectValue placeholder="Document Type" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="all">All Types</SelectItem>{" "}
              {policyTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>{" "}
          </Select>{" "}
          <Select value={reviewFilter} onValueChange={setReviewFilter}>
            {" "}
            <SelectTrigger className="w-full md:w-[200px]" data-testid="select-review-filter">
              {" "}
              <SelectValue placeholder="Review Status" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="all">All Review Status</SelectItem>{" "}
              <SelectItem value="due_soon">Due for Review (30d)</SelectItem>{" "}
              <SelectItem value="overdue">Review Overdue</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
          {hasActiveFilters && (
            <Button variant="outline" onClick={clearFilters} data-testid="button-clear-filters">
              {" "}
              <X className="h-4 w-4 mr-1" /> Clear Filters
            </Button>
          )}
        </div>{" "}
        <TabsContent value="library" className="mt-6">
          {" "}
          {isLoadingLibrary ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  {" "}
                  <CardHeader>
                    {" "}
                    <Skeleton className="h-6 w-48" /> <Skeleton className="h-4 w-32 mt-2" />{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <Skeleton className="h-20 w-full" />{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>
          ) : libraryTemplatesData?.templates && libraryTemplatesData.templates.length > 0 ? (
            <div className="space-y-4">
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <div>
                  {" "}
                  <h2 className="text-xl font-semibold">Library Templates</h2>{" "}
                  <p className="text-muted-foreground text-sm">
                    Policy templates from your Halogate subscription
                  </p>{" "}
                </div>{" "}
                <Badge variant="secondary">{libraryTemplatesData.count} template(s)</Badge>{" "}
              </div>{" "}
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {" "}
                {(libraryTemplatesData?.templates || []).map((template) => (
                  <Card
                    key={template.id}
                    className="hover-elevate"
                    data-testid={`library-template-${template.id}`}
                  >
                    {" "}
                    <CardHeader className="pb-2">
                      {" "}
                      <div className="flex items-start justify-between gap-2">
                        {" "}
                        <CardTitle className="text-base line-clamp-2">
                          {template.documentTitle}
                        </CardTitle>{" "}
                        <Badge variant="outline" className="shrink-0">
                          {template.documentType}
                        </Badge>{" "}
                      </div>{" "}
                      <CardDescription>
                        {" "}
                        {template.framework && (
                          <Badge variant="secondary" className="mr-2">
                            {template.framework}
                          </Badge>
                        )}
                        {template.wordCount.toLocaleString()} words
                      </CardDescription>{" "}
                    </CardHeader>{" "}
                    <CardContent className="pt-0">
                      {" "}
                      <div className="text-xs text-muted-foreground mb-3">
                        {" "}
                        Deployed {format(new Date(template.deployedAt), "MMM d, yyyy")}
                      </div>{" "}
                      <div className="flex gap-2">
                        {" "}
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            const content = `# ${template.documentTitle}\n\nFramework: ${template.framework}\nJurisdiction: ${template.jurisdiction}\nDeployed: ${template.deployedAt}\n\n---\nGenerated by Halogate Policy Engine`;
                            const blob = new Blob([content], { type: "text/markdown" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `${template.documentTitle.replace(/\s+/g, "_")}.md`;
                            a.click();
                            URL.revokeObjectURL(url);
                            toast({
                              title: "Downloaded",
                              description: `"${template.documentTitle}" saved`,
                            });
                          }}
                          data-testid={`button-download-library-${template.id}`}
                        >
                          {" "}
                          <Download className="h-3.5 w-3.5 mr-1" /> Download
                        </Button>{" "}
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            setSelectedPolicy({
                              id: template.id,
                              title: template.documentTitle,
                              type: template.documentType,
                              content: template.content || "",
                              version: "1.0",
                              status: "published",
                              createdAt: new Date(template.deployedAt),
                            } as Policy);
                          }}
                          data-testid={`button-view-library-${template.id}`}
                        >
                          {" "}
                          <Eye className="h-3.5 w-3.5 mr-1" /> View
                        </Button>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                ))}
              </div>{" "}
            </div>
          ) : (
            <Card className="p-8 text-center">
              {" "}
              <Library className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />{" "}
              <h3 className="font-semibold text-lg mb-2">No Library Templates</h3>{" "}
              <p className="text-muted-foreground max-w-md mx-auto">
                Your organization does not have any
              </p>{" "}
            </Card>
          )}
        </TabsContent>{" "}
        <TabsContent value="reviews" className="mt-6">
          {" "}
          <PolicyReviewReminders onPolicySelect={(policy) => setSelectedPolicy(policy)} />{" "}
        </TabsContent>{" "}
        <TabsContent value={activeTab} className="mt-6">
          {" "}
          {activeTab === "reviews" || activeTab === "library" ? null : isLoading ? (
            <div
              className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              data-tour-step="policy-browse"
            >
              {" "}
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  {" "}
                  <CardHeader>
                    {" "}
                    <Skeleton className="h-6 w-48" /> <Skeleton className="h-4 w-32 mt-2" />{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <Skeleton className="h-20 w-full" />{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>
          ) : filteredPolicies && filteredPolicies.length > 0 ? (
            <div className="space-y-8">
              {" "}
              {documentCategories.map((category) => {
                const categoryPolicies = groupedPolicies?.[category.id] || [];
                if (categoryPolicies.length === 0) return null;

                const CategoryIcon = category.icon;
                return (
                  <div key={category.id} data-testid={`section-${category.id}`}>
                    {" "}
                    <div className="flex items-center gap-3 mb-4">
                      {" "}
                      <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
                        {" "}
                        <CategoryIcon className="h-4 w-4 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h2 className="text-lg font-semibold">{category.label}</h2>{" "}
                        <p className="text-sm text-muted-foreground">{category.description}</p>{" "}
                      </div>{" "}
                      <Badge variant="secondary" className="ml-auto">
                        {categoryPolicies.length}
                      </Badge>{" "}
                    </div>{" "}
                    <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                      {" "}
                      {categoryPolicies.map((policy) => {
                        const TypeIcon = getTypeIcon(policy.type);
                        return (
                          <Card
                            key={policy.id}
                            className="flex flex-col"
                            data-testid={`card-policy-${policy.id}`}
                          >
                            {" "}
                            <CardHeader>
                              {" "}
                              <div className="flex items-start justify-between gap-2">
                                {" "}
                                <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                                  {" "}
                                  <TypeIcon className="h-5 w-5 text-primary" />{" "}
                                </div>{" "}
                                <StatusBadge status={policy.status as any} />{" "}
                              </div>{" "}
                              <CardTitle className="text-lg mt-3">{policy.title}</CardTitle>{" "}
                              <CardDescription>
                                {" "}
                                {getTypeLabel(policy.type)} - v{policy.version}
                              </CardDescription>{" "}
                            </CardHeader>{" "}
                            <CardContent className="flex-1">
                              {" "}
                              <p className="text-sm text-muted-foreground line-clamp-3">
                                {" "}
                                {policy.content?.substring(0, 150)}...
                              </p>{" "}
                              <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground flex-wrap">
                                {" "}
                                {policy.publishedAt ? (
                                  <span className="flex items-center gap-1">
                                    {" "}
                                    <CheckCircle className="h-3 w-3" /> Published{" "}
                                    {format(new Date(policy.publishedAt), "MMM d, yyyy")}
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1">
                                    {" "}
                                    <Clock className="h-3 w-3" /> Created{" "}
                                    {policy.createdAt
                                      ? format(new Date(policy.createdAt), "MMM d, yyyy")
                                      : "-"}
                                  </span>
                                )}
                                {(() => {
                                  const days = getDaysUntilReview(policy);
                                  if (days === null) return null;
                                  const isOverdueReview = days < 0;
                                  const isSoonReview = days >= 0 && days <= 30;
                                  if (!isOverdueReview && !isSoonReview) return null;
                                  return (
                                    <span
                                      className={`flex items-center gap-1 font-medium ${isOverdueReview ? "text-destructive" : "text-amber-600 dark:text-amber-400"}`}
                                    >
                                      {" "}
                                      <CalendarDays className="h-3 w-3" />{" "}
                                      {isOverdueReview
                                        ? `Review ${Math.abs(days)}d overdue`
                                        : `Review due in ${days}d`}
                                    </span>
                                  );
                                })()}
                              </div>{" "}
                            </CardContent>{" "}
                            <div className="p-4 pt-0 flex gap-2 flex-wrap">
                              {" "}
                              <Button
                                variant="outline"
                                size="sm"
                                asChild
                                data-testid={`button-view-policy-${policy.id}`}
                              >
                                <Link href={`/policies/${policy.id}`}>
                                  <Eye className="h-4 w-4 mr-1" /> View
                                </Link>
                              </Button>{" "}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditOpen(policy)}
                                data-testid={`button-edit-policy-${policy.id}`}
                              >
                                {" "}
                                <Edit className="h-4 w-4 mr-1" /> Edit
                              </Button>{" "}
                              {policy.status === "draft" && (
                                <Button
                                  size="sm"
                                  onClick={() => publishMutation.mutate(policy.id)}
                                  disabled={publishMutation.isPending}
                                  data-testid={`button-publish-policy-${policy.id}`}
                                >
                                  {" "}
                                  <CheckCircle className="h-4 w-4 mr-1" /> Publish
                                </Button>
                              )}
                            </div>{" "}
                          </Card>
                        );
                      })}
                    </div>{" "}
                  </div>
                );
              })}
            </div>
          ) : (
            <>
              <EmptyState
                variant="forensic"
                showGriot={true}
                icon={FileText}
                title="Architecting Institutional Guardrails"
                description="Policies are the foundation of your institutional architecture. Define operational guardrails, data sovereignty protocols, and response standards that map directly to your regulatory mesh."
                regulatory="ISO 27001 Clause 5.2 and GDPR Art. 24 require documented protocols demonstrating organizational sovereignty."
                steps={[
                  "Architect a policy from scratch or deploy from institutional templates",
                  "Align policies to applicable blueprints and mesh controls",
                  "Establish review cycles and assign institutional owners",
                ]}
                actions={[
                  {
                    label: "Initialize First Policy",
                    onClick: () => setIsCreateDialogOpen(true),
                    variant: "premium",
                  },
                ]}
              />
              <div className="flex justify-center mt-3">
                <Button
                  onClick={() => seedMutation.mutate()}
                  disabled={seedMutation.isPending}
                  variant="outline"
                  data-testid="button-seed-policies"
                >
                  {" "}
                  {seedMutation.isPending ? "Seeding..." : "Seed 17 Policies"}
                </Button>{" "}
              </div>
            </>
          )}
        </TabsContent>{" "}
      </Tabs>{" "}
      {/* Policy View Dialog */}
      <Dialog open={!!selectedPolicy} onOpenChange={() => setSelectedPolicy(null)}>
        {" "}
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <FileText className="h-5 w-5" /> {selectedPolicy?.title}
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Version {selectedPolicy?.version} - {getTypeLabel(selectedPolicy?.type || "")}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedPolicy && (
            <div className="space-y-4">
              {" "}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <StatusBadge status={selectedPolicy.status as any} />{" "}
                  {selectedPolicy.publishedAt && (
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      Published {format(new Date(selectedPolicy.publishedAt), "MMMM d, yyyy")}
                    </span>
                  )}
                  {selectedPolicy.updatedAt && (
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      Last updated {format(new Date(selectedPolicy.updatedAt), "MMM d, yyyy")}
                    </span>
                  )}
                </div>{" "}
                <div className="flex gap-2">
                  {" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedPolicy(null);
                      handleEditOpen(selectedPolicy);
                    }}
                    data-testid="button-edit-from-view"
                  >
                    {" "}
                    <Edit className="h-4 w-4 mr-1" /> Edit
                  </Button>{" "}
                  {selectedPolicy.status !== "archived" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => archiveMutation.mutate(selectedPolicy.id)}
                      disabled={archiveMutation.isPending}
                      data-testid="button-archive-policy"
                    >
                      {" "}
                      Archive
                    </Button>
                  )}
                </div>{" "}
              </div>{" "}
              <div className="border rounded-md p-6 bg-muted/30">
                {" "}
                <MarkdownRenderer content={selectedPolicy.content || ""} />{" "}
              </div>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* Policy Edit Dialog */}
      <Dialog
        open={isEditDialogOpen}
        onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) setEditingPolicy(null);
        }}
      >
        {" "}
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <Edit className="h-5 w-5" /> Edit Policy
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Current version: {editingPolicy?.version}. Saving will increment to version{" "}
              {editingPolicy ? incrementVersion(editingPolicy.version || "1.0") : ""} and set status
              to draft.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {editingPolicy && (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <label className="text-sm font-medium">Policy Title</label>{" "}
                <Input
                  name="title"
                  defaultValue={editingPolicy.title}
                  required
                  data-testid="input-edit-title"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <label className="text-sm font-medium">Policy Content</label>{" "}
                <Textarea
                  name="content"
                  defaultValue={editingPolicy.content || ""}
                  rows={20}
                  required
                  data-testid="textarea-edit-content"
                />{" "}
              </div>{" "}
              <div className="flex justify-end gap-2">
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditingPolicy(null);
                  }}
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={updateMutation.isPending}
                  data-testid="button-save-edit"
                >
                  {" "}
                  {updateMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>{" "}
              </div>{" "}
            </form>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
