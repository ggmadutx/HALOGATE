import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { SmartCascadePanel } from "@/components/guidance/SmartCascadePanel";
import {
  Search,
  FileText,
  ClipboardCheck,
  Plus,
  Eye,
  X,
  Star,
  Clock,
  Layers,
  Filter,
  Download,
  CheckCircle2,
  ArrowLeft,
  Globe,
  Building2,
  Brain,
  Shield,
  Scale,
  Activity,
  Loader2,
  FileDown,
  AlertCircle,
  FileType,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface UnifiedTemplate {
  id: string;
  name: string;
  category: string;
  framework: string;
  complexity: string;
  description: string;
  type: "policy" | "assessment";
  subcategory?: string;
  jurisdiction?: string;
  industry?: string;
  sections?: number;
  wordCount?: number;
  estimatedTime?: string;
  version?: string;
  lastUpdated?: string;
  applicableTo?: string[];
  requiredFor?: string[];
  relatedTemplates?: string[];
  sectionsList?: string[];
  regulatoryAlignment?: string[];
  downloadCount?: number;
  useCount?: number;
  rating?: number;
  tags?: string[];
}

interface TemplatesResponse {
  templates: UnifiedTemplate[];
  total: number;
  breakdown: {
    policies: number;
    assessments: number;
  };
}

const categoryIcons: Record<string, typeof FileText> = {
  "Core Privacy": Shield,
  "Core Privacy Policies": Shield,
  "Core Privacy Assessments": Shield,
  "Jurisdiction-Specific": Globe,
  "Jurisdiction-Specific Assessments": Globe,
  "Industry-Specific": Building2,
  "Industry-Specific Assessments": Building2,
  "AI & Technology": Brain,
  "AI & Technology Assessments": Brain,
  "Third-Party & Vendor": Scale,
  "Third-Party & Vendor Assessments": Scale,
  "Operational Procedures": Activity,
  "Special Purpose": Star,
  Governance: CheckCircle2,
};

const complexityColors: Record<string, string> = {
  basic: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  low: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  intermediate: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  medium: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  advanced: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  high: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
};

interface TemplateBrowserModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialCategory?: string;
  initialType?: "policy" | "assessment" | "all";
}

export function TemplateBrowserModal({
  open,
  onOpenChange,
  initialCategory,
  initialType = "all",
}: TemplateBrowserModalProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>(initialType);
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategory || "all");
  const [complexityFilter, setComplexityFilter] = useState<string>("all");
  const [selectedTemplate, setSelectedTemplate] = useState<UnifiedTemplate | null>(null);
  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false);
  const [downloadTemplate, setDownloadTemplate] = useState<UnifiedTemplate | null>(null);

  const prevOpenRef = useRef(open);
  const prevInitialTypeRef = useRef(initialType);
  const prevInitialCategoryRef = useRef(initialCategory);

  useEffect(() => {
    const wasOpen = prevOpenRef.current;
    const prevType = prevInitialTypeRef.current;
    const prevCategory = prevInitialCategoryRef.current;

    const isNewOpen = open && !wasOpen;
    const propsChanged = initialType !== prevType || initialCategory !== prevCategory;

    if (isNewOpen || (open && propsChanged)) {
      setTypeFilter(initialType);
      setCategoryFilter(initialCategory || "all");
      setSearchQuery("");
      setComplexityFilter("all");
      setSelectedTemplate(null);
    }

    prevOpenRef.current = open;
    prevInitialTypeRef.current = initialType;
    prevInitialCategoryRef.current = initialCategory;
  }, [open, initialType, initialCategory]);

  const buildQueryParams = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.append("search", searchQuery);
    if (typeFilter !== "all") params.append("type", typeFilter);
    if (categoryFilter !== "all") params.append("category", categoryFilter);
    if (complexityFilter !== "all") params.append("complexity", complexityFilter);
    return params.toString();
  };

  const { data: templatesData, isLoading } = useQuery<TemplatesResponse>({
    queryKey: [
      "/api/template-library/templates",
      searchQuery,
      typeFilter,
      categoryFilter,
      complexityFilter,
    ],
    queryFn: async () => {
      const params = buildQueryParams();
      const url = `/api/template-library/templates${params ? `?${params}` : ""}`;
      const response = await fetch(url, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch templates");
      return response.json();
    },
    enabled: open,
  });

  const deployMutation = useMutation({
    mutationFn: async (templateId: string) => {
      return apiRequest("POST", `/api/template-library/templates/${templateId}/deploy`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/usage"] });
      toast({
        title: "Template Deployed",
        description: "The template has been added to your Policy Documents as a draft.",
      });
      setSelectedTemplate(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Deployment Failed",
        description: error.message || "Unable to deploy template. Please try again.",
        variant: "destructive",
      });
    },
  });

  const clearFilters = () => {
    setSearchQuery("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setComplexityFilter("all");
  };

  const handleDownload = (template: UnifiedTemplate) => {
    setDownloadTemplate(template);
    setDownloadDialogOpen(true);
  };

  const hasActiveFilters =
    searchQuery || typeFilter !== "all" || categoryFilter !== "all" || complexityFilter !== "all";

  const templates = templatesData?.templates || [];
  const categories = Array.from(new Set(templates.map((t) => t.category)));

  if (selectedTemplate) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedTemplate(null)}
                data-testid="button-back-to-list"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <DialogTitle className="text-xl">{selectedTemplate.name}</DialogTitle>
                <DialogDescription className="flex items-center gap-2 mt-1">
                  <Badge
                    variant="outline"
                    className={
                      selectedTemplate.type === "policy"
                        ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                        : "bg-purple-500/10 text-purple-600 border-purple-500/20"
                    }
                  >
                    {selectedTemplate.type === "policy" ? (
                      <FileText className="h-3 w-3 mr-1" />
                    ) : (
                      <ClipboardCheck className="h-3 w-3 mr-1" />
                    )}
                    {selectedTemplate.type === "policy" ? "Policy" : "Assessment"}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={complexityColors[selectedTemplate.complexity] || ""}
                  >
                    {selectedTemplate.complexity}
                  </Badge>
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground">{selectedTemplate.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-1">Category</h4>
                  <p>{selectedTemplate.category}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-1">Framework</h4>
                  <p>{selectedTemplate.framework}</p>
                </div>
                {selectedTemplate.sections && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Sections</h4>
                    <p>{selectedTemplate.sections}</p>
                  </div>
                )}
                {selectedTemplate.wordCount && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Word Count</h4>
                    <p>{selectedTemplate.wordCount.toLocaleString()}</p>
                  </div>
                )}
                {selectedTemplate.estimatedTime && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">
                      Estimated Time
                    </h4>
                    <p>{selectedTemplate.estimatedTime}</p>
                  </div>
                )}
                {selectedTemplate.version && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Version</h4>
                    <p>{selectedTemplate.version}</p>
                  </div>
                )}
              </div>

              {selectedTemplate.sectionsList && selectedTemplate.sectionsList.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Sections Included</h3>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    {selectedTemplate.sectionsList.map((section, idx) => (
                      <li key={idx}>{section}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedTemplate.requiredFor && selectedTemplate.requiredFor.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Required For</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTemplate.requiredFor.map((req, idx) => (
                      <Badge key={idx} variant="secondary">
                        {req}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedTemplate.regulatoryAlignment &&
                selectedTemplate.regulatoryAlignment.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Regulatory Alignment</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedTemplate.regulatoryAlignment.map((reg, idx) => (
                        <Badge key={idx} variant="secondary">
                          {reg}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

              {selectedTemplate.applicableTo && selectedTemplate.applicableTo.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Applicable To</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTemplate.applicableTo.map((item, idx) => (
                      <Badge key={idx} variant="outline">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedTemplate.tags && selectedTemplate.tags.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTemplate.tags.map((tag, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedTemplate.type === "policy" && (
                <div className="mt-6">
                  <SmartCascadePanel templateId={selectedTemplate.id} />
                </div>
              )}

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                {selectedTemplate.rating && (
                  <span className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {selectedTemplate.rating.toFixed(1)}
                  </span>
                )}
                {selectedTemplate.downloadCount && (
                  <span className="flex items-center gap-1">
                    <Download className="h-4 w-4" />
                    {selectedTemplate.downloadCount.toLocaleString()} downloads
                  </span>
                )}
                {selectedTemplate.useCount && (
                  <span className="flex items-center gap-1">
                    <Activity className="h-4 w-4" />
                    {selectedTemplate.useCount.toLocaleString()} uses
                  </span>
                )}
              </div>
            </div>
          </ScrollArea>

          <div className="flex justify-end gap-2 pt-4 border-t mt-4">
            <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
              Back to List
            </Button>
            <Button
              variant="outline"
              onClick={() => handleDownload(selectedTemplate)}
              data-testid="button-download-template"
            >
              <FileDown className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button
              onClick={() => deployMutation.mutate(selectedTemplate.id)}
              disabled={deployMutation.isPending}
              data-testid="button-deploy-template"
            >
              {deployMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Plus className="h-4 w-4 mr-2" />
              )}
              Add to Library
            </Button>
          </div>

          <TemplateDownloadDialog
            open={downloadDialogOpen}
            onOpenChange={setDownloadDialogOpen}
            template={downloadTemplate}
          />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-cyan-500" />
            Template Library
          </DialogTitle>
          <DialogDescription>
            Browse and deploy from {templatesData?.total || 245} compliance templates
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="browse" className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="mb-4">
            <TabsTrigger value="browse">Browse Templates</TabsTrigger>
            <TabsTrigger value="policies">
              Policies ({templatesData?.breakdown?.policies || 199})
            </TabsTrigger>
            <TabsTrigger value="assessments">
              Assessments ({templatesData?.breakdown?.assessments || 46})
            </TabsTrigger>
          </TabsList>

          <div
            className="flex flex-col md:flex-row gap-3 mb-4"
            data-testid="container-template-filters"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates by name, description, or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-templates"
              />
            </div>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-[200px]" data-testid="select-category-filter">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={complexityFilter} onValueChange={setComplexityFilter}>
              <SelectTrigger className="w-full md:w-[150px]" data-testid="select-complexity-filter">
                <SelectValue placeholder="Complexity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters} data-testid="button-clear-filters">
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>

          {templates.length > 0 && (
            <div className="text-sm text-muted-foreground mb-2">
              Showing {templates.length} templates{hasActiveFilters && " (filtered)"}
            </div>
          )}

          <TabsContent value="browse" className="flex-1 overflow-hidden m-0">
            <TemplateGrid
              templates={templates}
              isLoading={isLoading}
              onSelect={setSelectedTemplate}
              onDeploy={(id) => deployMutation.mutate(id)}
              onDownload={handleDownload}
              isDeploying={deployMutation.isPending}
            />
          </TabsContent>

          <TabsContent value="policies" className="flex-1 overflow-hidden m-0">
            <TemplateGrid
              templates={templates.filter((t) => t.type === "policy")}
              isLoading={isLoading}
              onSelect={setSelectedTemplate}
              onDeploy={(id) => deployMutation.mutate(id)}
              onDownload={handleDownload}
              isDeploying={deployMutation.isPending}
            />
          </TabsContent>

          <TabsContent value="assessments" className="flex-1 overflow-hidden m-0">
            <TemplateGrid
              templates={templates.filter((t) => t.type === "assessment")}
              isLoading={isLoading}
              onSelect={setSelectedTemplate}
              onDeploy={(id) => deployMutation.mutate(id)}
              onDownload={handleDownload}
              isDeploying={deployMutation.isPending}
            />
          </TabsContent>
        </Tabs>

        <TemplateDownloadDialog
          open={downloadDialogOpen}
          onOpenChange={setDownloadDialogOpen}
          template={downloadTemplate}
        />
      </DialogContent>
    </Dialog>
  );
}

function TemplateGrid({
  templates,
  isLoading,
  onSelect,
  onDeploy,
  onDownload,
  isDeploying,
}: {
  templates: UnifiedTemplate[];
  isLoading: boolean;
  onSelect: (template: UnifiedTemplate) => void;
  onDeploy: (id: string) => void;
  onDownload: (template: UnifiedTemplate) => void;
  isDeploying: boolean;
}) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2 mt-2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (templates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Layers className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold">No templates found</h3>
        <p className="text-muted-foreground">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[400px]">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 pr-4">
        {templates.map((template) => {
          const Icon = categoryIcons[template.category] || FileText;
          return (
            <Card
              key={template.id}
              className="hover-elevate cursor-pointer group"
              data-testid={`card-template-${template.id}`}
            >
              <CardHeader className="pb-2" onClick={() => onSelect(template)}>
                <div className="flex items-start justify-between gap-2">
                  <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex gap-1">
                    <Badge
                      variant="outline"
                      className={
                        template.type === "policy"
                          ? "bg-blue-500/10 text-blue-600 border-blue-500/20 text-xs"
                          : "bg-purple-500/10 text-purple-600 border-purple-500/20 text-xs"
                      }
                    >
                      {template.type === "policy" ? "Policy" : "Assessment"}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={`${complexityColors[template.complexity] || ""} text-xs`}
                    >
                      {template.complexity}
                    </Badge>
                  </div>
                </div>
                <CardTitle className="text-sm mt-2 line-clamp-2">{template.name}</CardTitle>
                <CardDescription className="text-xs line-clamp-2">
                  {template.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                  <span>{template.framework}</span>
                  {template.rating && (
                    <span className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {template.rating.toFixed(1)}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => onSelect(template)}
                    data-testid={`button-preview-${template.id}`}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    Preview
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDownload(template);
                    }}
                    data-testid={`button-download-${template.id}`}
                  >
                    <FileDown className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeploy(template.id);
                    }}
                    disabled={isDeploying}
                    data-testid={`button-add-${template.id}`}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </ScrollArea>
  );
}

interface TemplateDocument {
  id: string;
  templateId: string;
  templateName: string;
  content: string;
  status: string;
  generatedAt: string;
}

interface TemplateDownloadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: UnifiedTemplate | null;
}

export function TemplateDownloadDialog({
  open,
  onOpenChange,
  template,
}: TemplateDownloadDialogProps) {
  const { toast } = useToast();
  const [isDownloading, setIsDownloading] = useState<string | null>(null);

  const { data: documentData, isLoading } = useQuery<{ document: TemplateDocument | null }>({
    queryKey: ["/api/template-library/documents/by-template", template?.id],
    queryFn: async () => {
      if (!template?.id) return { document: null };
      const response = await fetch(`/api/template-library/documents/by-template/${template.id}`, {
        credentials: "include",
      });
      if (!response.ok) {
        if (response.status === 404) return { document: null };
        throw new Error("Failed to check document availability");
      }
      return response.json();
    },
    enabled: open && !!template?.id,
  });

  const hasApprovedContent =
    documentData?.document &&
    (documentData.document.status === "approved" || documentData.document.status === "published");

  const handleDownload = async (format: "docx" | "pdf") => {
    if (!documentData?.document?.id) return;

    setIsDownloading(format);
    try {
      const response = await fetch(
        `/api/template-library/documents/${documentData.document.id}/export/${format}`,
        { credentials: "include" },
      );

      if (!response.ok) {
        throw new Error("Download failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${template?.name || "template"}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Download Started",
        description: `Your ${format.toUpperCase()} file is downloading.`,
      });

      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Unable to download the file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileDown className="h-5 w-5 text-cyan-500" />
            Download Template
          </DialogTitle>
          <DialogDescription>{template?.name}</DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Checking availability...</span>
            </div>
          ) : hasApprovedContent ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 p-3 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span className="text-sm text-emerald-600 dark:text-emerald-400">
                  Template content is ready for download
                </span>
              </div>

              <p className="text-sm text-muted-foreground">Choose your preferred format:</p>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="h-24 flex-col gap-2"
                  onClick={() => handleDownload("docx")}
                  disabled={!!isDownloading}
                  data-testid="button-download-docx"
                >
                  {isDownloading === "docx" ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <FileType className="h-6 w-6 text-blue-500" />
                  )}
                  <span className="font-medium">DOCX</span>
                  <span className="text-xs text-muted-foreground">Microsoft Word</span>
                </Button>

                <Button
                  variant="outline"
                  className="h-24 flex-col gap-2"
                  onClick={() => handleDownload("pdf")}
                  disabled={!!isDownloading}
                  data-testid="button-download-pdf"
                >
                  {isDownloading === "pdf" ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <FileText className="h-6 w-6 text-rose-500" />
                  )}
                  <span className="font-medium">PDF</span>
                  <span className="text-xs text-muted-foreground">Portable Document</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 p-3 rounded-md bg-amber-500/10 border border-amber-500/20">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                <span className="text-sm text-amber-600 dark:text-amber-400">
                  Content is being prepared
                </span>
              </div>

              <p className="text-sm text-muted-foreground">
                This template's content is currently being generated or reviewed. Once the content
                is approved, you'll be able to download it in DOCX or PDF format.
              </p>

              <p className="text-xs text-muted-foreground">
                Check back soon or deploy the template to your library to customize it.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
