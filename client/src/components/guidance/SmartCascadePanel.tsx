import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Loader2,
  Plus,
  CheckCircle2,
  Shield,
  Activity,
  AlertTriangle,
  FileQuestion,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState, useMemo } from "react";

interface UnifiedTemplate {
  id: string;
  name: string;
  category: string;
  framework: string;
  complexity: string;
  description: string;
  documentType: "policy" | "standard" | "procedure" | "guideline" | "work_instruction";
  relatedTemplates?: string[];
}

interface SmartCascadePanelProps {
  templateId: string;
  onDeployAll?: (ids: string[]) => void;
  onAddToPackage?: (id: string) => void;
}

export function SmartCascadePanel({
  templateId,
  onDeployAll,
  onAddToPackage,
}: SmartCascadePanelProps) {
  const { toast } = useToast();
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  // Fetch all templates to find related ones
  const { data: templatesData, isLoading } = useQuery<{ templates: UnifiedTemplate[] }>({
    queryKey: ["/api/template-library/templates"],
    queryFn: async () => {
      const response = await fetch("/api/template-library/templates");
      if (!response.ok) throw new Error("Failed to fetch templates");
      return response.json();
    },
  });

  const { currentTemplate, relatedDocuments, missingRefs } = useMemo(() => {
    if (!templatesData?.templates)
      return { currentTemplate: null, relatedDocuments: [], missingRefs: [] };

    const current = templatesData.templates.find((t) => t.id === templateId);
    if (!current || !current.relatedTemplates)
      return { currentTemplate: current, relatedDocuments: [], missingRefs: [] };

    const allTemplateIds = new Set(templatesData.templates.map((t) => t.id));

    // Find missing references (IDs that don't exist in the template library)
    const missing = current.relatedTemplates.filter((refId) => !allTemplateIds.has(refId));

    const related = templatesData.templates.filter(
      (t) =>
        current.relatedTemplates?.includes(t.id) &&
        (t.documentType === "standard" || t.documentType === "procedure"),
    );

    // Grouping: Standards first, then Procedures
    const sorted = [...related].sort((a, b) => {
      if (a.documentType === "standard" && b.documentType !== "standard") return -1;
      if (a.documentType !== "standard" && b.documentType === "standard") return 1;
      return 0;
    });

    return { currentTemplate: current, relatedDocuments: sorted, missingRefs: missing };
  }, [templatesData, templateId]);

  const deployMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/template-library/templates/${id}/deploy`, {});
    },
    onSuccess: (_, id) => {
      setAddedIds((prev) => new Set(prev).add(id));
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      toast({
        title: "Document Added",
        description: "Supporting document has been added to your package.",
      });
      if (onAddToPackage) onAddToPackage(id);
    },
  });

  const deployAllMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return Promise.all(
        ids.map((id) => apiRequest("POST", `/api/template-library/templates/${id}/deploy`, {})),
      );
    },
    onSuccess: (_, ids) => {
      setAddedIds((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.add(id));
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      toast({
        title: "All Documents Added",
        description: `${ids.length} supporting documents have been added to your package.`,
      });
      if (onDeployAll) onDeployAll(ids);
    },
  });

  const [generatingIds, setGeneratingIds] = useState<Set<string>>(new Set());
  const [generatedIds, setGeneratedIds] = useState<Set<string>>(new Set());

  const generateMissingMutation = useMutation({
    mutationFn: async (missingRefId: string) => {
      setGeneratingIds((prev) => new Set(prev).add(missingRefId));
      return apiRequest("POST", "/api/template-library/integrity/generate-missing", {
        missingRefId,
        sourceTemplateId: templateId,
        sourceTemplateName: currentTemplate?.name,
      });
    },
    onSuccess: (_, missingRefId) => {
      setGeneratingIds((prev) => {
        const next = new Set(prev);
        next.delete(missingRefId);
        return next;
      });
      setGeneratedIds((prev) => new Set(prev).add(missingRefId));
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/templates"] });
      toast({
        title: "Document Generated",
        description: "Missing document has been created and is now available.",
      });
    },
    onError: (_, missingRefId) => {
      setGeneratingIds((prev) => {
        const next = new Set(prev);
        next.delete(missingRefId);
        return next;
      });
      toast({
        title: "Generation Failed",
        description: "Could not generate the missing document. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Don't show panel if no related templates AND no missing references
  if (relatedDocuments.length === 0 && missingRefs.length === 0) return null;

  const standards = relatedDocuments.filter((d) => d.documentType === "standard");
  const procedures = relatedDocuments.filter((d) => d.documentType === "procedure");
  const hasMissingDocs = missingRefs.length > 0;
  const allDeployable = relatedDocuments.filter((d) => !addedIds.has(d.id));

  return (
    <Card
      className={`${hasMissingDocs ? "border-amber-500/30 bg-amber-50/5" : "border-accent/20 bg-accent/5"}`}
      data-testid="smart-cascade-panel"
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Recommended Supporting Documents
            </CardTitle>
            <CardDescription>
              Deploy these related documents to complete your {currentTemplate?.name} framework.
            </CardDescription>
          </div>
          <Button
            variant={hasMissingDocs ? "secondary" : "outline"}
            size="sm"
            onClick={() => deployAllMutation.mutate(allDeployable.map((d) => d.id))}
            disabled={deployAllMutation.isPending || allDeployable.length === 0}
            data-testid="button-deploy-all"
          >
            {deployAllMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Plus className="h-4 w-4 mr-2" />
            )}
            {hasMissingDocs ? `Deploy ${allDeployable.length} Available` : "Deploy All"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {hasMissingDocs && (
          <Alert
            className="mb-4 border-amber-500/30 bg-amber-50/10"
            data-testid="alert-missing-templates"
          >
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <AlertDescription className="text-sm">
              <span className="font-medium">
                {missingRefs.length} required document{missingRefs.length > 1 ? "s" : ""} can be
                auto-generated:
              </span>
              <div className="mt-2 space-y-2">
                {missingRefs.slice(0, 5).map((refId) => (
                  <div
                    key={refId}
                    className="flex items-center justify-between gap-2 p-2 rounded-md bg-background/50"
                  >
                    <div className="flex items-center gap-2 text-muted-foreground min-w-0">
                      <FileQuestion className="h-3 w-3 shrink-0" />
                      <span className="text-xs font-mono truncate">{refId}</span>
                    </div>
                    {generatedIds.has(refId) ? (
                      <Badge
                        variant="outline"
                        className="text-[9px] h-5 px-1.5 bg-green-500/10 text-green-600 border-green-500/30 shrink-0"
                      >
                        <CheckCircle2 className="h-2.5 w-2.5 mr-0.5" />
                        Generated
                      </Badge>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 text-xs px-2 shrink-0"
                        onClick={() => generateMissingMutation.mutate(refId)}
                        disabled={generatingIds.has(refId)}
                        data-testid={`button-generate-${refId}`}
                      >
                        {generatingIds.has(refId) ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <>
                            <Plus className="h-3 w-3 mr-1" />
                            Generate
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                ))}
                {missingRefs.length > 5 && (
                  <span className="text-xs text-muted-foreground">
                    +{missingRefs.length - 5} more documents available for generation
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Click "Generate" to create missing documents using AI. They'll be ready for
                deployment immediately.
              </p>
            </AlertDescription>
          </Alert>
        )}
        <ScrollArea className={hasMissingDocs ? "h-[220px] pr-4" : "h-[300px] pr-4"}>
          <div className="space-y-6">
            {standards.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Standards
                </h4>
                {standards.map((doc) => (
                  <DocumentRow
                    key={doc.id}
                    doc={doc}
                    isAdded={addedIds.has(doc.id)}
                    isPending={deployMutation.isPending && deployMutation.variables === doc.id}
                    onAdd={() => deployMutation.mutate(doc.id)}
                  />
                ))}
              </div>
            )}

            {procedures.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Procedures
                </h4>
                {procedures.map((doc) => (
                  <DocumentRow
                    key={doc.id}
                    doc={doc}
                    isAdded={addedIds.has(doc.id)}
                    isPending={deployMutation.isPending && deployMutation.variables === doc.id}
                    onAdd={() => deployMutation.mutate(doc.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function DocumentRow({
  doc,
  isAdded,
  onAdd,
  isPending,
}: {
  doc: UnifiedTemplate;
  isAdded: boolean;
  onAdd: () => void;
  isPending: boolean;
}) {
  return (
    <div
      className="flex items-start justify-between p-3 rounded-lg border bg-card hover:bg-accent/5 transition-colors group"
      data-testid={`document-row-${doc.id}`}
    >
      <div className="space-y-1 pr-4">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm">{doc.name}</span>
          <Badge variant="outline" className="text-[10px] h-4 px-1.5 uppercase tracking-wider">
            {doc.framework}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-1">{doc.description}</p>
      </div>
      <Button
        variant={isAdded ? "ghost" : "outline"}
        size="sm"
        className="h-8 w-8 p-0 shrink-0"
        onClick={onAdd}
        disabled={isAdded || isPending}
        data-testid={`button-add-${doc.id}`}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isAdded ? (
          <CheckCircle2 className="h-4 w-4 text-green-500" />
        ) : (
          <Plus className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}
