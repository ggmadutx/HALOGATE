import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { FileText, Plus, Pencil, Trash2, Copy, Eye, Check, Star } from "lucide-react";
import type { DsarResponseTemplate, DsarRequest } from "@shared/schema";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";

interface DSARTemplatesProps {
  onSelectTemplate?: (template: DsarResponseTemplate) => void;
  dsarForPreview?: DsarRequest | null;
  mode?: "library" | "select";
}

const TEMPLATE_TYPE_CONFIG: Record<string, { label: string; color: string }> = {
  access: { label: "Access Request", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  deletion: { label: "Deletion Request", color: "bg-red-500/10 text-red-600 dark:text-red-400" },
  rectification: {
    label: "Rectification",
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  portability: {
    label: "Portability",
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
  objection: { label: "Objection", color: "bg-green-500/10 text-green-600 dark:text-green-400" },
};

const PLACEHOLDER_DOCS = [
  { placeholder: "{{requester_name}}", description: "Name of the data subject" },
  { placeholder: "{{requester_email}}", description: "Email of the data subject" },
  { placeholder: "{{ticket_number}}", description: "DSAR ticket reference" },
  { placeholder: "{{request_type}}", description: "Type of DSAR request" },
  { placeholder: "{{request_date}}", description: "Date the request was submitted" },
  { placeholder: "{{wallet_address}}", description: "Wallet address if applicable" },
  { placeholder: "{{company_name}}", description: "Your company name" },
  { placeholder: "{{dpo_name}}", description: "Data Protection Officer name" },
  { placeholder: "{{dpo_email}}", description: "Data Protection Officer email" },
  { placeholder: "{{response_date}}", description: "Current date" },
];

const DEFAULT_TEMPLATES: { name: string; type: string; content: string }[] = [
  {
    name: "GDPR Access Request Acknowledgment",
    type: "access",
    content: `Dear {{requester_name}},

We acknowledge receipt of your data subject access request (Ticket: {{ticket_number}}) submitted on {{request_date}}.

Under the General Data Protection Regulation (GDPR), we are required to respond to your request within 30 days. If we need additional time due to the complexity of your request, we will inform you within the initial 30-day period.

We are currently processing your request and will provide you with the requested information as soon as possible.

If you have any questions in the meantime, please don't hesitate to contact us.

Best regards,
{{dpo_name}}
Data Protection Officer
{{company_name}}
{{dpo_email}}`,
  },
  {
    name: "GDPR Deletion Confirmation",
    type: "deletion",
    content: `Dear {{requester_name}},

We are writing to confirm that your request for erasure (Ticket: {{ticket_number}}) has been processed.

In accordance with Article 17 of the GDPR (Right to Erasure), we have deleted your personal data from our systems, except where retention is required by law or for the establishment, exercise, or defense of legal claims.

Data deleted includes:
- Personal identification information
- Transaction history
- Account preferences and settings

Please note that some anonymized data may be retained for analytical purposes, which cannot be linked back to you.

If you have any questions about this deletion, please contact us.

Best regards,
{{dpo_name}}
Data Protection Officer
{{company_name}}
{{dpo_email}}`,
  },
  {
    name: "Data Portability Response",
    type: "portability",
    content: `Dear {{requester_name}},

Thank you for your data portability request (Ticket: {{ticket_number}}).

In accordance with Article 20 of the GDPR, we have prepared your personal data in a structured, commonly used, and machine-readable format.

The attached file contains all personal data you provided to us, including:
- Profile information
- Transaction records
- Communication preferences

This data can be imported into another service provider's system. If you require transmission directly to another controller, please let us know and we will facilitate this where technically feasible.

Best regards,
{{dpo_name}}
Data Protection Officer
{{company_name}}
{{dpo_email}}`,
  },
];

function replacePlaceholders(
  content: string,
  dsar?: DsarRequest | null,
  customFields?: Record<string, string>,
): string {
  if (!dsar) return content;

  const replacements: Record<string, string> = {
    "{{requester_name}}": dsar.requesterName || "",
    "{{requester_email}}": dsar.requesterEmail || "",
    "{{ticket_number}}": dsar.ticketNumber || "",
    "{{request_type}}": dsar.type || "",
    "{{request_date}}": dsar.createdAt ? new Date(dsar.createdAt).toLocaleDateString() : "",
    "{{wallet_address}}": dsar.walletAddress || "N/A",
    "{{company_name}}": customFields?.companyName || "Griot",
    "{{dpo_name}}": customFields?.dpoName || "Data Protection Officer",
    "{{dpo_email}}": customFields?.dpoEmail || "dpo@company.com",
    "{{response_date}}": new Date().toLocaleDateString(),
  };

  let result = content;
  Object.entries(replacements).forEach(([placeholder, value]) => {
    result = result.replace(new RegExp(placeholder.replace(/[{}]/g, "\\$&"), "gi"), value);
  });
  return result;
}

export function DSARTemplates({
  onSelectTemplate,
  dsarForPreview,
  mode = "library",
}: DSARTemplatesProps) {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<DsarResponseTemplate | null>(null);
  const [filterType, setFilterType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    type: "access" as string,
    content: "",
    isDefault: false,
    jurisdiction: "gdpr",
  });

  const { data: templates = [], isLoading } = useQuery<DsarResponseTemplate[]>({
    queryKey: ["/api/dsar/templates"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest("POST", "/api/dsar/templates", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dsar/templates"] });
      setIsCreateOpen(false);
      setFormData({
        name: "",
        type: "access",
        content: "",
        isDefault: false,
        jurisdiction: "gdpr",
      });
      toast({ title: "Template created", description: "The response template has been saved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create template.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/dsar/templates/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dsar/templates"] });
      toast({ title: "Template deleted", description: "The template has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete template.", variant: "destructive" });
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/dsar/templates/${id}`, { isDefault: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dsar/templates"] });
      toast({ title: "Default updated", description: "Template set as default for its type." });
    },
  });

  const filteredTemplates = templates.filter((t) => {
    const matchesType = filterType === "all" || t.type === filterType;
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handlePreview = (template: DsarResponseTemplate) => {
    setSelectedTemplate(template);
    setIsPreviewOpen(true);
  };

  const handleSelect = (template: DsarResponseTemplate) => {
    if (onSelectTemplate) {
      onSelectTemplate(template);
    }
  };

  const handleCopyContent = (content: string) => {
    navigator.clipboard.writeText(content);
    toast({ title: "Copied", description: "Template content copied to clipboard." });
  };

  const handleCreateFromDefault = (defaultTemplate: (typeof DEFAULT_TEMPLATES)[0]) => {
    setFormData({
      name: defaultTemplate.name,
      type: defaultTemplate.type,
      content: defaultTemplate.content,
      isDefault: false,
      jurisdiction: "gdpr",
    });
    setIsCreateOpen(true);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap space-y-0 pb-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Response Templates
            </CardTitle>
            <CardDescription>
              Manage standardized response templates for DSAR requests
            </CardDescription>
          </div>
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-template">
            <Plus className="mr-2 h-4 w-4" />
            Create Template
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 flex-wrap items-center">
            <div className="flex-1 min-w-[200px]">
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-templates"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[180px]" data-testid="select-filter-type">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {Object.entries(TEMPLATE_TYPE_CONFIG).map(([value, config]) => (
                  <SelectItem key={value} value={value}>
                    {config.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">No templates found. Create one or use a default template.</p>
              <div className="mt-4 flex gap-2 flex-wrap justify-center">
                {DEFAULT_TEMPLATES.slice(0, 2).map((dt, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      handleCreateFromDefault(dt);
                      toast({
                        title: "Template selected",
                        description: `Starting with "${dt.name}" template`,
                      });
                    }}
                    data-testid={`button-use-default-${i}`}
                  >
                    Use "{dt.name}"
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <ScrollArea className="h-[400px]">
              <div className="space-y-3">
                {filteredTemplates.map((template) => {
                  const typeConfig =
                    TEMPLATE_TYPE_CONFIG[template.type] || TEMPLATE_TYPE_CONFIG.access;
                  return (
                    <div
                      key={template.id}
                      className="border rounded-md p-4 hover-elevate transition-colors"
                      data-testid={`template-card-${template.id}`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-medium truncate">{template.name}</h4>
                            {template.isDefault && (
                              <Badge variant="secondary" className="text-xs">
                                <Star className="h-3 w-3 mr-1" />
                                Default
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            <Badge className={typeConfig.color} variant="outline">
                              {typeConfig.label}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {template.content.length} characters
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                            {template.content.substring(0, 150)}...
                          </p>
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              handlePreview(template);
                              toast({
                                title: "Previewing template",
                                description: `Opened preview for "${template.name}"`,
                              });
                            }}
                            data-testid={`button-preview-${template.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleCopyContent(template.content)}
                            data-testid={`button-copy-${template.id}`}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          {mode === "select" && (
                            <Button
                              size="sm"
                              onClick={() => {
                                handleSelect(template);
                                toast({
                                  title: "Template selected",
                                  description: `Selected "${template.name}" for your DSAR response`,
                                });
                              }}
                              data-testid={`button-select-${template.id}`}
                            >
                              <Check className="mr-1 h-4 w-4" />
                              Use
                            </Button>
                          )}
                          {mode === "library" && (
                            <>
                              {!template.isDefault && (
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => setDefaultMutation.mutate(template.id)}
                                  data-testid={`button-set-default-${template.id}`}
                                >
                                  <Star className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => deleteMutation.mutate(template.id)}
                                data-testid={`button-delete-${template.id}`}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}

          {templates.length === 0 && (
            <div className="border-t pt-4 mt-4">
              <h4 className="text-sm font-medium mb-2">Quick Start Templates</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Get started quickly with these pre-built templates
              </p>
              <div className="space-y-2">
                {DEFAULT_TEMPLATES.map((dt, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => {
                      handleCreateFromDefault(dt);
                      toast({
                        title: "Starting with template",
                        description: `Creating new template based on "${dt.name}"`,
                      });
                    }}
                    data-testid={`button-quickstart-${i}`}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    {dt.name}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Response Template</DialogTitle>
            <DialogDescription>
              Create a reusable template for DSAR responses. Use placeholders for dynamic content.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Template Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., GDPR Access Response"
                  data-testid="input-template-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Request Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(v) => setFormData({ ...formData, type: v })}
                >
                  <SelectTrigger data-testid="select-template-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TEMPLATE_TYPE_CONFIG).map(([value, config]) => (
                      <SelectItem key={value} value={value}>
                        {config.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Template Content</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Enter your template content with placeholders..."
                className="min-h-[200px] font-mono text-sm"
                data-testid="textarea-template-content"
              />
            </div>

            <div className="bg-muted/50 rounded-md p-3">
              <h5 className="text-sm font-medium mb-2">Available Placeholders</h5>
              <div className="grid grid-cols-2 gap-1 text-xs">
                {PLACEHOLDER_DOCS.map((p) => (
                  <div key={p.placeholder} className="flex items-center gap-2">
                    <code className="bg-background px-1 rounded">{p.placeholder}</code>
                    <span className="text-muted-foreground truncate">{p.description}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateOpen(false);
                toast({ title: "Cancelled", description: "Template creation cancelled" });
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              disabled={!formData.name || !formData.content || createMutation.isPending}
              data-testid="button-save-template"
            >
              {createMutation.isPending ? "Creating..." : "Create Template"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Template Preview</DialogTitle>
            <DialogDescription>
              {dsarForPreview
                ? "Preview with actual DSAR data substituted"
                : "Preview with sample placeholder values"}
            </DialogDescription>
          </DialogHeader>
          {selectedTemplate && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2">
                <Badge
                  className={TEMPLATE_TYPE_CONFIG[selectedTemplate.type]?.color || ""}
                  variant="outline"
                >
                  {TEMPLATE_TYPE_CONFIG[selectedTemplate.type]?.label || selectedTemplate.type}
                </Badge>
                <span className="text-sm font-medium">{selectedTemplate.name}</span>
              </div>
              <div className="bg-muted/50 rounded-md p-4">
                <MarkdownRenderer
                  content={
                    dsarForPreview
                      ? replacePlaceholders(selectedTemplate.content, dsarForPreview)
                      : selectedTemplate.content
                  }
                />
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() =>
                    handleCopyContent(
                      dsarForPreview
                        ? replacePlaceholders(selectedTemplate.content, dsarForPreview)
                        : selectedTemplate.content,
                    )
                  }
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Copy to Clipboard
                </Button>
                {mode === "select" && dsarForPreview && (
                  <Button
                    onClick={() => {
                      handleSelect(selectedTemplate);
                      setIsPreviewOpen(false);
                      toast({
                        title: "Template applied",
                        description: `"${selectedTemplate.name}" applied to your DSAR response`,
                      });
                    }}
                  >
                    <Check className="mr-2 h-4 w-4" />
                    Use This Template
                  </Button>
                )}
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
