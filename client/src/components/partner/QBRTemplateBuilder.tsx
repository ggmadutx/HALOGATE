import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  GripVertical,
  Plus,
  Eye,
  Save,
  Trash2,
  FileText,
  TrendingUp,
  Workflow,
  BarChart3,
  AlertTriangle,
  CheckSquare,
  Target,
  Star,
  FileDown,
  Calendar,
  Clock,
  Building2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";

interface QbrSection {
  id: string;
  type: string;
  title: string;
  enabled: boolean;
  order: number;
}

interface QbrTemplate {
  id: string;
  partnerId: string;
  partnerCode: string;
  templateName: string;
  sections: QbrSection[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

interface QbrReport {
  id: string;
  partnerId: string;
  orgProfileId: string;
  templateId: string | null;
  reportData: {
    clientName: string;
    reportPeriod: { start: string; end: string };
    generatedBy: string;
    sections: { type: string; title: string; data: Record<string, unknown> }[];
    summary: {
      overallScore: number;
      previousScore: number;
      scoreTrend: string;
      keyHighlights: string[];
      actionItems: string[];
      nextQuarterGoals: string[];
    };
  };
  generatedAt: string;
  presentedAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ClientInfo {
  id: string;
  companyName: string;
  orgProfileId: string;
}

const DEFAULT_SECTIONS: QbrSection[] = [
  { id: "1", type: "executive_summary", title: "Executive Summary", enabled: true, order: 1 },
  {
    id: "2",
    type: "compliance_score_trend",
    title: "Compliance Score Trend",
    enabled: true,
    order: 2,
  },
  { id: "3", type: "workflow_adoption", title: "Workflow Adoption", enabled: true, order: 3 },
  { id: "4", type: "feature_utilization", title: "Feature Utilization", enabled: true, order: 4 },
  { id: "5", type: "risk_highlights", title: "Risk Highlights", enabled: true, order: 5 },
  { id: "6", type: "action_items", title: "Action Items", enabled: true, order: 6 },
  { id: "7", type: "next_quarter_goals", title: "Next Quarter Goals", enabled: true, order: 7 },
];

const SECTION_ICONS: Record<string, React.ReactNode> = {
  executive_summary: <FileText className="h-4 w-4" />,
  compliance_score_trend: <TrendingUp className="h-4 w-4" />,
  workflow_adoption: <Workflow className="h-4 w-4" />,
  feature_utilization: <BarChart3 className="h-4 w-4" />,
  risk_highlights: <AlertTriangle className="h-4 w-4" />,
  action_items: <CheckSquare className="h-4 w-4" />,
  next_quarter_goals: <Target className="h-4 w-4" />,
};

interface QBRTemplateBuilderProps {
  onGenerateReport?: (clientId: string, templateId?: string) => void;
}

export default function QBRTemplateBuilder({ onGenerateReport }: QBRTemplateBuilderProps) {
  const [activeTab, setActiveTab] = useState("templates");
  const [selectedTemplate, setSelectedTemplate] = useState<QbrTemplate | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [editingSections, setEditingSections] = useState<QbrSection[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [selectedReportTemplate, setSelectedReportTemplate] = useState<string>("");
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const { toast } = useToast();

  const { data: templates, isLoading: templatesLoading } = useQuery<QbrTemplate[]>({
    queryKey: ["/api/partner/qbr/templates"],
  });

  const { data: reports, isLoading: reportsLoading } = useQuery<QbrReport[]>({
    queryKey: ["/api/partner/qbr/reports"],
  });

  const { data: clients } = useQuery<ClientInfo[]>({
    queryKey: ["/api/partner/branding/clients"],
  });

  const createTemplateMutation = useMutation({
    mutationFn: async (data: {
      templateName: string;
      sections: QbrSection[];
      isDefault: boolean;
    }) => {
      return apiRequest("POST", "/api/partner/qbr/templates", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner/qbr/templates"] });
      toast({
        title: "Template Created",
        description: "Your QBR template has been created successfully.",
      });
      setCreateDialogOpen(false);
      setNewTemplateName("");
      setEditingSections([]);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create template.",
        variant: "destructive",
      });
    },
  });

  const updateTemplateMutation = useMutation({
    mutationFn: async ({
      id,
      ...data
    }: {
      id: string;
      templateName: string;
      sections: QbrSection[];
      isDefault: boolean;
    }) => {
      return apiRequest("PUT", `/api/partner/qbr/templates/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner/qbr/templates"] });
      toast({
        title: "Template Updated",
        description: "Your QBR template has been updated successfully.",
      });
      setEditMode(false);
      setSelectedTemplate(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update template.",
        variant: "destructive",
      });
    },
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/partner/qbr/templates/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner/qbr/templates"] });
      toast({
        title: "Template Deleted",
        description: "The template has been removed.",
      });
      setSelectedTemplate(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete template.",
        variant: "destructive",
      });
    },
  });

  const generateReportMutation = useMutation({
    mutationFn: async ({ clientId, templateId }: { clientId: string; templateId?: string }) => {
      const url = templateId
        ? `/api/partner/qbr/generate/${clientId}?templateId=${templateId}`
        : `/api/partner/qbr/generate/${clientId}`;
      return apiRequest("GET", url);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner/qbr/reports"] });
      toast({
        title: "Report Generated",
        description: "The QBR report has been generated successfully.",
      });
      setGenerateDialogOpen(false);
      setSelectedClient("");
      setSelectedReportTemplate("");
      setActiveTab("reports");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate report.",
        variant: "destructive",
      });
    },
  });

  const markPresentedMutation = useMutation({
    mutationFn: async ({ reportId, notes }: { reportId: string; notes?: string }) => {
      return apiRequest("POST", `/api/partner/qbr/reports/${reportId}/mark-presented`, { notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner/qbr/reports"] });
      toast({
        title: "Report Marked as Presented",
        description: "The report has been marked as presented to the client.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to mark report as presented.",
        variant: "destructive",
      });
    },
  });

  const handleDragStart = useCallback((index: number) => {
    setDraggedIndex(index);
  }, []);

  const handleDragOver = useCallback(
    (e: React.DragEvent, index: number) => {
      e.preventDefault();
      if (draggedIndex === null || draggedIndex === index) return;

      const newSections = [...editingSections];
      const draggedItem = newSections[draggedIndex];
      newSections.splice(draggedIndex, 1);
      newSections.splice(index, 0, draggedItem);

      newSections.forEach((section, idx) => {
        section.order = idx + 1;
      });

      setEditingSections(newSections);
      setDraggedIndex(index);
    },
    [draggedIndex, editingSections],
  );

  const handleDragEnd = useCallback(() => {
    setDraggedIndex(null);
  }, []);

  const toggleSectionEnabled = useCallback((sectionId: string) => {
    setEditingSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, enabled: !s.enabled } : s)),
    );
  }, []);

  const startEditing = (template: QbrTemplate) => {
    setSelectedTemplate(template);
    setEditingSections([...template.sections]);
    setEditMode(true);
  };

  const startCreating = () => {
    setEditingSections([...DEFAULT_SECTIONS]);
    setNewTemplateName("");
    setCreateDialogOpen(true);
  };

  const saveTemplate = () => {
    if (selectedTemplate) {
      updateTemplateMutation.mutate({
        id: selectedTemplate.id,
        templateName: selectedTemplate.templateName,
        sections: editingSections,
        isDefault: selectedTemplate.isDefault,
      });
    }
  };

  const createTemplate = () => {
    if (!newTemplateName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a template name.",
        variant: "destructive",
      });
      return;
    }
    createTemplateMutation.mutate({
      templateName: newTemplateName,
      sections: editingSections,
      isDefault: (templates?.length || 0) === 0,
    });
  };

  const renderSectionEditor = (sections: QbrSection[], readOnly = false) => (
    <div className="space-y-2">
      {sections
        .sort((a, b) => a.order - b.order)
        .map((section, index) => (
          <div
            key={section.id}
            draggable={!readOnly}
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
            className={`flex items-center gap-3 p-3 rounded-lg border bg-card transition-all ${
              !readOnly ? "cursor-grab active:cursor-grabbing hover-elevate" : ""
            } ${draggedIndex === index ? "opacity-50" : ""} ${
              !section.enabled ? "opacity-60" : ""
            }`}
            data-testid={`section-${section.type}`}
          >
            {!readOnly && <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="p-1.5 rounded bg-primary/10 text-primary flex-shrink-0">
                {SECTION_ICONS[section.type]}
              </div>
              <span className="font-medium truncate">{section.title}</span>
            </div>
            {!readOnly && (
              <Switch
                checked={section.enabled}
                onCheckedChange={() => toggleSectionEnabled(section.id)}
                data-testid={`toggle-${section.type}`}
              />
            )}
            {readOnly && (
              <Badge variant={section.enabled ? "default" : "secondary"}>
                {section.enabled ? "Enabled" : "Disabled"}
              </Badge>
            )}
          </div>
        ))}
    </div>
  );

  if (templatesLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
          <TabsList>
            <TabsTrigger value="templates" data-testid="tab-templates">
              <FileText className="h-4 w-4 mr-2" />
              Templates
            </TabsTrigger>
            <TabsTrigger value="reports" data-testid="tab-reports">
              <BarChart3 className="h-4 w-4 mr-2" />
              Generated Reports
            </TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <Button onClick={startCreating} data-testid="button-create-template">
              <Plus className="h-4 w-4 mr-2" />
              New Template
            </Button>
            <Button
              onClick={() => setGenerateDialogOpen(true)}
              variant="outline"
              data-testid="button-generate-report"
            >
              <FileDown className="h-4 w-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </div>

        <TabsContent value="templates" className="space-y-4">
          {!templates?.length ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
                <div className="p-4 rounded-full bg-primary/10">
                  <FileText className="h-12 w-12 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">No Templates Yet</h3>
                <p className="text-muted-foreground text-center max-w-md">
                  Create your first QBR template to start generating customized reports for your
                  clients.
                </p>
                <Button onClick={startCreating} data-testid="button-create-first-template">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map((template) => (
                <Card
                  key={template.id}
                  className="relative"
                  data-testid={`card-template-${template.id}`}
                >
                  {template.isDefault && (
                    <Badge className="absolute top-3 right-3 bg-amber-500/20 text-amber-600">
                      <Star className="h-3 w-3 mr-1" />
                      Default
                    </Badge>
                  )}
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      {template.templateName}
                    </CardTitle>
                    <CardDescription>
                      {template.sections.filter((s) => s.enabled).length} of{" "}
                      {template.sections.length} sections enabled
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {template.sections
                        .filter((s) => s.enabled)
                        .slice(0, 4)
                        .map((section) => (
                          <Badge key={section.id} variant="secondary" className="text-xs">
                            {section.title}
                          </Badge>
                        ))}
                      {template.sections.filter((s) => s.enabled).length > 4 && (
                        <Badge variant="secondary" className="text-xs">
                          +{template.sections.filter((s) => s.enabled).length - 4} more
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedTemplate(template);
                        setPreviewDialogOpen(true);
                      }}
                      data-testid={`button-preview-${template.id}`}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => startEditing(template)}
                      data-testid={`button-edit-${template.id}`}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => deleteTemplateMutation.mutate(template.id)}
                      data-testid={`button-delete-${template.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          {reportsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : !reports?.length ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
                <div className="p-4 rounded-full bg-primary/10">
                  <BarChart3 className="h-12 w-12 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">No Reports Generated</h3>
                <p className="text-muted-foreground text-center max-w-md">
                  Generate your first QBR report by selecting a client and template.
                </p>
                <Button
                  onClick={() => setGenerateDialogOpen(true)}
                  data-testid="button-generate-first-report"
                >
                  <FileDown className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <Card key={report.id} data-testid={`card-report-${report.id}`}>
                  <CardContent className="flex items-center justify-between gap-4 py-4 flex-wrap">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Building2 className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold truncate">{report.reportData.clientName}</h4>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(report.generatedAt), "MMM d, yyyy")}
                          </span>
                          <span className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            Score: {report.reportData.summary.overallScore}%
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {report.presentedAt ? (
                        <Badge className="bg-green-500/20 text-green-600">
                          Presented {format(new Date(report.presentedAt), "MMM d")}
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => markPresentedMutation.mutate({ reportId: report.id })}
                          disabled={markPresentedMutation.isPending}
                          data-testid={`button-mark-presented-${report.id}`}
                        >
                          <Clock className="h-4 w-4 mr-2" />
                          Mark Presented
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        data-testid={`button-view-report-${report.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Create QBR Template</DialogTitle>
            <DialogDescription>
              Configure the sections you want to include in your QBR reports. Drag to reorder
              sections.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 flex-1 overflow-hidden">
            <div className="space-y-2">
              <Label htmlFor="template-name">Template Name</Label>
              <Input
                id="template-name"
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                placeholder="e.g., Standard QBR Template"
                data-testid="input-template-name"
              />
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>Sections (drag to reorder)</Label>
              <ScrollArea className="h-[300px] pr-4">
                {renderSectionEditor(editingSections)}
              </ScrollArea>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={createTemplate}
              disabled={createTemplateMutation.isPending}
              data-testid="button-save-template"
            >
              <Save className="h-4 w-4 mr-2" />
              {createTemplateMutation.isPending ? "Creating..." : "Create Template"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editMode} onOpenChange={(open) => !open && setEditMode(false)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Edit Template: {selectedTemplate?.templateName}</DialogTitle>
            <DialogDescription>
              Modify sections and their order. Changes will apply to future reports.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">
            <ScrollArea className="h-[400px] pr-4">
              {renderSectionEditor(editingSections)}
            </ScrollArea>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditMode(false)}>
              Cancel
            </Button>
            <Button
              onClick={saveTemplate}
              disabled={updateTemplateMutation.isPending}
              data-testid="button-update-template"
            >
              <Save className="h-4 w-4 mr-2" />
              {updateTemplateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Template Preview: {selectedTemplate?.templateName}</DialogTitle>
            <DialogDescription>Sections included in this template</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[400px] pr-4">
            {selectedTemplate && renderSectionEditor(selectedTemplate.sections, true)}
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={generateDialogOpen} onOpenChange={setGenerateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate QBR Report</DialogTitle>
            <DialogDescription>
              Select a client and template to generate a new QBR report.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="client">Client</Label>
              <Select value={selectedClient} onValueChange={setSelectedClient}>
                <SelectTrigger id="client" data-testid="select-client">
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients?.map((client) => (
                    <SelectItem key={client.id} value={client.orgProfileId}>
                      {client.companyName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="template">Template (Optional)</Label>
              <Select value={selectedReportTemplate} onValueChange={setSelectedReportTemplate}>
                <SelectTrigger id="template" data-testid="select-report-template">
                  <SelectValue placeholder="Use default template" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Use Default Template</SelectItem>
                  {templates?.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.templateName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGenerateDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!selectedClient) {
                  toast({
                    title: "Client Required",
                    description: "Please select a client to generate the report.",
                    variant: "destructive",
                  });
                  return;
                }
                generateReportMutation.mutate({
                  clientId: selectedClient,
                  templateId:
                    selectedReportTemplate === "default" ? undefined : selectedReportTemplate,
                });
              }}
              disabled={generateReportMutation.isPending || !selectedClient}
              data-testid="button-confirm-generate"
            >
              <FileDown className="h-4 w-4 mr-2" />
              {generateReportMutation.isPending ? "Generating..." : "Generate Report"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
